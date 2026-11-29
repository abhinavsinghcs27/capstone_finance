import os
import sys
import unittest
import pandas as pd
from unittest.mock import patch

# Add backend directory to sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from app import create_app
from extensions import db
from services.portfolio_parser import PortfolioParserService
from services.portfolio_service import PortfolioService


class TestPortfolioService(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.app.config["TESTING"] = True
        self.app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///:memory:"
        self.ctx = self.app.app_context()
        self.ctx.push()
        db.create_all()

        self.test_email = "investor@finartha.com"
        self.temp_files = []

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.ctx.pop()
        for f in self.temp_files:
            if os.path.exists(f):
                try:
                    os.remove(f)
                except Exception:
                    pass

    def test_parse_groww_csv(self):
        csv_path = "backend/temp/test_groww_holdings.csv"
        os.makedirs(os.path.dirname(csv_path), exist_ok=True)
        self.temp_files.append(csv_path)

        data = {
            "Stock Name": ["Reliance Industries", "Tata Consultancy Services", "Parag Parikh Flexi Cap Fund Direct Growth"],
            "Symbol": ["RELIANCE", "TCS", "PPFAS"],
            "Shares": [10, 5, 250],
            "Average Price": [2450.0, 3500.0, 65.5],
            "Invested Value": [24500.0, 17500.0, 16375.0],
            "Current Value": [27000.0, 19000.0, 19500.0]
        }
        df = pd.DataFrame(data)
        df.to_csv(csv_path, index=False)

        parsed = PortfolioParserService.parse(csv_path)
        self.assertTrue(parsed["success"])
        self.assertEqual(parsed["holdings_count"], 3)
        self.assertEqual(len(parsed["holdings"]), 3)

        # Verify asset types
        h_names = {h["name"]: h["asset_type"] for h in parsed["holdings"]}
        self.assertEqual(h_names["Reliance Industries"], "Equity")
        self.assertEqual(h_names["Tata Consultancy Services"], "Equity")
        self.assertEqual(h_names["Parag Parikh Flexi Cap Fund Direct Growth"], "Mutual Funds")

        # Verify summary
        self.assertEqual(parsed["summary"]["total_invested"], 58375.0)
        self.assertEqual(parsed["summary"]["total_current_value"], 65500.0)
        self.assertEqual(parsed["summary"]["total_pnl"], 7125.0)

    def test_parse_upstox_csv(self):
        csv_path = "backend/temp/test_upstox_holdings.csv"
        os.makedirs(os.path.dirname(csv_path), exist_ok=True)
        self.temp_files.append(csv_path)

        data = {
            "Scrip Name": ["INFOSYS LTD", "HDFC BANK LTD", "NIPPON INDIA GOLD BEES ETF"],
            "Symbol": ["INFY", "HDFCBANK", "GOLDBEES"],
            "Qty": [20, 15, 100],
            "Avg Buy Price": [1450.0, 1550.0, 55.0],
            "Invested Amount": [29000.0, 23250.0, 5500.0],
            "Current Value": [31000.0, 24500.0, 6200.0]
        }
        df = pd.DataFrame(data)
        df.to_csv(csv_path, index=False)

        parsed = PortfolioParserService.parse(csv_path)
        self.assertTrue(parsed["success"])
        self.assertEqual(parsed["holdings_count"], 3)

        # Check Gold detection
        gold_holding = [h for h in parsed["holdings"] if "GOLD" in h["name"]][0]
        self.assertEqual(gold_holding["asset_type"], "Gold")

    def test_save_and_get_holdings(self):
        sample_holdings = [
            {
                "id": "h-1",
                "name": "ITC Ltd",
                "symbol": "ITC",
                "asset_type": "Equity",
                "quantity": 100,
                "avg_buy_price": 420.0,
                "invested": 42000.0,
                "current_value": 45000.0,
                "pnl": 3000.0,
                "pnl_pct": 7.14
            },
            {
                "id": "h-2",
                "name": "Mirae Asset Large Cap Fund",
                "symbol": "MIRAE",
                "asset_type": "Mutual Funds",
                "quantity": 500,
                "avg_buy_price": 85.0,
                "invested": 42500.0,
                "current_value": 48000.0,
                "pnl": 5500.0,
                "pnl_pct": 12.94
            }
        ]

        save_res = PortfolioService.save_holdings(self.test_email, sample_holdings, broker="Groww", replace=True)
        self.assertTrue(save_res["success"])

        get_res = PortfolioService.get_holdings(self.test_email)
        self.assertTrue(get_res["success"])
        self.assertEqual(len(get_res["holdings"]), 2)
        self.assertEqual(get_res["summary"]["total_invested"], 84500.0)
        self.assertEqual(get_res["summary"]["total_current_value"], 93000.0)

        # Test deleting a holding
        del_success = PortfolioService.delete_holding(self.test_email, "h-1")
        self.assertTrue(del_success)

        get_res_after = PortfolioService.get_holdings(self.test_email)
        self.assertEqual(len(get_res_after["holdings"]), 1)
        self.assertEqual(get_res_after["holdings"][0]["name"], "Mirae Asset Large Cap Fund")


if __name__ == "__main__":
    unittest.main()
