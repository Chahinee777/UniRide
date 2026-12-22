#!/bin/bash
# Deploys UniRide to the current Kubernetes cluster.
#   k8s/deploy.sh          images tagged 1.0
#   k8s/deploy.sh 12       images tagged 12 (Jenkins passes its build number)
set -euo pipefail
cd "$(dirname "$0")"
TAG="${1:-1.0}"

kubectl apply -f 00-namespace.yaml
kubectl create secret generic keycloak-realm -n uniride \
    --from-file=realm-export.json=../keycloak/realm-export.json \
    --dry-run=client -o yaml | kubectl apply -f -
cat ./*.yaml | sed -E "s#(chahine777/uniride-(backend|frontend)):1\.0#\1:${TAG}#" | kubectl apply -f -

for app in mysql keycloak backend frontend; do
    kubectl rollout status "deployment/$app" -n uniride --timeout=600s
done
kubectl get pods -n uniride -o wide
