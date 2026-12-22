# UniRide - DevOps chain

The course labs applied to a full stack project: the Spring Boot backend in [monolith/](../monolith),
the React app in [frontend/](../frontend), MySQL and Keycloak.

```
GitHub (branch devops)
   |  Build with Parameters
   v
Jenkins:  tests and build  ->  SonarQube + quality gate  ->  Docker Hub  ->  Kubernetes (Minikube)
                                                                                  |
Grafana  <-  Prometheus  <-  metrics of Jenkins and of the running backend  <-----+
```

Everything runs in one Ubuntu VM (6 GB of memory, 4 CPUs).

| Tool | What it does here | Files | Address |
|------|-------------------|-------|---------|
| JUnit, JaCoCo, Vitest | 31 backend tests, 16 frontend tests, coverage | `monolith/src/test`, `frontend/src/lib/*.test.ts` | |
| Jenkins | Runs the pipeline `UniRide-Pipeline` | [Jenkinsfile](../Jenkinsfile) | http://192.168.34.10:8080 |
| SonarQube | Checks both projects (`uniride-backend`, `uniride-frontend`) | [Jenkinsfile](../Jenkinsfile) | http://192.168.34.10:9000 |
| Docker Hub | Stores the images, tagged with the build number | `monolith/Dockerfile`, `frontend/Dockerfile` | [chahine777](https://hub.docker.com/u/chahine777) |
| Kubernetes | Runs the app in the `uniride` namespace | [k8s/](../k8s) | |
| Prometheus | Collects metrics every 15 seconds | [monitoring/](../monitoring) | http://192.168.34.10:9090 |
| Grafana | Shows the UniRide dashboard | [monitoring/dashboards](../monitoring/dashboards) | http://192.168.34.10:3000 |
| The app | | | http://localhost:3000 |

The app is opened through an SSH tunnel on `localhost`, because browsers only allow this Keycloak
sign-in on `localhost` or HTTPS.

## Start and stop

From Windows, in the repository:

```powershell
powershell -ExecutionPolicy Bypass -File devops\start.ps1 -Key <path of the Vagrant private_key>
powershell -ExecutionPolicy Bypass -File devops\stop.ps1 -Key <path of the Vagrant private_key>
```

`start.ps1` starts the VM and all the tools, checks that each one answers, and opens the tunnel to the app.
Keep its window open while you use the app.

## The pipeline

| Stage | What happens | If it fails |
|-------|--------------|-------------|
| Git | Gets the `devops` branch | |
| Backend: tests and build | `mvn clean verify`, test report in Jenkins | The build stops, nothing is deployed |
| Frontend: lint and tests | Runs in a Node container | The build stops, nothing is deployed |
| SonarQube (`RUN_SONAR`) | Analyses both projects | The build stops, nothing is deployed |
| Quality gate (`RUN_SONAR`) | Reads the result from SonarQube | The build is marked unstable (yellow) and continues |
| Docker build and push (`DEPLOY`) | Builds both images, tag = build number | The build stops, the running version stays |
| Deploy to Kubernetes (`DEPLOY`) | `k8s/deploy.sh <build number>`, waits until the pods are ready | The build is red |

Jenkins credentials used: `sonarqube`, `dockerhub-credentials`, `kubeconfig-uniride`. No real password or token is in the
repository. The passwords in `k8s/01-config.yaml` are demo values for this local cluster.

## Kubernetes

- `mysql`: its data is on a persistent volume, so it survives a restart of the pod or of the VM.
- `keycloak`: imports the realm from `keycloak/realm-export.json`.
- `backend`: waits for MySQL before it starts. Its Service is named `api-gateway`, the name the frontend's nginx already uses.
- `frontend`: nginx serves the React app and forwards `/api` to the backend.

```bash
kubectl --context uniride get pods -n uniride
kubectl --context uniride logs deployment/backend -n uniride
kubectl --context uniride rollout undo deployment/backend -n uniride   # back to the previous version
```

## Monitoring

`bash monitoring/install.sh` (in the VM) copies the settings and the dashboard into the `prometheus` and `grafana` containers.
Run it again after a change, or if one of the containers was created again.

## Known limits

- The builds are started by hand: GitHub cannot reach a VM on a private network, so there is no webhook.
- The frontend tests cover the helper code, not the pages (coverage is about 9%).
- SonarQube still lists 15 findings on the backend: entities used directly as request bodies (only admins can write),
  and CSRF protection off (normal for an API that uses bearer tokens).

The demo is described step by step in [DEMO.md](DEMO.md).
