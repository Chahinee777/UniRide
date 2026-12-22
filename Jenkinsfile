// CI/CD of the UniRide monolith and its React frontend:
// Git -> tests and build -> SonarQube -> Docker Hub -> Kubernetes
pipeline {
    agent any

    parameters {
        booleanParam(name: 'RUN_SONAR', defaultValue: false, description: 'SonarQube analysis (needs the sonarqube container; untick DEPLOY and stop Minikube first, for memory)')
        booleanParam(name: 'DEPLOY', defaultValue: true, description: 'Build and push the Docker images, then deploy to Kubernetes (needs Minikube)')
    }

    options {
        disableConcurrentBuilds()
        timeout(time: 60, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '15'))
    }

    environment {
        // The build number is the image tag, so every deployment shows which build it comes from
        BACKEND_IMAGE = "chahine777/uniride-backend:${BUILD_NUMBER}"
        FRONTEND_IMAGE = "chahine777/uniride-frontend:${BUILD_NUMBER}"
    }

    stages {
        stage('Git') {
            steps {
                checkout scm
                sh 'git log -1 --oneline'
            }
        }

        stage('Backend: tests and build') {
            steps {
                dir('monolith') {
                    retry(2) {
                        sh 'mvn -B clean verify'
                    }
                }
            }
            post {
                always {
                    junit 'monolith/target/surefire-reports/*.xml'
                }
            }
        }

        stage('Frontend: lint and tests') {
            steps {
                dir('frontend') {
                    // Node runs in a container: nothing to install on the VM
                    retry(2) {
                        sh '''
                            docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/app -w /app node:22-slim \
                                sh -c "npm ci --no-audit --no-fund && npm run lint && npm run test:coverage"
                        '''
                    }
                }
            }
        }

        stage('SonarQube') {
            when { expression { params.RUN_SONAR } }
            steps {
                withSonarQubeEnv('SonarQube') {
                    dir('monolith') {
                        sh '''
                            mvn -B org.sonarsource.scanner.maven:sonar-maven-plugin:5.9.0.7382:sonar \
                                -Dsonar.projectKey=uniride-backend -Dsonar.projectName=uniride-backend \
                                -Dsonar.host.url=$SONAR_HOST_URL -Dsonar.token=$SONAR_AUTH_TOKEN
                        '''
                    }
                    dir('frontend') {
                        sh '''
                            docker run --rm -u "$(id -u):$(id -g)" -e SONAR_USER_HOME=/tmp/sonar-home -e SONAR_HOST_URL -e SONAR_TOKEN="$SONAR_AUTH_TOKEN" \
                                -v "$PWD":/usr/src sonarsource/sonar-scanner-cli \
                                -Dsonar.working.directory=/tmp/sonar-work \
                                -Dsonar.projectKey=uniride-frontend -Dsonar.projectName=uniride-frontend \
                                -Dsonar.sources=src -Dsonar.exclusions='src/components/liquid-glass/**,**/*.test.ts' \
                                -Dsonar.tests=src -Dsonar.test.inclusions='**/*.test.ts' \
                                -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info
                        '''
                    }
                }
            }
        }

        stage('Quality gate') {
            when { expression { params.RUN_SONAR } }
            steps {
                withSonarQubeEnv('SonarQube') {
                    script {
                        sleep 20   // SonarQube computes the result after the upload
                        for (project in ['uniride-backend', 'uniride-frontend']) {
                            def answer = sh(returnStdout: true, script: 'curl -s -u "$SONAR_AUTH_TOKEN:" "$SONAR_HOST_URL/api/qualitygates/project_status?projectKey=' + project + '"').trim()
                            echo "${project}: ${answer}"
                            if (!answer.contains('"projectStatus":{"status":"OK"')) {
                                unstable("Quality gate not passed: ${project}")
                            }
                            // Keep the figures and the open issues with the build
                            sh "curl -s -u \"\$SONAR_AUTH_TOKEN:\" \"\$SONAR_HOST_URL/api/measures/component?component=${project}&metricKeys=bugs,vulnerabilities,security_hotspots,code_smells,coverage,duplicated_lines_density,ncloc\" | tee sonar-${project}-measures.json"
                            sh "curl -s -u \"\$SONAR_AUTH_TOKEN:\" \"\$SONAR_HOST_URL/api/issues/search?componentKeys=${project}&resolved=false&ps=500\" -o sonar-${project}-issues.json"
                        }
                        archiveArtifacts artifacts: 'sonar-*.json'
                    }
                }
            }
        }

        stage('Docker build and push') {
            when { expression { params.DEPLOY } }
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-credentials',
                                                  usernameVariable: 'DOCKER_USER',
                                                  passwordVariable: 'DOCKER_PASS')]) {
                    sh 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
                }
                retry(3) {
                    sh 'docker build -t "$BACKEND_IMAGE" monolith'
                }
                retry(3) {
                    sh 'docker build --build-arg VITE_APP_VERSION="build $BUILD_NUMBER" -t "$FRONTEND_IMAGE" frontend'
                }
                retry(3) {
                    sh 'docker push "$BACKEND_IMAGE" && docker push "$FRONTEND_IMAGE"'
                }
            }
            post {
                always {
                    sh 'docker logout || true'
                }
            }
        }

        stage('Deploy to Kubernetes') {
            when { expression { params.DEPLOY } }
            steps {
                withCredentials([file(credentialsId: 'kubeconfig-uniride', variable: 'KUBECONFIG')]) {
                    sh 'bash k8s/deploy.sh "$BUILD_NUMBER"'
                }
            }
        }
    }

    post {
        success {
            echo 'Pipeline OK'
        }
        failure {
            echo 'Pipeline KO: open the red stage to see the error'
        }
    }
}
