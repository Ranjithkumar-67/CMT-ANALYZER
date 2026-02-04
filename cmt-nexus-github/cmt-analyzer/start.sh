#!/bin/bash

# CMT Analyzer - Quick Start Script
# This script starts the application with zero dependencies

clear

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                                                               ║"
echo "║          🎨 CMT ANALYZER - PREMIUM UI EDITION 🎨             ║"
echo "║                                                               ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo ""
    echo "Please install Node.js from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node --version) detected"
echo ""

# Check if we're in the right directory
if [ ! -f "simple-server.js" ]; then
    echo "❌ Error: simple-server.js not found!"
    echo "Please run this script from the cmt-analyzer directory"
    exit 1
fi

echo "🚀 Starting CMT Analyzer Server..."
echo ""

# Start the server
node simple-server.js &
SERVER_PID=$!

# Wait a moment for server to start
sleep 2

# Check if server is running
if ps -p $SERVER_PID > /dev/null; then
    echo ""
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║                    SERVER RUNNING! 🎉                         ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo ""
    echo "📱 Access the application:"
    echo "   🌐 http://localhost:3000"
    echo ""
    echo "🔐 Login Credentials:"
    echo "   👤 Username: admin"
    echo "   🔑 Password: admin123"
    echo ""
    echo "   OR try:"
    echo "   👤 john.doe / password123"
    echo "   👤 demo / demo123"
    echo ""
    echo "🎯 What to expect:"
    echo "   ✨ Beautiful animated login page"
    echo "   🎨 Vibrant gradients and glassmorphism"
    echo "   📊 Interactive dashboard with smooth animations"
    echo "   🎊 Confetti celebration on analysis!"
    echo ""
    echo "💡 Sample files are in the 'samples/' folder"
    echo ""
    echo "⏹️  To stop the server: Press Ctrl+C or run 'pkill -f simple-server'"
    echo ""
    echo "═══════════════════════════════════════════════════════════════"
    echo ""
    
    # Keep script running
    wait $SERVER_PID
else
    echo "❌ Failed to start server!"
    echo ""
    echo "Try running directly:"
    echo "   node simple-server.js"
    exit 1
fi
