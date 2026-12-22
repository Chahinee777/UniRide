#!/bin/bash
# Starts everything in the VM: Minikube (the app), SonarQube, Prometheus and Grafana.
# Jenkins starts with the VM. Safe to run again if everything is already running.
set -euo pipefail

sudo chmod 666 /var/run/docker.sock   # lets Jenkins and this user call Docker

echo "== Minikube (1 to 3 minutes)"
minikube start -p uniride 2>&1 | tail -1

echo "== SonarQube, Prometheus, Grafana"
SONAR=$(docker ps -aq --filter ancestor=sonarqube | head -1)
docker start $SONAR prometheus grafana >/dev/null

echo "== Waiting for the app"
for app in mysql keycloak backend frontend; do
    kubectl --context uniride rollout status "deployment/$app" -n uniride --timeout=600s
done

echo "== Waiting for SonarQube"
for _ in $(seq 1 60); do
    curl -s -m 3 http://localhost:9000/api/system/status | grep -q '"UP"' && break
    sleep 3
done

check() { printf '%-12s %s\n' "$1" "$(curl -s -o /dev/null -m 10 -w '%{http_code}' "$2" || true)"; }
echo "== Checks (200 = OK)"
check App http://192.168.58.2:30300
check Keycloak http://192.168.58.2:30180/realms/UniRide
check Backend http://192.168.58.2:30080/actuator/health
check Jenkins http://localhost:8080/login
check SonarQube http://localhost:9000
check Prometheus http://localhost:9090/-/ready
check Grafana http://localhost:3000/login
