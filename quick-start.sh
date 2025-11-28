#!/bin/bash

echo "🚀 Proxify Hackathon Project - Quick Start"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
echo ""

echo "Installing root dependencies..."
npm install

echo ""
echo "Installing backend dependencies..."
cd server
npm install

echo ""
echo "Installing frontend dependencies..."
cd ../client
npm install

cd ..

echo ""
echo "✅ All dependencies installed!"
echo ""
echo "📝 Next steps:"
echo "1. Set up your .env file in the server directory:"
echo "   cd server"
echo "   cp .env.example .env"
echo "   # Edit .env and add your MongoDB URI and OpenAI API key"
echo ""
echo "2. Make sure MongoDB is running"
echo ""
echo "3. Start the development servers:"
echo "   npm run dev"
echo ""
echo "4. Open http://localhost:5173 in your browser"
echo ""
echo "For more details, see SETUP.md"

