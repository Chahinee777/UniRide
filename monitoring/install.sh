#!/usr/bin/env bash
# Adds UniRide to the "prometheus" and "grafana" containers of the VM.
# Run it in the VM, with Minikube (profile uniride) started: bash monitoring/install.sh
set -euo pipefail
cd "$(dirname "$0")"

# Prometheus must join Minikube's network to reach the backend
docker network connect uniride prometheus 2>/dev/null || true

docker cp prometheus.yml prometheus:/etc/prometheus/prometheus.yml
docker cp dashboards/. grafana:/etc/grafana/provisioning/dashboards/
docker restart prometheus grafana

echo "Prometheus: http://192.168.34.10:9090/targets"
echo "Grafana:    http://192.168.34.10:3000 (folder UniRide)"
