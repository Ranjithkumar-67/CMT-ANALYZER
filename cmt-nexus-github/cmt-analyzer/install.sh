#!/bin/bash

# CMT Analyzer Installation Script

echo "╔═══════════════════════════════════════════════════════╗"
echo "║                                                       ║"
echo "║        CMT Analyzer - Installation Script            ║"
echo "║                                                       ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 14 ]; then
    echo "❌ Node.js version 14 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✓ Node.js $(node -v) detected"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed successfully"
echo ""

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p uploads reports

echo "✓ Directories created"
echo ""

# Copy .env.example to .env if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✓ .env file created. Please update it with your configuration."
else
    echo "✓ .env file already exists"
fi

echo ""
echo "╔═══════════════════════════════════════════════════════╗"
echo "║                                                       ║"
echo "║        Installation Complete! 🎉                     ║"
echo "║                                                       ║"
echo "║        To start the server, run:                     ║"
echo "║        $ npm start                                    ║"
echo "║                                                       ║"
echo "║        Then visit: http://localhost:3000             ║"
echo "║                                                       ║"
echo "╚═══════════════════════════════════════════════════════╝"
