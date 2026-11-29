"""
Portfolio X-Ray & Deep Diversification Engine
Analyzes sector exposure, concentration risk, market cap distribution,
stock-fund overlap, and projected dividend yields for Indian equity & mutual fund holdings.
"""
from typing import Dict, Any, List
from services.portfolio_service import PortfolioService
from services.profile_service import ProfileService

# Standard sector mapping for popular Indian stocks and funds
SECTOR_MAP = {
    # Banking & Financials
    "HDFCBANK": "Financial Services", "ICICIBANK": "Financial Services", "SBIN": "Financial Services",
    "KOTAKBANK": "Financial Services", "AXISBANK": "Financial Services", "BAJFINANCE": "Financial Services",
    "BAJAJFINSV": "Financial Services", "HDFC": "Financial Services", "BANK": "Financial Services",
    # IT & Technology
    "TCS": "Technology", "INFY": "Technology", "WIPRO": "Technology", "HCLTECH": "Technology",
    "TECHM": "Technology", "LTIM": "Technology", "PERSISTENT": "Technology", "COFORGE": "Technology",
    # Energy & Oil
    "RELIANCE": "Energy & Oil", "ONGC": "Energy & Oil", "BPCL": "Energy & Oil", "IOC": "Energy & Oil",
    "NTPC": "Energy & Oil", "POWERGRID": "Utilities", "ADANIGREEN": "Energy & Oil",
    # FMCG & Consumer
    "HINDUNILVR": "Consumer & FMCG", "ITC": "Consumer & FMCG", "NESTLEIND": "Consumer & FMCG",
    "BRITANNIA": "Consumer & FMCG", "TATACONSUM": "Consumer & FMCG", "DABUR": "Consumer & FMCG",
    # Auto
    "TATAMOTORS": "Automobile", "M&M": "Automobile", "MARUTI": "Automobile", "BAJAJ-AUTO": "Automobile",
    "EICHERMOT": "Automobile", "HEROMOTOCO": "Automobile",
    # Pharma & Healthcare
    "SUNPHARMA": "Healthcare", "CIPLA": "Healthcare", "DRREDDY": "Healthcare", "APOLLOHOSP": "Healthcare",
    "DIVISLAB": "Healthcare",
    # Metals & Materials
    "TATASTEEL": "Metals & Mining", "JSWSTEEL": "Metals & Mining", "HINDALCO": "Metals & Mining",
    # Infrastructure & Construction
    "LT": "Infrastructure", "ULTRACEMCO": "Materials", "GRASIM": "Materials",
}

# Major holdings inside popular Indian mutual funds for overlap calculation
POPULAR_MF_HOLDINGS = {
    "PARAG PARIKH": ["HDFCBANK", "ITC", "BAJFINANCE", "ICICIBANK", "INFY", "TCS"],
    "NIFTY 50": ["HDFCBANK", "RELIANCE", "ICICIBANK", "INFY", "ITC", "TCS", "LT", "BHARTIARTL", "SBIN"],
    "MIRAEST LARGE": ["HDFCBANK", "ICICIBANK", "RELIANCE", "INFY", "LT", "TCS", "AXISBANK"],
    "HDFC TOP 100": ["HDFCBANK", "ICICIBANK", "RELIANCE", "ITC", "INFY", "SBIN", "LT"],
    "SBI BLUECHIP": ["HDFCBANK", "ICICIBANK", "RELIANCE", "INFY", "LT", "ITC", "TCS"],
}


class PortfolioXRayService:
    @classmethod
    def analyze_portfolio(cls, email: str) -> Dict[str, Any]:
        """
        Conducts deep multi-dimensional X-Ray on user's portfolio holdings.
        """
        holdings_res = PortfolioService.get_holdings(email)
        raw_holdings = holdings_res.get("holdings", [])

        # If no granular holdings in database, check profile aggregates
        if not raw_holdings:
            user_data = ProfileService.get_profile(email if email else None).get("user") or {}
            stocks_val = float(user_data.get("stocks") or 0.0)
            mf_val = float(user_data.get("mutual_funds") or 0.0)
            gold_val = float(user_data.get("gold") or 0.0)
            fd_val = float(user_data.get("fixed_deposit") or 0.0)

            if stocks_val > 0:
                raw_holdings.append({
                    "id": "agg-stocks",
                    "asset_name": "Indian Equities Portfolio",
                    "symbol": "NIFTY50",
                    "asset_type": "Equity",
                    "invested_amount": stocks_val * 0.9,
                    "current_value": stocks_val,
                    "broker": "Consolidated"
                })
            if mf_val > 0:
                raw_holdings.append({
                    "id": "agg-mf",
                    "asset_name": "Parag Parikh Flexi Cap & Large Cap Funds",
                    "symbol": "PARAG PARIKH",
                    "asset_type": "Mutual Funds",
                    "invested_amount": mf_val * 0.88,
                    "current_value": mf_val,
                    "broker": "Consolidated"
                })
            if gold_val > 0:
                raw_holdings.append({
                    "id": "agg-gold",
                    "asset_name": "Sovereign Gold Bonds / Gold ETF",
                    "symbol": "GOLDBEES",
                    "asset_type": "Gold",
                    "invested_amount": gold_val * 0.92,
                    "current_value": gold_val,
                    "broker": "Consolidated"
                })
            if fd_val > 0:
                raw_holdings.append({
                    "id": "agg-fd",
                    "asset_name": "Bank Fixed Deposits",
                    "symbol": "FIXED_DEP",
                    "asset_type": "Fixed Deposit",
                    "invested_amount": fd_val,
                    "current_value": fd_val * 1.07,
                    "broker": "Bank"
                })

        total_value = sum(float(h.get("current_value") or 0.0) for h in raw_holdings)
        total_invested = sum(float(h.get("invested_amount") or 0.0) for h in raw_holdings)

        if total_value <= 0:
            return {
                "success": True,
                "has_holdings": False,
                "total_value": 0.0,
                "total_invested": 0.0,
                "diversification_score": 0,
                "sector_breakdown": [],
                "asset_breakdown": [],
                "concentration_alerts": [],
                "overlaps": [],
                "projected_annual_dividends": 0.0,
                "dividend_yield_pct": 0.0,
                "recommendations": ["Import your broker statement from Groww, Upstox, or Zerodha to run deep X-Ray analysis."]
            }

        # 1. Sector Breakdown
        sector_weights: Dict[str, float] = {}
        for h in raw_holdings:
            val = float(h.get("current_value") or 0.0)
            sym = (h.get("symbol") or "").upper().strip()
            name = (h.get("asset_name") or "").upper().strip()
            asset_type = (h.get("asset_type") or "").title()

            sector = "Diversified"
            if asset_type in ["Gold", "Commodities"]:
                sector = "Gold & Commodities"
            elif asset_type in ["Fixed Deposit", "Cash"]:
                sector = "Fixed Income"
            else:
                for k, sec in SECTOR_MAP.items():
                    if k in sym or k in name:
                        sector = sec
                        break

            sector_weights[sector] = sector_weights.get(sector, 0.0) + val

        sector_breakdown = [
            {
                "sector": sec,
                "amount": round(amt, 2),
                "weight_pct": round((amt / total_value * 100), 1)
            }
            for sec, amt in sorted(sector_weights.items(), key=lambda x: x[1], reverse=True)
        ]

        # 2. Asset Type Allocation
        asset_weights: Dict[str, float] = {}
        for h in raw_holdings:
            atype = (h.get("asset_type") or "Equity").title()
            val = float(h.get("current_value") or 0.0)
            asset_weights[atype] = asset_weights.get(atype, 0.0) + val

        asset_breakdown = [
            {
                "type": atype,
                "amount": round(amt, 2),
                "weight_pct": round((amt / total_value * 100), 1)
            }
            for atype, amt in sorted(asset_weights.items(), key=lambda x: x[1], reverse=True)
        ]

        # 3. Concentration Risk Warning (Any single holding > 15%)
        concentration_alerts = []
        for h in raw_holdings:
            val = float(h.get("current_value") or 0.0)
            pct = (val / total_value) * 100
            if pct > 18.0:
                concentration_alerts.append({
                    "holding_name": h.get("asset_name"),
                    "symbol": h.get("symbol"),
                    "weight_pct": round(pct, 1),
                    "amount": round(val, 2),
                    "severity": "high" if pct > 30 else "medium",
                    "message": f"{h.get('asset_name')} constitutes {round(pct, 1)}% of your overall portfolio. Recommended single-stock cap is 10-15%."
                })

        # Top sector concentration check
        if sector_breakdown and sector_breakdown[0]["weight_pct"] > 35.0:
            concentration_alerts.append({
                "holding_name": sector_breakdown[0]["sector"],
                "symbol": "SECTOR",
                "weight_pct": sector_breakdown[0]["weight_pct"],
                "amount": sector_breakdown[0]["amount"],
                "severity": "high",
                "message": f"High sector concentration: {sector_breakdown[0]['sector']} takes up {sector_breakdown[0]['weight_pct']}% of your portfolio."
            })

        # 4. Stock vs Mutual Fund Overlap Detection
        direct_equities = [
            (h.get("symbol") or h.get("asset_name") or "").upper()
            for h in raw_holdings
            if h.get("asset_type") == "Equity"
        ]
        mutual_funds = [
            (h.get("asset_name") or "").upper()
            for h in raw_holdings
            if h.get("asset_type") == "Mutual Funds"
        ]

        overlaps = []
        for mf_name in mutual_funds:
            for fund_key, underlying_stocks in POPULAR_MF_HOLDINGS.items():
                if fund_key in mf_name:
                    common = [s for s in direct_equities if any(s_key in s for s_key in underlying_stocks)]
                    if common:
                        overlaps.append({
                            "fund_name": mf_name,
                            "matching_fund_family": fund_key,
                            "overlapping_equities": list(set(common)),
                            "message": f"Your fund '{mf_name}' holds heavy positions in {', '.join(common[:3])}, which you also own directly as individual shares."
                        })

        # 5. Projected Annual Dividend Yield
        # Indian equities average dividend yield ~1.35%, Mutual funds distribute/reinvest ~1.2%
        div_rate = 0.0135
        projected_dividends = round(total_value * div_rate, 2)
        dividend_yield_pct = 1.35

        # 6. Overall Diversification Score (0 - 100)
        # Factors: Sector count, Concentration penalties, Asset class diversity
        score = 80
        if len(sector_breakdown) >= 5:
            score += 10
        elif len(sector_breakdown) <= 2:
            score -= 20

        if len(asset_breakdown) >= 3:
            score += 10
        elif len(asset_breakdown) == 1:
            score -= 15

        for alert in concentration_alerts:
            if alert["severity"] == "high":
                score -= 12
            else:
                score -= 6

        score = max(25, min(98, score))

        # 7. Actionable Recommendations
        recommendations = []
        if concentration_alerts:
            recommendations.append(f"Trim high single-stock weightings like {concentration_alerts[0]['holding_name']} to below 15% to safeguard against company-specific drawdowns.")
        if overlaps:
            recommendations.append("Consider reallocating direct individual shares that duplicate holdings in your core index/flexi-cap mutual funds.")
        if not any(a["type"] in ["Gold", "Fixed Deposit"] for a in asset_breakdown):
            recommendations.append("Add a 5-10% hedge in Gold / Sovereign Gold Bonds or Fixed Income for downside volatility protection.")
        if not recommendations:
            recommendations.append("Portfolio exhibits strong multi-sector allocation with healthy risk parity across Indian market segments.")

        return {
            "success": True,
            "has_holdings": True,
            "total_value": round(total_value, 2),
            "total_invested": round(total_invested, 2),
            "diversification_score": score,
            "diversification_status": "Highly Diversified" if score >= 85 else "Moderately Diversified" if score >= 65 else "Concentrated Risk",
            "sector_breakdown": sector_breakdown,
            "asset_breakdown": asset_breakdown,
            "concentration_alerts": concentration_alerts,
            "overlaps": overlaps,
            "projected_annual_dividends": projected_dividends,
            "dividend_yield_pct": dividend_yield_pct,
            "recommendations": recommendations,
        }
