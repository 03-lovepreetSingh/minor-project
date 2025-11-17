# Quick check for PINATA_JWT
Write-Host "Checking PINATA_JWT configuration..."
if (Test-Path .env.local) {
    $content = Get-Content .env.local -Raw;
    if ($content -match 'PINATA_JWT=(.+?)(?:\r?\n|$)') {
        $jwt = $matches[1].Trim();
        if ($jwt -eq 'your_pinata_jwt_token_here' -or $jwt -eq '') {
            Write-Host 'âŒ PINATA_JWT is not set - add your token to .env.local';
        } else {
            Write-Host 'âœ… PINATA_JWT is set';
            Write-Host 'âš ï¸  Make sure to restart Next.js dev server after adding/updating the token!';
        }
    } else {
        Write-Host 'âŒ PINATA_JWT not found in .env.local';
    }
} else {
    Write-Host 'âŒ .env.local file not found';
}
