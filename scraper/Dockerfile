FROM mcr.microsoft.com/playwright/python:v1.43.0-jammy
WORKDIR /app
ENV PYTHONPATH=/app
COPY scraper/requirements.txt ./scraper/
RUN pip install --no-cache-dir -r scraper/requirements.txt
COPY scraper/ ./scraper/
CMD ["python", "scraper/main.py"]
