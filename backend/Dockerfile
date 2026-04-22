FROM python:3.11-slim

WORKDIR /app

# System dependencies + FFmpeg (Streaming ke liye zaroori hai)
RUN apt-get update && apt-get install -y \
    ffmpeg \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Python packages install karo
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# App code copy karo
COPY . .

EXPOSE 8000

# ✅ FIX: --reload hata diya hai production ke liye
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
