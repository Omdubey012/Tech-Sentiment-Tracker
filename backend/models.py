from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime, timezone
from backend.database import Base

class HeadlineSentiment(Base):
    __tablename__ = "headline_sentiment"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    ticker = Column(String, index=True)
    headline = Column(String)
    sentiment_score = Column(Float)
    source = Column(String)
