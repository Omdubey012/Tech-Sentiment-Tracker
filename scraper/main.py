import os
import time
import requests
from typing import List, Dict
from playwright.sync_api import sync_playwright

BACKEND_URL = os.environ.get("BACKEND_URL", "http://localhost:8000")
TICKERS = ["$GOOGL", "$NVDA", "$TSLA"]

def scrape_yahoo_finance(page, ticker: str) -> List[str]:
    print(f"Scraping Yahoo Finance for {ticker}...")
    symbol = ticker.replace("$", "")
    page.goto(f"https://finance.yahoo.com/quote/{symbol}/news", timeout=60000)
    page.wait_for_selector('h3', timeout=15000)
    
    headlines = []
    # Extract text from prominent header tags
    elements = page.query_selector_all('h3')
    for el in elements[:6]: 
        text = el.inner_text().strip()
        if text and len(text) > 15:
            headlines.append(text)
    return headlines

def scrape_reuters(page, ticker: str) -> List[str]:
    print(f"Scraping Reuters for {ticker}...")
    symbol = ticker.replace("$", "")
    page.goto(f"https://www.reuters.com/search/news?blob={symbol}", timeout=60000)
    
    headlines = []
    try:
        # Wait for search results
        page.wait_for_selector('.search-result-title, .media-story-card__headline__2w-1_, [data-testid="Heading"]', timeout=15000)
        elements = page.query_selector_all('.search-result-title, .media-story-card__headline__2w-1_, [data-testid="Heading"]')
        for el in elements[:6]:
            text = el.inner_text().strip()
            if text and len(text) > 15:
                headlines.append(text)
    except Exception as e:
        print(f"Reuters timeout/error for {ticker}: {e}")
    return headlines

def run_scraper():
    print("Starting scraping cycle...")
    all_headlines = []
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36")
        page = context.new_page()
        
        for ticker in TICKERS:
            # Yahoo
            try:
                y_headlines = scrape_yahoo_finance(page, ticker)
                for h in y_headlines:
                    all_headlines.append({"ticker": ticker, "headline": h, "source": "Yahoo Finance"})
            except Exception as e:
                print(f"Error on Yahoo for {ticker}: {e}")
                
            # Reuters
            try:
                r_headlines = scrape_reuters(page, ticker)
                for h in r_headlines:
                    all_headlines.append({"ticker": ticker, "headline": h, "source": "Reuters"})
            except Exception as e:
                print(f"Error on Reuters for {ticker}: {e}")
                
        browser.close()
        
    print(f"Scraped {len(all_headlines)} total headlines. Pushing to backend...")
    
    success_count = 0
    for item in all_headlines:
        try:
            resp = requests.post(f"{BACKEND_URL}/ingest", json=item, timeout=10)
            if resp.status_code == 200:
                success_count += 1
        except Exception as e:
            print(f"Error posting to backend ({item['headline'][:20]}...): {e}")
            
    print(f"Successfully ingested {success_count}/{len(all_headlines)} headlines.")

if __name__ == "__main__":
    while True:
        run_scraper()
        print("Sleeping for 15 minutes...")
        time.sleep(15 * 60)
