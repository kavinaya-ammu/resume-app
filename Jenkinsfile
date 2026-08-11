pipeline {
    agent any

    tools {
        nodejs 'Node20'
    }

    environment {
        IMAGE_NAME = 'charles1984/resume-app'
        IMAGE_TAG = "${BUILD_NUMBER}"
        TEST_DB_CONTAINER = 'resume-mysql-test'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'node -v'
                sh 'npm -v'
                sh 'npm ci'
            }
        }

        stage('SonarQube Analysis') {
            steps {
                script {
                    def scannerHome = tool 'SonarScanner'

                    withSonarQubeEnv('SonarQube') {
                        sh """
                        ${scannerHome}/bin/sonar-scanner \
                        -Dsonar.projectKey=resume-app \
                        -Dsonar.projectName=resume-app \
                        -Dsonar.sources=.
                        """
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 10, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Lint') {
            steps {
                sh 'npm run lint'
            }
        }

        stage('Unit Tests') {
            steps {
                sh 'npm run test:unit'
            }

            post {
                always {
                    junit 'reports/junit/unit.xml'
                }
            }
        }

        stage('Start Test Database') {
            steps {
                sh """
                docker rm -f ${TEST_DB_CONTAINER} || true

                docker run -d \
                --name ${TEST_DB_CONTAINER} \
                -e MYSQL_ROOT_PASSWORD=root1234 \
                -e MYSQL_DATABASE=resumedb \
                -e MYSQL_USER=resumeuser \
                -e MYSQL_PASSWORD=resume1234 \
                -p 3307:3306 \
                -v \$(pwd)/init.sql:/docker-entrypoint-initdb.d/init.sql \
                mysql:8.0
                """

                sh """
                for i in {1..30}
                do
                    docker exec ${TEST_DB_CONTAINER} \
                    mysqladmin ping \
                    -h localhost \
                    -uroot \
                    -proot1234 && break

                    sleep 2
                done
                """
            }
        }

        stage('Integration Tests') {

            environment {
                DB_HOST='127.0.0.1'
                DB_PORT='3307'
                DB_USER='resumeuser'
                DB_PASSWORD='resume1234'
                DB_NAME='resumedb'
            }

            steps {
                sh 'npm run test:integration'
            }

            post {
                always {
                    junit 'reports/junit/integration.xml'
                    sh "docker rm -f ${TEST_DB_CONTAINER} || true"
                }
            }
        }

        stage('Build Docker Image') {
    steps {
        sh """
        docker build \
        --pull \
        --no-cache \
        -t ${IMAGE_NAME}:${IMAGE_TAG} \
        -t ${IMAGE_NAME}:latest .
        """
    }
}


stage('Docker Image Verification') {
    steps {
        sh """
        docker images | grep ${IMAGE_NAME}
        docker inspect ${IMAGE_NAME}:${IMAGE_TAG}
        """
    }
}


stage('Trivy Image Scan') {
    steps {
        sh """
        trivy image \
        --exit-code 1 \
        --severity HIGH,CRITICAL \
        --no-progress \
        ${IMAGE_NAME}:${IMAGE_TAG}
        """
    }
}

stage('Push Docker Image') {
    steps {

        withCredentials([
            usernamePassword(
                credentialsId: 'dockerhub-creds',
                usernameVariable: 'DOCKER_USER',
                passwordVariable: 'DOCKER_PASS'
            )
        ]) {

            sh '''
            echo $DOCKER_PASS | docker login \
            -u $DOCKER_USER \
            --password-stdin

            docker push ${IMAGE_NAME}:${IMAGE_TAG}
            docker push ${IMAGE_NAME}:latest

            docker logout
            '''
        }
    }
}



            stage('Deploy via ArgoCD') {

            steps {

                withCredentials([
                    usernamePassword(
                        credentialsId: 'argocd-creds',
                        usernameVariable: 'ARGOCD_USER',
                        passwordVariable: 'ARGOCD_PASS'
                    )
                ]) {

                    sh """
                    argocd login localhost:8080 \
                    --username \$ARGOCD_USER \
                    --password \$ARGOCD_PASS \
                    --insecure

                    argocd app set resume-app \
                    --kustomize-image ${IMAGE_NAME}:${IMAGE_TAG}

                    argocd app sync resume-app

                    argocd app wait resume-app \
                    --health \
                    --timeout 180
                    """
                }
            }
        }

		stage('Wait for Kubernetes Deployment') {
    steps {
        sh '''
        kubectl rollout status deployment/resume-app \
        -n resume-app \
        --timeout=180s
        '''
    }
}

		stage('Playwright E2E Test') {

    steps {

        script {
            def nodePort = sh(
                script: "kubectl get svc resume-app-service -n resume-app -o jsonpath='{.spec.ports[0].nodePort}'",
                returnStdout: true
            ).trim()

            env.BASE_URL = "http://192.168.49.2:${nodePort}"

            echo "Application URL: ${env.BASE_URL}"
        }

        sh '''
        export BASE_URL=$BASE_URL
        npx playwright test
        '''
    }

    post {
        always {
            archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
            archiveArtifacts artifacts: 'test-results/**', allowEmptyArchive: true
        }
    }
}
    }

    post {

        success {
            echo "Pipeline completed successfully."
        }

        failure {
            echo "Pipeline failed."
        }

        always {
            sh "docker rmi ${IMAGE_NAME}:${IMAGE_TAG} || true"
        }
    }
}