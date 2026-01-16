$ErrorActionPreference = "Stop"
$curl = "C:\Windows\System32\curl.exe"

Write-Host "1. Logging in..."
$loginJson = '{"email": "aviral.20225017@mnnit.ac.in", "password": "admin123"}'
$tokenResponse = & $curl -s -X POST "http://localhost:8080/api/auth/login" -H "Content-Type: application/json" -d $loginJson
try {
    $tokenObj = $tokenResponse | ConvertFrom-Json
    $token = $tokenObj.token
    if (-not $token) { throw "No token in response: $tokenResponse" }
    Write-Host "✅ Login Successful."
} catch {
    Write-Error "Login failed. Response: $tokenResponse"
}

Write-Host "2. Creating CSV..."
$csvPath = "$PWD\holidays.csv"
"2026-01-19`n2026-01-20" | Set-Content -Path $csvPath
Write-Host "✅ Created holidays.csv"

Write-Host "3. Uploading Holidays..."
$uploadResponse = & $curl -s -X POST "http://localhost:8080/api/admin/holidays" -H "Authorization: Bearer $token" -F "file=@$csvPath"
if ($uploadResponse -match "successful") {
    Write-Host "✅ Upload Successful."
} else {
    Write-Error "Upload failed. Response: $uploadResponse"
}

Write-Host "4. Checking Availability..."
$availResponse = & $curl -s -X GET "http://localhost:8080/api/availability?startDate=2026-01-19"
try {
    $days = $availResponse | ConvertFrom-Json
    $monday = $days[0]
    
    Write-Host "Date: $($monday.date)"
    Write-Host "IsHoliday: $($monday.isHoliday)"
    
    if ($monday.isHoliday -eq $true) {
        Write-Host "✅ SUCCESS: Date is marked as holiday."
    } else {
        Write-Error "❌ FAILURE: Date is NOT marked as holiday."
    }
    
    # Check for occupied slots
    $occupied = $monday.slots | Where-Object { $_.status -eq "occupied" }
    if ($occupied) {
        Write-Error "❌ FAILURE: Found occupied slots."
    } else {
        Write-Host "✅ SUCCESS: No occupied slots."
    }
} catch {
    Write-Error "Check failed. Response: $availResponse Error: $_"
}
