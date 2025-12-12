# Job Application Tracker - Setup Script
# Run this script to quickly set up your development environment

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Job Application Tracker - Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found. Please install Node.js 18+ from nodejs.org" -ForegroundColor Red
    exit 1
}

# Check if npm is available
Write-Host "Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✓ npm found: v$npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ npm not found" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "✗ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Instructions" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Create a Supabase account:" -ForegroundColor White
Write-Host "   → Visit https://supabase.com" -ForegroundColor Gray
Write-Host "   → Create a new project" -ForegroundColor Gray
Write-Host ""

Write-Host "2. Run the database migration:" -ForegroundColor White
Write-Host "   → Go to Supabase Dashboard → SQL Editor" -ForegroundColor Gray
Write-Host "   → Copy contents of supabase/migrations/001_initial_schema.sql" -ForegroundColor Gray
Write-Host "   → Paste and execute the SQL" -ForegroundColor Gray
Write-Host ""

Write-Host "3. Get your Supabase credentials:" -ForegroundColor White
Write-Host "   → Project Settings → API" -ForegroundColor Gray
Write-Host "   → Copy Project URL and anon/public key" -ForegroundColor Gray
Write-Host ""

Write-Host "4. Configure environment variables:" -ForegroundColor White
if (Test-Path ".env") {
    Write-Host "   → .env file already exists" -ForegroundColor Yellow
    Write-Host "   → Update with your Supabase credentials" -ForegroundColor Gray
} else {
    Write-Host "   → Creating .env file from template..." -ForegroundColor Gray
    Copy-Item ".env.example" ".env"
    Write-Host "   ✓ .env file created" -ForegroundColor Green
    Write-Host "   → Edit .env and add your Supabase credentials" -ForegroundColor Gray
}
Write-Host ""

Write-Host "5. Optional - Set up Google OAuth:" -ForegroundColor White
Write-Host "   → Supabase Dashboard → Authentication → Providers" -ForegroundColor Gray
Write-Host "   → Enable Google provider" -ForegroundColor Gray
Write-Host "   → Follow setup instructions" -ForegroundColor Gray
Write-Host ""

Write-Host "6. Optional - Get LinkPreview API key:" -ForegroundColor White
Write-Host "   → Visit https://linkpreview.net" -ForegroundColor Gray
Write-Host "   → Sign up for free API key" -ForegroundColor Gray
Write-Host "   → Add to .env file" -ForegroundColor Gray
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Ready to Start!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "After configuring .env, run:" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor Green
Write-Host ""

Write-Host "Then visit: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""

Write-Host "For detailed instructions, see:" -ForegroundColor White
Write-Host "  • README.md - Full documentation" -ForegroundColor Gray
Write-Host "  • QUICKSTART.md - Quick setup guide" -ForegroundColor Gray
Write-Host "  • DEPLOYMENT.md - Deployment instructions" -ForegroundColor Gray
Write-Host ""

Write-Host "Happy job hunting! 🚀" -ForegroundColor Cyan
