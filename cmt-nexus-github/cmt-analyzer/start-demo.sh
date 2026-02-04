#!/bin/bash

# CMT Analyzer - Quick Start Script
# This script starts the demo server (no npm install required!)

echo "╔═══════════════════════════════════════════════════════╗"
echo "║                                                       ║"
echo "║        🎨 CMT Analyzer - Starting Demo Server        ║"
echo "║                                                       ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo "   Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node --version) detected"
echo ""

# Check if port 3000 is available
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  Port 3000 is already in use"
    echo "   Trying to stop existing server..."
    kill $(lsof -t -i:3000) 2>/dev/null
    sleep 2
fi

echo "🚀 Starting server..."
echo ""

# Start the simple server
node simple-server-demo.js &
SERVER_PID=$!

# Wait for server to start
sleep 2

# Test if server is running
if curl -s http://localhost:3000/DEMO.html > /dev/null; then
    echo "╔═══════════════════════════════════════════════════════╗"
    echo "║                                                       ║"
    echo "║        ✅ SERVER RUNNING SUCCESSFULLY!                ║"
    echo "║                                                       ║"
    echo "║        🌐 Open in your browser:                       ║"
    echo "║                                                       ║"
    echo "║        Premium UI Demo (Instant):                    ║"
    echo "║        👉 http://localhost:3000/DEMO.html             ║"
    echo "║                                                       ║"
    echo "║        Login Page (Full UI):                         ║"
    echo "║        👉 http://localhost:3000/                      ║"
    echo "║                                                       ║"
    echo "║        Login Credentials:                            ║"
    echo "║        • admin / admin123                            ║"
    echo "║        • john.doe / password123                      ║"
    echo "║        • demo / demo123                              ║"
    echo "║                                                       ║"
    echo "║        Press Ctrl+C to stop the server               ║"
    echo "║                                                       ║"
    echo "╚═══════════════════════════════════════════════════════╝"
    echo ""
    
    # Keep server running
    wait $SERVER_PID
else
    echo "❌ Failed to start server"
    echo "   Please check if port 3000 is available"
    kill $SERVER_PID 2>/dev/null
    exit 1
fi
