# PowerShell script to help set up testnet environment variables
# Run this script to add required testnet variables to .env.local

Write-Host "=== Testnet Environment Setup ===" -ForegroundColor Cyan
Write-Host ""

$envFile = ".env.local"

if (-not (Test-Path $envFile)) {
    Write-Host "Creating .env.local file..." -ForegroundColor Yellow
    New-Item -Path $envFile -ItemType File | Out-Null
}

$content = Get-Content $envFile -Raw -ErrorAction SilentlyContinue
if (-not $content) { $content = "" }

Write-Host "Please provide the following information:" -ForegroundColor Yellow
Write-Host ""

# Get Mumbai RPC URL
$mumbaiRpc = Read-Host "Enter Mumbai RPC URL (from Alchemy/Infura)"
if ($mumbaiRpc -and $mumbaiRpc -notmatch "yourKey|placeholder") {
    if ($content -match "MUMBAI_RPC_URL=") {
        $content = $content -replace "MUMBAI_RPC_URL=.*", "MUMBAI_RPC_URL=$mumbaiRpc"
    } else {
        $content += "`nMUMBAI_RPC_URL=$mumbaiRpc`n"
    }
    
    if ($content -match "NEXT_PUBLIC_RPC_URL=") {
        $content = $content -replace "NEXT_PUBLIC_RPC_URL=.*", "NEXT_PUBLIC_RPC_URL=$mumbaiRpc"
    } else {
        $content += "`nNEXT_PUBLIC_RPC_URL=$mumbaiRpc`n"
    }
    Write-Host "✅ Mumbai RPC URL added" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping RPC URL (invalid or empty)" -ForegroundColor Yellow
}

# Get Private Key
Write-Host ""
Write-Host "⚠️  WARNING: Only use a TEST WALLET private key!" -ForegroundColor Red
Write-Host "   Never use your main wallet's private key!" -ForegroundColor Red
$privateKey = Read-Host "Enter test wallet private key (0x...)" -AsSecureString
$privateKeyPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($privateKey)
)

if ($privateKeyPlain -and $privateKeyPlain -match "^0x[a-fA-F0-9]{64}$") {
    if ($content -match "PRIVATE_KEY=") {
        $content = $content -replace "PRIVATE_KEY=.*", "PRIVATE_KEY=$privateKeyPlain"
    } else {
        $content += "`nPRIVATE_KEY=$privateKeyPlain`n"
    }
    Write-Host "✅ Private key added" -ForegroundColor Green
} else {
    Write-Host "⚠️  Skipping private key (invalid format)" -ForegroundColor Yellow
}

# Update Chain ID
if ($content -match "CHAIN_ID=") {
    $content = $content -replace "CHAIN_ID=.*", "CHAIN_ID=80001"
} else {
    $content += "`nCHAIN_ID=80001`n"
}

Set-Content -Path $envFile -Value $content -NoNewline

Write-Host ""
Write-Host "✅ .env.local updated!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Make sure you have testnet MATIC in your wallet"
Write-Host "2. Run: npm run hardhat:deploy:mumbai"
Write-Host "3. The factory address will be automatically added to .env.local"
Write-Host ""

