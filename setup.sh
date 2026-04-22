#!/bin/bash
# Setup script for Streaming Platform

set -e

echo "🚀 Starting Streaming Platform Setup..."

# Backend setup
echo "📦 Setting up Backend..."
cd backend

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created backend/.env - Please update with your settings"
else
    echo "✅ backend/.env already exists"
fi

# Check Python version
python_version=$(python3 --version 2>&1 | grep -oP '\d+\.\d+')
echo "✅ Python version: $python_version"

# Frontend setup
echo "📦 Setting up Frontend..."
cd ../frontend

# Install dependencies
if [ -f package.json ]; then
    echo "📥 Installing frontend dependencies..."
    npm install
    echo "✅ Frontend dependencies installed"
else
    echo "⚠️  package.json not found"
fi

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your settings (SECRET_KEY, DATABASE_URL, etc.)"
echo "2. Run: docker-compose up -d"
echo "3. Access the app at http://localhost:3000"
echo ""
