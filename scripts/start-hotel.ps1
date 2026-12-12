param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$hotelRoot = Split-Path -Parent $PSScriptRoot
$hotelNode = (Get-Command node -ErrorAction Stop).Source
$hotelUrl = 'http://127.0.0.1:5196/'
$hotelRunning = $false
try {
    $hotelRequest = [System.Net.HttpWebRequest]::Create($hotelUrl)
    $hotelRequest.Proxy = $null
    $hotelRequest.Timeout = 1500
    $hotelResponse = $hotelRequest.GetResponse()
    $hotelReader = New-Object System.IO.StreamReader($hotelResponse.GetResponseStream())
    $hotelRunning = $hotelReader.ReadToEnd() -match '<title>A Hotel for Strangers</title>'
    $hotelReader.Dispose()
    $hotelResponse.Dispose()
} catch { }
if (-not $hotelRunning) {
    Start-Process -FilePath $hotelNode -ArgumentList 'scripts/serve.mjs' -WorkingDirectory $hotelRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $hotelRoot 'hotel-server.log') -RedirectStandardError (Join-Path $hotelRoot 'hotel-server-error.log')
    Start-Sleep -Milliseconds 1000
}
if (-not $NoBrowser) { Start-Process $hotelUrl }
Write-Output $hotelUrl
