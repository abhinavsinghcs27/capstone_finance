import os
import json
import uuid
from typing import List, Dict, Any, Optional
from datetime import datetime


HOLDINGS_FILE = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "holdings.json")


class PortfolioService:
    @classmethod
    def _ensure_file(cls):
        os.makedirs(os.path.dirname(HOLDINGS_FILE), exist_ok=True)
        if not os.path.exists(HOLDINGS_FILE):
            with open(HOLDINGS_FILE, "w", encoding="utf-8") as f:
                json.dump({}, f, indent=2)

    @classmethod
    def _read_data(cls) -> Dict[str, List[Dict[str, Any]]]:
        cls._ensure_file()
        try:
            with open(HOLDINGS_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}

    @classmethod
    def _write_data(cls, data: Dict[str, List[Dict[str, Any]]]):
        cls._ensure_file()
        with open(HOLDINGS_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

    @classmethod
    def get_holdings(cls, email: str) -> Dict[str, Any]:
        clean_email = (email or "").strip().lower()
        if not clean_email:
            return {"success": True, "holdings": [], "summary": cls._empty_summary()}

        # 1. First look in Relational Database (SQLAlchemy / PostgreSQL)
        try:
            from models.holding import Holding
            db_holdings = Holding.query.filter_by(user_email=clean_email).all()
            if db_holdings:
                h_list = [h.to_dict() for h in db_holdings]
                return {
                    "success": True,
                    "holdings": h_list,
                    "summary": cls._compute_summary(h_list)
                }
        except Exception:
            pass

        # 2. Fallback to JSON datastore
        data = cls._read_data()
        user_holdings = data.get(clean_email, [])
        return {
            "success": True,
            "holdings": user_holdings,
            "summary": cls._compute_summary(user_holdings)
        }

    @classmethod
    def save_holdings(cls, email: str, holdings_list: List[Dict[str, Any]], broker: str = "Groww", replace: bool = False) -> Dict[str, Any]:
        clean_email = (email or "").strip().lower()
        if not clean_email:
            return {"success": False, "message": "Email is required"}

        # 1. Persist to Relational Database (SQLAlchemy / PostgreSQL)
        try:
            from extensions import db
            from models.holding import Holding

            if replace:
                Holding.query.filter_by(user_email=clean_email).delete()

            for item in holdings_list:
                h_id = item.get("id") or f"hold-{uuid.uuid4().hex[:8]}"
                existing = Holding.query.filter_by(id=h_id, user_email=clean_email).first()
                if existing:
                    existing.name = str(item.get("name", existing.name))
                    existing.symbol = str(item.get("symbol", existing.symbol or ""))
                    existing.asset_type = str(item.get("asset_type", item.get("type", existing.asset_type)))
                    existing.quantity = float(item.get("quantity") or existing.quantity or 1.0)
                    existing.avg_buy_price = float(item.get("avg_buy_price") or existing.avg_buy_price or 0.0)
                    existing.invested = float(item.get("invested") or existing.invested or 0.0)
                    existing.current_value = float(item.get("current_value") or item.get("currentValue") or existing.current_value or 0.0)
                    existing.pnl = float(item.get("pnl") or (existing.current_value - existing.invested))
                    existing.pnl_pct = float(item.get("pnl_pct") or 0.0)
                    existing.broker = str(item.get("broker") or broker)
                else:
                    db_h = Holding(
                        id=h_id,
                        user_email=clean_email,
                        name=str(item.get("name", "Asset")),
                        symbol=str(item.get("symbol", "")),
                        asset_type=str(item.get("asset_type", item.get("type", "Equity"))),
                        quantity=float(item.get("quantity") or 1.0),
                        avg_buy_price=float(item.get("avg_buy_price") or 0.0),
                        invested=float(item.get("invested") or 0.0),
                        current_value=float(item.get("current_value") or item.get("currentValue") or 0.0),
                        pnl=float(item.get("pnl") or 0.0),
                        pnl_pct=float(item.get("pnl_pct") or 0.0),
                        broker=str(item.get("broker") or broker),
                        created_at=datetime.utcnow().isoformat()
                    )
                    db.session.add(db_h)
            db.session.commit()
        except Exception:
            try:
                from extensions import db
                db.session.rollback()
            except Exception:
                pass

        # 2. Persist to JSON fallback
        data = cls._read_data()
        current_holdings = [] if replace else data.get(clean_email, [])
        for item in holdings_list:
            if not item.get("id"):
                item["id"] = f"hold-{uuid.uuid4().hex[:8]}"
            item["broker"] = item.get("broker") or broker
            # avoid duplicate IDs
            current_holdings = [h for h in current_holdings if h.get("id") != item["id"]]
            current_holdings.append(item)

        data[clean_email] = current_holdings
        cls._write_data(data)

        # 3. Synchronize aggregated totals into user's FinancialProfile
        cls.sync_totals_to_profile(clean_email)

        return {
            "success": True,
            "message": f"Successfully synced {len(holdings_list)} holdings",
            "holdings": current_holdings,
            "summary": cls._compute_summary(current_holdings)
        }

    @classmethod
    def delete_holding(cls, email: str, holding_id: str) -> bool:
        clean_email = (email or "").strip().lower()
        if not clean_email or not holding_id:
            return False

        # 1. Delete from DB
        try:
            from extensions import db
            from models.holding import Holding
            h = Holding.query.filter_by(id=holding_id, user_email=clean_email).first()
            if h:
                db.session.delete(h)
                db.session.commit()
        except Exception:
            try:
                from extensions import db
                db.session.rollback()
            except Exception:
                pass

        # 2. Delete from JSON
        data = cls._read_data()
        user_holdings = data.get(clean_email, [])
        initial_len = len(user_holdings)
        user_holdings = [h for h in user_holdings if h.get("id") != holding_id]
        if len(user_holdings) < initial_len:
            data[clean_email] = user_holdings
            cls._write_data(data)

        # 3. Resync totals
        cls.sync_totals_to_profile(clean_email)
        return True

    @classmethod
    def sync_totals_to_profile(cls, email: str):
        """
        Calculates aggregate equities, mutual funds, and gold from granular holdings
        and updates the user's FinancialProfile.
        """
        clean_email = (email or "").strip().lower()
        if not clean_email:
            return

        res = cls.get_holdings(clean_email)
        holdings = res.get("holdings", [])

        equity_total = 0.0
        mf_total = 0.0
        gold_total = 0.0
        fd_total = 0.0

        for h in holdings:
            val = float(h.get("current_value") or h.get("currentValue") or 0.0)
            a_type = str(h.get("asset_type") or h.get("type") or "Equity").lower()
            if "fund" in a_type or "mutual" in a_type:
                mf_total += val
            elif "gold" in a_type or "sgb" in a_type:
                gold_total += val
            elif "deposit" in a_type or "fd" in a_type:
                fd_total += val
            else:
                equity_total += val

        # Update in Relational DB
        try:
            from extensions import db
            from models.financial_profile import FinancialProfile
            prof = FinancialProfile.query.filter_by(email=clean_email).first()
            if prof:
                if equity_total > 0:
                    prof.stocks = equity_total
                if mf_total > 0:
                    prof.mutual_funds = mf_total
                if gold_total > 0:
                    prof.gold = gold_total
                if fd_total > 0:
                    prof.fixed_deposit = fd_total
                db.session.commit()
        except Exception:
            try:
                from extensions import db
                db.session.rollback()
            except Exception:
                pass

        # Update in CSV
        try:
            from services.profile_service import CSV_FILE
            import csv
            if os.path.exists(CSV_FILE):
                with open(CSV_FILE, "r", encoding="utf-8") as f:
                    rows = list(csv.DictReader(f))
                fieldnames = rows[0].keys() if rows else []
                updated = False
                for r in rows:
                    if r.get("email", "").strip().lower() == clean_email:
                        if equity_total > 0:
                            r["stocks"] = str(round(equity_total, 2))
                        if mf_total > 0:
                            r["mutual_funds"] = str(round(mf_total, 2))
                        if gold_total > 0:
                            r["gold"] = str(round(gold_total, 2))
                        if fd_total > 0:
                            r["fixed_deposit"] = str(round(fd_total, 2))
                        updated = True
                if updated and fieldnames:
                    with open(CSV_FILE, "w", newline="", encoding="utf-8") as f:
                        writer = csv.DictWriter(f, fieldnames=fieldnames)
                        writer.writeheader()
                        writer.writerows(rows)
        except Exception:
            pass

    @classmethod
    def _compute_summary(cls, holdings: List[Dict[str, Any]]) -> Dict[str, Any]:
        total_invested = sum(float(h.get("invested") or 0.0) for h in holdings)
        total_current_value = sum(float(h.get("current_value") or h.get("currentValue") or 0.0) for h in holdings)
        total_pnl = round(total_current_value - total_invested, 2)
        total_pnl_pct = round((total_pnl / total_invested) * 100, 2) if total_invested > 0 else 0.0

        breakdown: Dict[str, float] = {}
        for h in holdings:
            t = str(h.get("asset_type") or h.get("type") or "Equity")
            breakdown[t] = round(breakdown.get(t, 0.0) + float(h.get("current_value") or h.get("currentValue") or 0.0), 2)

        return {
            "holdings_count": len(holdings),
            "total_invested": round(total_invested, 2),
            "total_current_value": round(total_current_value, 2),
            "total_pnl": total_pnl,
            "total_pnl_pct": total_pnl_pct,
            "asset_breakdown": breakdown
        }

    @classmethod
    def _empty_summary(cls) -> Dict[str, Any]:
        return {
            "holdings_count": 0,
            "total_invested": 0.0,
            "total_current_value": 0.0,
            "total_pnl": 0.0,
            "total_pnl_pct": 0.0,
            "asset_breakdown": {}
        }
