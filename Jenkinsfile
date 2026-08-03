pipeline {
  agent any

  // Requires: Manage Jenkins -> Tools -> NodeJS installations -> name it "Node20"
  tools {
    nodejs 'Node20'
  }

  environment {
    IMAGE_NAME        = 'charles1984/resume-app'
    IMAGE_TAG          = "${env.BUILD_NUMBER}"
    DOCKERHUB_CREDS    = credentials('dockerhub-creds')   // Jenkins Credentials ID, username+password (PAT)
    TEST_DB_CONTAINER  = 'resume-mysql-test'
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

    stage('Install dependencies') {
      steps {
        sh 'node -v && npm -v'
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

    stage('Lint') {
      // This is your "compile error" gate for a Node.js app -- catches
      // syntax/style issues before anything else runs.
      steps {
        sh 'npm run lint'
      }
    }

    stage('Unit tests') {
      steps {
        sh 'npm run test:unit'
      }
      post {
        always {
          junit testResults: 'reports/junit/unit.xml', allowEmptyResults: true
        }
      }
    }

    stage('Start test database') {
      steps {
        sh """
          docker rm -f ${TEST_DB_CONTAINER} || true
          docker run -d --name ${TEST_DB_CONTAINER} \
            -e MYSQL_ROOT_PASSWORD=root1234 \
            -e MYSQL_DATABASE=resumedb \
            -e MYSQL_USER=resumeuser \
            -e MYSQL_PASSWORD=resume1234 \
            -p 3307:3306 \
            -v \$(pwd)/init.sql:/docker-entrypoint-initdb.d/init.sql \
            mysql:8.0
        """
        // Wait for MySQL to accept connections before running tests
        sh '''
          for i in $(seq 1 30); do
            docker exec ''' + TEST_DB_CONTAINER + ''' mysqladmin ping -h localhost -uroot -proot1234 2>/dev/null && break
            sleep 2
          done
        '''
      }
    }

    stage('Integration tests') {
      environment {
        DB_HOST     = '127.0.0.1'
        DB_PORT     = '3307'
        DB_USER     = 'resumeuser'
        DB_PASSWORD = 'resume1234'
        DB_NAME     = 'resumedb'
      }
      steps {
        sh 'npm run test:integration'
      }
      post {
        always {
          junit testResults: 'reports/junit/integration.xml', allowEmptyResults: true
          sh "docker rm -f ${TEST_DB_CONTAINER} || true"
        }
      }
    }

    stage('E2E tests (Selenium)') {
      steps {
        sh '''
          docker rm -f resume-selenium || true
          docker run -d --name resume-selenium -p 4444:4444 --shm-size=2g selenium/standalone-chrome:latest
          sleep 5
          docker run -d --name resume-app-e2e --network host -e PORT=3000 -p 3000:3000 ${IMAGE_NAME}:${IMAGE_TAG} || true
        '''
        sh 'npm run test:e2e'
      }
      post {
        always {
          sh 'docker rm -f resume-selenium resume-app-e2e || true'
        }
      }
    }

    stage('Build image') {
      steps {
        sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} -t ${IMAGE_NAME}:latest ."
      }
    }

    stage('Scan image (Trivy)') {
      steps {
        sh "trivy image --exit-code 1 --severity HIGH,CRITICAL --no-progress ${IMAGE_NAME}:${IMAGE_TAG}"
      }
    }

    stage('Push to Docker Hub') {
      steps {
        sh '''
          echo "$DOCKERHUB_CREDS_PSW" | docker login -u "$DOCKERHUB_CREDS_USR" --password-stdin
          docker push ${IMAGE_NAME}:${IMAGE_TAG}
          docker push ${IMAGE_NAME}:latest
        '''
      }
    }

    stage('Deploy via ArgoCD') {
      steps {
        // Requires: argocd CLI installed on the Jenkins host, and an
        // 'argocd-creds' credential (username/password) configured.
        withCredentials([usernamePassword(credentialsId: 'argocd-creds', usernameVariable: 'ARGOCD_USER', passwordVariable: 'ARGOCD_PASS')]) {
          sh '''
            argocd login localhost:8080 --username "$ARGOCD_USER" --password "$ARGOCD_PASS" --insecure
            argocd app set resume-app --kustomize-image ${IMAGE_NAME}:${IMAGE_TAG}
            argocd app sync resume-app
            argocd app wait resume-app --health --timeout 180
          '''
        }
      }
    }
  }

  post {
    success {
      echo "Pipeline succeeded: ${IMAGE_NAME}:${IMAGE_TAG} deployed."
    }
    failure {
      echo "Pipeline failed at stage: ${env.STAGE_NAME}. Check console output above."
    }
    always {
      sh 'docker rmi ${IMAGE_NAME}:${IMAGE_TAG} || true'
    }
  }
}
