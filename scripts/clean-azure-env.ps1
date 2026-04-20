# Automates the Kudu environment cleanup using Azure CLI and the Kudu REST API
param (
    [string]$AppName = "app-resumay-prod-resum-ai-task-scheduler"
)

Write-Host "Starting automated Kudu environment cleanup for $AppName..." -ForegroundColor Cyan

# 1. Get ARM access token
Write-Host "Fetching Azure CLI access token..."
$token = (az account get-access-token --query accessToken -o tsv)
if (-not $token) {
    Write-Host "Failed to get Azure CLI token. Please run 'az login' first." -ForegroundColor Red
    exit 1
}

# 2. Define the cleanup command
$kuduUrl = "https://$AppName.scm.azurewebsites.net/api/command"
$command = "rm -rf /home/data/SitePackages && rm -rf /tmp/zipdeploy* /tmp/oryx* /tmp/*extracted* && rm -f /home/site/restartTrigger.txt && touch /home/site/restartTrigger.txt"

$body = @{
    command = $command
    dir = "/home"
} | ConvertTo-Json

# 3. Execute the command via Kudu REST API
Write-Host "Executing cleanup command on Kudu..."
try {
    $response = Invoke-RestMethod -Uri $kuduUrl -Headers @{Authorization=("Bearer $token")} -Method Post -Body $body -ContentType "application/json"
    Write-Host "Cleanup successful!" -ForegroundColor Green
    Write-Host "Output: $($response.Output)"
    if ($response.Error) {
        Write-Host "Error stream: $($response.Error)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "Failed to execute cleanup command. Error: $_" -ForegroundColor Red
    Write-Host "Note: You may need to run this manually in the Kudu Bash Console at https://$AppName.scm.azurewebsites.net/DebugConsole" -ForegroundColor Yellow
}
