#!/bin/bash

# Job Application Tracker - Setup Script
# Run this script to quickly set up your development environment

echo "========================================"
echo "  Job Application Tracker - Setup"
echo "========================================"
echo ""

# Check if Node.js is installed
echo "Checking Node.js installation..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✓ Node.js found: $NODE_VERSION"
else
    echo "✗ Node.js not found. Please install Node.js 18+ from nodejs.org"
    exit 1
fi

# Check if npm is available
echo "Checking npm..."
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "✓ npm found: v$NPM_VERSION"
else
    echo "✗ npm not found"
    exit 1
fi

echo ""
echo "Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✓ Dependencies installed successfully"
else
    echo "✗ Failed to install dependencies"
    exit 1
fi

echo ""
echo "========================================"
echo "  Setup Instructions"
echo "========================================"
echo ""

echo "1. Create a Supabase account:"
echo "   → Visit https://supabase.com"
echo "   → Create a new project"
echo ""

echo "2. Run the database migration:"
echo "   → Go to Supabase Dashboard → SQL Editor"
echo "   → Copy contents of supabase/migrations/001_initial_schema.sql"
echo "   → Paste and execute the SQL"
echo ""

echo "3. Get your Supabase credentials:"
echo "   → Project Settings → API"
echo "   → Copy Project URL and anon/public key"
echo ""

echo "4. Configure environment variables:"
if [ -f ".env" ]; then
    echo "   → .env file already exists"
    echo "   → Update with your Supabase credentials"
else
    echo "   → Creating .env file from template..."
    cp .env.example .env
    echo "   ✓ .env file created"
    echo "   → Edit .env and add your Supabase credentials"
fi
echo ""

echo "5. Optional - Set up Google OAuth:"
echo "   → Supabase Dashboard → Authentication → Providers"
echo "   → Enable Google provider"
echo "   → Follow setup instructions"
echo ""

echo "6. Optional - Get LinkPreview API key:"
echo "   → Visit https://linkpreview.net"
echo "   → Sign up for free API key"
echo "   → Add to .env file"
echo ""

echo "========================================"
echo "  Ready to Start!"
echo "========================================"
echo ""

echo "After configuring .env, run:"
echo "  npm run dev"
echo ""

echo "Then visit: http://localhost:5173"
echo ""

echo "For detailed instructions, see:"
echo "  • README.md - Full documentation"
echo "  • QUICKSTART.md - Quick setup guide"
echo "  • DEPLOYMENT.md - Deployment instructions"
echo ""

echo "Happy job hunting! 🚀"
