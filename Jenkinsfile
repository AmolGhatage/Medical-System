```groovy
pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/AmolGhatage/Medical-System.git'
            }
        }

        stage('Backend Build') {
            steps {
                dir('MedicalSystem-Backend/MedicalSystem') {
                    bat 'dotnet restore'
                    bat 'dotnet build --configuration Release'
                }
            }
        }

        stage('Frontend Build') {
            steps {
                dir('MedicalSystemUI-Frontend/MedicalSystemUI') {
                    bat 'npm install'
                    bat 'npm run build'
                }
            }
        }
    }

    post {
        success {
            echo 'Medical System CI Pipeline Completed Successfully!'
        }

        failure {
            echo 'Medical System CI Pipeline Failed!'
        }
    }
}
```