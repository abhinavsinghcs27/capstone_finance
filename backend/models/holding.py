from datetime import datetime
from extensions import db


class Holding(db.Model):
    __tablename__ = "holdings"

    id = db.Column(db.String(64), primary_key=True)
    user_email = db.Column(db.String(120), nullable=False, index=True)
    name = db.Column(db.String(200), nullable=False)
    symbol = db.Column(db.String(60), nullable=True)
    asset_type = db.Column(db.String(50), nullable=False, default="Equity")  # Equity, Mutual Funds, Gold, Fixed Deposit, ETF, Other
    quantity = db.Column(db.Float, nullable=False, default=1.0)
    avg_buy_price = db.Column(db.Float, nullable=False, default=0.0)
    invested = db.Column(db.Float, nullable=False, default=0.0)
    current_value = db.Column(db.Float, nullable=False, default=0.0)
    pnl = db.Column(db.Float, nullable=True, default=0.0)
    pnl_pct = db.Column(db.Float, nullable=True, default=0.0)
    broker = db.Column(db.String(50), nullable=True, default="Groww")
    created_at = db.Column(db.String(40), default=lambda: datetime.utcnow().isoformat())

    def to_dict(self):
        return {
            "id": self.id,
            "user_email": self.user_email,
            "name": self.name,
            "symbol": self.symbol,
            "asset_type": self.asset_type,
            "type": self.asset_type,  # alias for frontend compatibility
            "quantity": self.quantity,
            "avg_buy_price": self.avg_buy_price,
            "invested": self.invested,
            "current_value": self.current_value,
            "currentValue": self.current_value,  # alias for frontend compatibility
            "pnl": self.pnl,
            "pnl_pct": self.pnl_pct,
            "broker": self.broker,
            "created_at": self.created_at
        }
