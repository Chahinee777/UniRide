# Demo script (about 10 minutes)

## Before the demo

1. Close Docker Desktop, and keep one browser open.
2. Start everything with `devops\start.ps1`. Every check must show 200. Keep the window open.
3. Sign in to Jenkins, SonarQube and Grafana, and open the app at http://localhost:3000, each in its own tab.
4. Run one build with `RUN_SONAR` and `DEPLOY` ticked, so that the last build is green.

## 1. The app (1 min)

- Open http://localhost:3000. Show **Version build N** at the bottom of the sign-in page.
- Sign in with a demo account and open **Rides**.
- Say: "React in the browser, Spring Boot behind it, MySQL for the data and Keycloak for the sign-in. All four run in Kubernetes."

## 2. A change goes all the way to the app (4 min)

1. Change a visible text, for example `Welcome back` in `frontend/src/pages/LoginPage.tsx`.
2. Push it:
   ```powershell
   git commit -am "Demo: new welcome text"
   git push origin devops
   ```
3. In Jenkins, open `UniRide-Pipeline`, click **Build with Parameters**, tick both boxes and start.
4. While it runs, go through the stages with the [Jenkinsfile](../Jenkinsfile) open. Go on with part 3 during the wait.

## 3. While the build runs (3 min)

- **SonarQube**: the projects `uniride-backend` and `uniride-frontend`. Show the quality gate and the backend coverage (98%).
- **Docker Hub**: https://hub.docker.com/r/chahine777/uniride-backend/tags. One tag for each deployed build.
- **Kubernetes**, in the VM:
  ```bash
  kubectl --context uniride get pods,svc -n uniride
  ```

## 4. The result (1 min)

- Reload http://localhost:3000 and sign out: the new text and the new build number are there.
- In the VM, show that the pods run the new tag:
  ```bash
  kubectl --context uniride get deploy -n uniride -o wide
  ```

## 5. Monitoring (1 min)

- **Prometheus**, http://192.168.34.10:9090/targets: `uniride-backend` and `jenkins` are UP.
- **Grafana**, folder UniRide: click around in the app and watch the requests move. Below, the last build and the duration of each stage.

## Questions the teacher may ask

| Question | Answer |
|----------|--------|
| Why is the image tag the build number and not `latest`? | You can see which build is running, and go back to an older one. |
| What happens if a test fails? | The pipeline stops there. No image is pushed and the running version stays. |
| Is data lost when a pod restarts? | No, MySQL writes to a persistent volume. |
| Why start the build by hand? | The VM is on a private network, so GitHub cannot call Jenkins. |
| Where are the passwords? | The Docker Hub login, the SonarQube token and the cluster access are Jenkins credentials. The repository only has demo passwords for the local cluster. |
| Why is frontend coverage low? | The tests cover the helper code, not the pages. |
| Why `localhost` for the app? | Browsers only allow this Keycloak sign-in on `localhost` or HTTPS, so an SSH tunnel is used. |

## If something goes wrong

- **The app does not open:** check that the `start.ps1` window is still open, or run it again. It is safe to repeat.
- **A build is red:** open the red stage in Jenkins. If a download failed, start the build again.
- **SonarQube is slow to open:** it needs about a minute after a start.
- **A build is slow:** memory is tight while a build with both boxes runs. Start one build at a time, and nothing else heavy in the VM.
