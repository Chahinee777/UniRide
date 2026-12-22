# Shuts the VM down cleanly. The app's data and the results of every tool are kept.
param(
    [string]$Key = $env:UNIRIDE_SSH_KEY,
    [string]$VmAddress = '192.168.34.10'
)
& ssh -n -i "`"$Key`"" -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new "vagrant@$VmAddress" "minikube stop -p uniride; minikube stop -p minikube; sudo poweroff"
Write-Host "The VM is shutting down."
