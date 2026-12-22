# Starts the VM and every tool, then opens the tunnel to the app. Keep the window open during the demo.
#   powershell -ExecutionPolicy Bypass -File devops\start.ps1 -Key <path of the Vagrant private_key>
param(
    [string]$Key = $env:UNIRIDE_SSH_KEY,
    [string]$VmName = 'uniride-devops',
    [string]$VmAddress = '192.168.34.10',
    [string]$Script = "$PSScriptRoot\start.sh",
    [string]$App = 'http://localhost:3000',
    [string[]]$Tunnels = @('3000:192.168.58.2:30300', '8180:192.168.58.2:30180')
)
$port = [int]($Tunnels[0] -split ':')[0]
$ssh = @('-i', "`"$Key`"", '-o', 'IdentitiesOnly=yes', '-o', 'StrictHostKeyChecking=accept-new', '-o', 'ServerAliveInterval=15', '-o', 'ConnectTimeout=5')

function Test-Port([string]$Address, [int]$Port) {
    $client = New-Object Net.Sockets.TcpClient
    try { return $client.ConnectAsync($Address, $Port).Wait(2000) } catch { return $false } finally { $client.Close() }
}

if (-not (Test-Port $VmAddress 22)) {
    # The VM takes 6 GB at once: Windows refuses to start it with less
    while ($true) {
        $free = (Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB
        if ($free -ge 6.3) { break }
        Write-Host ("Not enough free memory: {0:N1} GB, the VM needs 6.3 GB. Close your browsers and Docker Desktop. Checking again in 5 seconds..." -f $free)
        Start-Sleep 5
    }
    Write-Host "Starting the VM (Windows asks for administrator rights)..."
    $log = "$env:TEMP\uniride-start-vm.log"
    Remove-Item $log -ErrorAction SilentlyContinue
    $command = "try { Start-VM -Name '$VmName' -ErrorAction Stop; 'OK' | Out-File '$log' } catch { $" + "_ | Out-File '$log' }"
    try {
        Start-Process powershell -Verb RunAs -Wait -ArgumentList "-NoProfile -Command $command" -ErrorAction Stop
    } catch {
        Write-Host "The administrator prompt was refused or closed. Run this again and click Yes."
        exit 1
    }
    $answer = if (Test-Path $log) { (Get-Content $log -Raw).Trim() } else { "no answer" }
    if ($answer -ne "OK") { Write-Host "Windows could not start the VM: $answer"; exit 1 }
    for ($i = 0; $i -lt 60 -and -not (Test-Port $VmAddress 22); $i++) { Start-Sleep 3 }
    if (-not (Test-Port $VmAddress 22)) { Write-Host "The VM does not answer. Check it in Hyper-V Manager."; exit 1 }
}

# The script is sent as base64, so Windows line endings cannot break it
$text = (Get-Content -Raw $Script) -replace "`r", ''
$b64 = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($text))
& ssh -n @ssh "vagrant@$VmAddress" "echo $b64 | base64 -d | bash"
if ($LASTEXITCODE -ne 0) { Write-Host "Something did not start: read the messages above, then run this again."; exit 1 }

Write-Host ""
Write-Host "App        $App"
Write-Host "Jenkins    http://${VmAddress}:8080"
Write-Host "SonarQube  http://${VmAddress}:9000"
Write-Host "Prometheus http://${VmAddress}:9090/targets"
Write-Host "Grafana    http://${VmAddress}:3000"
Write-Host ""

if (Test-Port 'localhost' $port) {
    Write-Host "Port $port is already in use on this PC: a tunnel to the app is probably open already."
    exit 0
}
Write-Host "Tunnel to the app is open. Keep this window open (Ctrl+C closes it)."
$forwards = $Tunnels | ForEach-Object { '-L'; $_ }
while ($true) {
    & ssh -N @ssh -o ExitOnForwardFailure=yes @forwards "vagrant@$VmAddress"
    Write-Host "Tunnel lost, trying again..."
    Start-Sleep 5
}
