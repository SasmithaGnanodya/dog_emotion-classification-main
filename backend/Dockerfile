# Use a lighter python image
FROM python:3.9-slim

# Set working directory
WORKDIR /app

# Install system dependencies if necessary (e.g. for Pillow or TF extensions)
# python3-opencv might be needed depending on image ops, but Pillow usually handles most
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libsndfile1 \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for caching
COPY requirements.txt .

# Install dependencies
# Using tensorflow-cpu to keep image smaller if GPU not needed/available in docker
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application
COPY . .

# Expose port
EXPOSE 8000

# Run the application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
