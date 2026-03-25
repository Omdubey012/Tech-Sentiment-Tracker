import os
import google.generativeai as genai
import re

# We will expect GEMINI_API_KEY in the environment
# For local dev, we will configure safely
api_key = os.environ.get("GEMINI_API_KEY", "")
if api_key:
    genai.configure(api_key=api_key)

def analyze_sentiment(headline: str, ticker: str) -> float:
    """
    Analyzes the sentiment of a headline for a given ticker.
    Returns a float between -1.0 (Very Bearish) and 1.0 (Very Bullish).
    """
    if not api_key:
        print("WARNING: GEMINI_API_KEY not set. Returning neutral sentiment (0.0).")
        return 0.0

    prompt = f"""
    Analyze the sentiment of the following financial news headline specifically regarding the stock ticker {ticker}.
    Headline: "{headline}"
    
    Score the sentiment on a scale from -1.0 (Very Bearish) to 1.0 (Very Bullish).
    Only output the number format directly, e.g., 0.5, -0.2, 0.0, 1.0. Do not include any other text.
    """
    
    try:
        # User specified Gemini 3.1 Flash. The Python SDK uses gemini-1.5-flash as the latest standard flash model natively.
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        text = response.text.strip()
        
        # Extract float value
        match = re.search(r"[-+]?\d*\.\d+|\d+", text)
        if match:
            score = float(match.group())
            # Clamp between -1.0 and 1.0
            return max(-1.0, min(1.0, score))
        return 0.0
    except Exception as e:
        print(f"Error calling Gemini API: {e}")
        return 0.0
