pipeline {
  agent {
    kubernetes {
      inheritFrom 'nodejs base'
      containerTemplate {
        name 'nodejs'
        image 'node:14.19.0'
      }
    }
  }
  stages {
    stage('CheckOut SCM') {
      steps {
        git(url: 'http://10.99.186.14/xxxxx.git', credentialsId: 'gitlab-gaoca', branch: '${BRANCH}', changelog: true, poll: false)
      }
    }

    stage('Build dist') {
      agent none
      steps {
        container('nodejs') {
          sh '''npm install --registry=https://registry.npm.taobao.org
            npm run build:prod'''
        }
      }
    }

    stage('Build Docker and Push') {
      agent none
      steps {
        container('base') {
            withCredentials([usernamePassword(credentialsId : 'harbor-admin' ,passwordVariable : 'DOCKER_PASSWORD' ,usernameVariable : 'DOCKER_USERNAME' ,)]) {
                        sh '''#登录Harbor
            echo "$DOCKER_PASSWORD" | docker login harbor.jxcc.com -u "$DOCKER_USERNAME" --password-stdin'''
                        sh '''JENKINS_DIR=${WORKSPACE}
            echo "jenkins workspace: ${JENKINS_DIR}"

            DOCKER_DIR=${JOB_NAME}
            if [ ! -d ${DOCKER_DIR} ];then
                mkdir -p ${DOCKER_DIR}
            fi
            echo "docker workspace: ${DOCKER_DIR}"

            TARGET_FILE=${JENKINS_DIR}/dist
            if [ ! -d ${TARGET_FILE} ];then
                echo "target file not found ${TARGET_FILE}"
                exit 1
            fi

            cd ${DOCKER_DIR}
            rm -fr *

            currentPwd=`pwd`

            echo "Move Dockerfile and other source to current:${currentPwd}"
            if [ -d ${JENKINS_DIR} ];then
                mv ${JENKINS_DIR}/Dockerfile .
                mv ${JENKINS_DIR}/deploy/nginx/test/nginx.conf .
            fi
            echo "Move Static source to current:${currentPwd}"
            mv ${JENKINS_DIR}/dist .

            #镜像地址需要和deployment.yaml配置文件中保持一致，且每个系统必须保证唯一

            IMAGE=harbor.jxcc.com/common/jxcc-pc-template-test:SNAPSHOT-$BUILD_NUMBER

            echo "building image: ${IMAGE}"
            docker build -t ${IMAGE} .'''
                        sh '''#推送镜像
            docker push harbor.jxcc.com/common/jxcc-pc-template-test:SNAPSHOT-$BUILD_NUMBER'''
          }

        }

      }
    }

    stage('Deploy to Test') {
      agent none
      steps {
        kubernetesDeploy(enableConfigSubstitution: true, deleteResource: false, kubeconfigId: 'k8s', configs: 'deploy/k8s/test/*')
      }
    }

  }
}