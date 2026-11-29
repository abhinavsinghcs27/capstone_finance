import os
import re
import uuid
from typing import Dict, Any, List, Optional
import pandas as pd


class PortfolioParserService:
    """
    Intelligent Broker Statement Parser for Indian Retail Portfolios.
    Supports Groww, Upstox, Zerodha, CAMS/KFintech, and generic broker exports in CSV or Excel formats.
    """

    @classmethod
    def _clean_number(cls, val: Any) -> float:
        if val is None or pd.isna(val):
            return 0.0
        val_str = str(val).strip()
        # Remove currency symbols, commas, quotes, and whitespace
        val_str = val_str.replace("₹", "").replace("Rs.", "").replace("INR", "").replace(",", "").replace("%", "").strip()
        # Handle parenthesized negative numbers e.g. (500.00) -> -500.00
        if val_str.startswith("(") and val_str.endsWith(")"):
            val_str = "-" + val_str[1:-1]
        try:
            return float(val_str)
        except (ValueError, TypeError):
            return 0.0

    @classmethod
    def _detect_asset_type(cls, name: str, symbol: str = "") -> str:
        text = f"{name} {symbol}".lower()
        if any(w in text for w in ["fund", "mutual", "nav", "direct", "regular", "growth", "sip", "elss", "index fund", "uti", "hdfc mf", "parag parikh", "mirae", "axis bluechip", "sbi bluechip"]):
            return "Mutual Funds"
        if any(w in text for w in ["sgb", "gold", "goldbeees", "sovereign gold"]):
            return "Gold"
        if any(w in text for w in ["fd", "deposit", "fixed deposit", "term deposit"]):
            return "Fixed Deposit"
        if any(w in text for w in ["etf", "niftybees", "juniorbees", "bankbees"]):
            return "ETF"
        return "Equity"

    @classmethod
    def _find_header_row_and_load(cls, file_path: str) -> pd.DataFrame:
        """
        Locates the actual table header row, handling broker preambles (e.g. Account metadata).
        """
        ext = os.path.splitext(file_path)[1].lower()
        if ext in [".xlsx", ".xls"]:
            df_raw = pd.read_excel(file_path, header=None)
        else:
            try:
                df_raw = pd.read_csv(file_path, header=None, encoding="utf-8")
            except UnicodeDecodeError:
                df_raw = pd.read_csv(file_path, header=None, encoding="latin1")

        # Search top 20 rows for key header terms
        header_terms = ["symbol", "stock", "instrument", "company", "scheme", "scrip", "qty", "quantity", "shares"]
        header_row_idx = 0
        for i in range(min(20, len(df_raw))):
            row_vals = [str(x).lower().strip() for x in df_raw.iloc[i].dropna().values]
            match_count = sum(1 for term in header_terms if any(term in cell for cell in row_vals))
            if match_count >= 2:
                header_row_idx = i
                break

        # Re-read with proper header
        if ext in [".xlsx", ".xls"]:
            df = pd.read_excel(file_path, skiprows=header_row_idx)
        else:
            try:
                df = pd.read_csv(file_path, skiprows=header_row_idx, encoding="utf-8")
            except UnicodeDecodeError:
                df = pd.read_csv(file_path, skiprows=header_row_idx, encoding="latin1")

        # Strip whitespace from column names
        df.columns = [str(col).strip() for col in df.columns]
        return df

    @classmethod
    def parse(cls, file_path: str) -> Dict[str, Any]:
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"File not found: {file_path}")

        df = cls._find_header_row_and_load(file_path)
        col_map = {col.lower().strip(): col for col in df.columns}

        # Detect broker format
        all_cols_lower = " ".join(col_map.keys())
        broker = "Generic Broker"
        if "groww" in file_path.lower() or "shares" in all_cols_lower and "invested value" in all_cols_lower:
            broker = "Groww"
        elif "upstox" in file_path.lower() or "scrip" in all_cols_lower:
            broker = "Upstox"
        elif "zerodha" in file_path.lower() or "instrument" in all_cols_lower and "cur. val" in all_cols_lower:
            broker = "Zerodha"

        # Determine column mappings
        name_col = None
        for candidate in ["stock name", "scheme name", "company name", "instrument", "scrip name", "scrip", "stock", "name"]:
            if candidate in col_map:
                name_col = col_map[candidate]
                break

        symbol_col = None
        for candidate in ["symbol", "isin", "ticker", "instrument", "scrip code", "code"]:
            if candidate in col_map:
                symbol_col = col_map[candidate]
                break

        qty_col = None
        for candidate in ["shares", "qty", "quantity", "units", "holding qty", "qty."]:
            if candidate in col_map:
                qty_col = col_map[candidate]
                break

        buy_price_col = None
        for candidate in ["average price", "avg price", "avg. cost", "avg cost", "buy avg", "buy price", "cost price", "avg nav"]:
            if candidate in col_map:
                buy_price_col = col_map[candidate]
                break

        invested_col = None
        for candidate in ["invested value", "invested", "invested amount", "total cost", "cost value"]:
            if candidate in col_map:
                invested_col = col_map[candidate]
                break

        current_val_col = None
        for candidate in ["current value", "cur. val", "cur val", "market value", "present value"]:
            if candidate in col_map:
                current_val_col = col_map[candidate]
                break

        ltp_col = None
        for candidate in ["ltp", "current price", "market price", "cmp", "close price", "nav"]:
            if candidate in col_map:
                ltp_col = col_map[candidate]
                break

        if not name_col and not symbol_col:
            # Fallback to first non-empty column
            name_col = df.columns[0]

        holdings: List[Dict[str, Any]] = []

        for _, row in df.iterrows():
            raw_name = str(row.get(name_col, "")).strip() if name_col else ""
            raw_symbol = str(row.get(symbol_col, "")).strip() if symbol_col else ""

            # Skip empty or total/footer rows
            if not raw_name or raw_name.lower() in ["total", "summary", "nan", "none", "grand total"]:
                continue
            if raw_symbol.lower() in ["total", "summary"]:
                continue

            display_name = raw_name if raw_name and raw_name.lower() != "nan" else raw_symbol
            display_symbol = raw_symbol if raw_symbol and raw_symbol.lower() != "nan" else raw_name

            qty = cls._clean_number(row.get(qty_col)) if qty_col else 1.0
            avg_price = cls._clean_number(row.get(buy_price_col)) if buy_price_col else 0.0
            invested = cls._clean_number(row.get(invested_col)) if invested_col else (qty * avg_price)
            curr_val = cls._clean_number(row.get(current_val_col)) if current_val_col else 0.0

            if curr_val == 0.0 and ltp_col:
                ltp = cls._clean_number(row.get(ltp_col))
                curr_val = qty * ltp if qty > 0 else ltp

            if invested == 0.0 and avg_price > 0 and qty > 0:
                invested = qty * avg_price

            if curr_val == 0.0 and invested > 0:
                curr_val = invested

            if avg_price == 0.0 and qty > 0 and invested > 0:
                avg_price = round(invested / qty, 2)

            # Skip row if totally 0
            if invested == 0.0 and curr_val == 0.0 and qty == 0.0:
                continue

            pnl = round(curr_val - invested, 2)
            pnl_pct = round((pnl / invested) * 100, 2) if invested > 0 else 0.0
            asset_type = cls._detect_asset_type(display_name, display_symbol)

            holdings.append({
                "id": f"hold-{uuid.uuid4().hex[:8]}",
                "name": display_name,
                "symbol": display_symbol,
                "asset_type": asset_type,
                "type": asset_type,
                "quantity": round(qty, 4),
                "avg_buy_price": round(avg_price, 2),
                "invested": round(invested, 2),
                "current_value": round(curr_val, 2),
                "currentValue": round(curr_val, 2),
                "pnl": pnl,
                "pnl_pct": pnl_pct,
                "broker": broker
            })

        total_invested = sum(h["invested"] for h in holdings)
        total_current_value = sum(h["current_value"] for h in holdings)
        total_pnl = round(total_current_value - total_invested, 2)
        total_pnl_pct = round((total_pnl / total_invested) * 100, 2) if total_invested > 0 else 0.0

        # Allocation breakdown
        breakdown: Dict[str, float] = {}
        for h in holdings:
            t = h["asset_type"]
            breakdown[t] = round(breakdown.get(t, 0.0) + h["current_value"], 2)

        return {
            "success": True,
            "broker": broker,
            "holdings_count": len(holdings),
            "holdings": holdings,
            "summary": {
                "total_invested": round(total_invested, 2),
                "total_current_value": round(total_current_value, 2),
                "total_pnl": total_pnl,
                "total_pnl_pct": total_pnl_pct,
                "asset_breakdown": breakdown
            }
        }
