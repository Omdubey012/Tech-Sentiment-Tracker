from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import List, Optional

class HeadlineIngest(BaseModel):
    ticker: str
    headline: str
    source: str

class HeadlineResponse(BaseModel):
    id: int
    timestamp: datetime
    ticker: str
    headline: str
    sentiment_score: float
    source: str

    model_config = ConfigDict(from_attributes=True)

class StatsResponse(BaseModel):
    ticker: str
    average_sentiment: float
    count: int
