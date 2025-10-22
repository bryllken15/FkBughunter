Write-Host "Starting Bug Hunter Game Server..." -ForegroundColor Green
Write-Host ""
Write-Host "Server will be available at: http://localhost:8000" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Cyan
Write-Host ""

try {
    python -m http.server 8000
} catch {
    Write-Host "Python not found. Trying alternative methods..." -ForegroundColor Red
    
    # Try Node.js serve
    try {
        npx serve -p 8000
    } catch {
        Write-Host "Node.js not found. Please install Python or Node.js" -ForegroundColor Red
        Write-Host "Or use: php -S localhost:8000" -ForegroundColor Yellow
    }
}
