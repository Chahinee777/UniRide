#!/bin/bash
# Starts everything in the VM: Minikube (the app), SonarQube, Prometheus and Grafana.
# Jenkins starts with the VM. Safe to run again if everything is already running.
set -euo pipefail

sudo chmod 666 /var/run/docker.sock   # lets Jenkins and this user call Docker

# Only one cluster at a time fits in the memory of the VM
if [ "$(docker inspect -f '{{.State.Running}}' minikube 2>/dev/null)" = true ]; then
    echo "== Stopping the other cluster (autoloc)"
    minikube stop -p minikube | tail -1
fi

echo "== Minikube (1 to 3 minutes)"
minikube start -p uniride 2>&1 | tail -1

echo "== SonarQube, Prometheus, Grafana"
SONAR=$(docker ps -aq --filter ancestor=sonarqube | head -1)
docker start $SONAR prometheus grafana >/dev/null

# Kubernetes can still show the state from before a restart, so ask each tool directly
FAILED=0
check() {
    local code
    for _ in $(seq 1 100); do
        code=$(curl -s -L -o /dev/null -m 5 -w "%{http_code}" "$2" || true)
        [ "$code" = 200 ] && break
        sleep 3
    done
    printf "%-12s %s\n" "$1" "$code"
    [ "$code" = 200 ] || FAILED=1
}
echo "== Waiting until each tool answers (200 = OK)"
check Keycloak http://192.168.58.2:30180/realms/UniRide
check Backend http://192.168.58.2:30080/actuator/health
check App http://192.168.58.2:30300
check Jenkins http://localhost:8080/login
# SonarQube answers 200 while it is still starting: wait for "UP"
for _ in $(seq 1 100); do
    curl -s -m 5 http://localhost:9000/api/system/status | grep -q '"UP"' && break
    sleep 3
done
check SonarQube http://localhost:9000
check Prometheus http://localhost:9090/-/ready
check Grafana http://localhost:3000/login
exit $FAILED
