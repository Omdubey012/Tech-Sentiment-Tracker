from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
from typing import List
from pydantic import BaseModel

import backend.models as models
from backend.database import engine, get_db
from backend.sentiment import analyze_sentiment
from backend.schemas import HeadlineIngest, HeadlineResponse, StatsResponse
from fastapi.middleware.cors import CORSMiddleware

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Real-Time Tech Stock Sentiment Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "Agent B (The Analyst) is running"}

@app.post("/ingest", response_model=HeadlineResponse)
def ingest_headline(item: HeadlineIngest, db: Session = Depends(get_db)):
    """
    Agent A posts raw headlines here.
    """
    score = analyze_sentiment(item.headline, item.ticker)
    
    db_item = models.HeadlineSentiment(
        ticker=item.ticker.upper(),
        headline=item.headline,
        sentiment_score=score,
        source=item.source
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    
    return db_item

@app.get("/sentiment", response_model=List[HeadlineResponse])
def get_sentiment(ticker: str = None, hours_ago: int = 24, db: Session = Depends(get_db)):
    """
    Agent C polls this endpoint.
    Retrieves sentiment timeseries data for the past 'hours_ago' hours.
    """
    cutoff_time = datetime.now(timezone.utc) - timedelta(hours=hours_ago)
    
    query = db.query(models.HeadlineSentiment).filter(
        models.HeadlineSentiment.timestamp >= cutoff_time
    )
    
    if ticker:
        query = query.filter(models.HeadlineSentiment.ticker == ticker.upper())
        
    return query.order_by(models.HeadlineSentiment.timestamp.asc()).all()

@app.get("/stats", response_model=List[StatsResponse])
def get_stats(hours_ago: int = 24, db: Session = Depends(get_db)):
    """
    Aggregated metrics for Agent C dashboard summaries.
    """
    cutoff_time = datetime.now(timezone.utc) - timedelta(hours=hours_ago)
    records = db.query(models.HeadlineSentiment).filter(
        models.HeadlineSentiment.timestamp >= cutoff_time
    ).all()
    
    stats = {}
    for r in records:
        if r.ticker not in stats:
            stats[r.ticker] = {"total_score": 0, "count": 0}
        stats[r.ticker]["total_score"] += r.sentiment_score
        stats[r.ticker]["count"] += 1
        
    response = []
    for t, data in stats.items():
        response.append(
            StatsResponse(
                ticker=t,
                average_sentiment=data["total_score"] / data["count"] if data["count"] > 0 else 0,
                count=data["count"]
            )
        )
    return response
