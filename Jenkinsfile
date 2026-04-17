pipeline {
    agent any
    environment {
        DOCKER_REGISTRY = 'registry.teracom.vn'
        DOCKER_IMAGE = 'registry.teracom.vn/company/company-api'
        DOCKER_TAG = "${GIT_COMMIT.substring(0, 7)}"
        EMAIL_GITLAB = 'hainguyen.121116@gmail.com'
        APPCONFIG_REPO = 'git.teracom.vn/cicd/template-cicd.git'
        APPCONFIG_BRANCH = 'main'
        TEMPLATE_FOLDER = 'template-cicd'
        VALUE_FILE = 'web-company/backend/company-api.yml'
    }
    
    stages {
        stage('Build and push to registry') {
            options {
                timeout(time: 20, unit: 'MINUTES')
            }

            steps {
                sh '''
                    docker build -t ${DOCKER_IMAGE}:${DOCKER_TAG} .
                    docker tag ${DOCKER_IMAGE}:${DOCKER_TAG} ${DOCKER_IMAGE}:latest
                    docker image ls | grep ${DOCKER_IMAGE}'''
                    withCredentials([usernamePassword(credentialsId: 'registry-docker', usernameVariable: 'DOCKER_USERNAME', passwordVariable: 'DOCKER_PASSWORD')]) {
                        sh 'echo $DOCKER_PASSWORD | docker login ${DOCKER_REGISTRY} --username $DOCKER_USERNAME --password-stdin'
                        sh "docker push ${DOCKER_IMAGE}:${DOCKER_TAG}"
                        sh "docker push ${DOCKER_IMAGE}:latest"
                    }
                sh "docker image rm ${DOCKER_IMAGE}:${DOCKER_TAG}"
                sh "docker image rm ${DOCKER_IMAGE}:latest"
            }
        }

        stage('Change Tag Images') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'jenkins_gitlab_cicd', passwordVariable: 'GIT_PASSWORD', usernameVariable: 'GIT_USERNAME')]) {
                    sh """
                        #!/bin/bash
                        [ -d ${TEMPLATE_FOLDER} ] && rm -r ${TEMPLATE_FOLDER}
                        git config --global user.email "${EMAIL_GITLAB}"
                        git config --global user.name "${GIT_USERNAME}"
                        git clone https://${GIT_USERNAME}:${GIT_PASSWORD}@${APPCONFIG_REPO} --branch ${APPCONFIG_BRANCH}
                        cd ${TEMPLATE_FOLDER}
                        sed -i 's|   image: .*|   image: "${DOCKER_IMAGE}:${DOCKER_TAG}"|' ${VALUE_FILE}
                        git add . ;
                        git commit -m "Update to version ${DOCKER_TAG}";
                        git push
                        cd ..
                        [ -d ${TEMPLATE_FOLDER} ] && rm -r ${TEMPLATE_FOLDER}
                    """
                }
            }
        }
    }
}
