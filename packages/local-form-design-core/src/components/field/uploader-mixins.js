/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-23 13:05:59
 */
import commonFileApi from '../../apis/common-file'
import { trRequestPost, trRequestDelete, trRequestGet } from '@jxcc/tr-plugin-request'

export default {
  methods: {
    /**
     * @description PC端的文件上传前的校验
     * */
    beforeUpload(file) {
      const { maxFileSize, limit, accept } = this.schema.componentProps

      // 上传的文件的后缀名
      const curFileName = file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase()

      //默认增加排除 .exe可执行文件
      const exeFileName = '.exe'
      if (exeFileName.includes(curFileName)) {
        this.$message.warning('系统监测到当前文件为可执行文件!请不要上传可执行文件！')
        return false
      }
      // 文件类型校验 没有设置accept允许上传任意文件
      if (accept && !accept.includes(curFileName)) {
        this.$message.warning(`上传的文件类型不符合要求`)
        return false
      }
      // 文件大小校验
      const realMaxFileSize = maxFileSize * 1024 * 1024
      if (file.size > realMaxFileSize) {
        this.$message.warning(`上传文件大小不能超过${maxFileSize}MB!`)
        return false
      }
      return true
    },
    /**
     *
     * @description 将文件上传到服务器
     * @param param input读取的文件对象
     */
    async uploadFileToServer(param) {
      const fileObject = param.file
      const fileData = new FormData()
      fileData.append('file', fileObject)
      try {
        const resp = await trRequestPost(commonFileApi.postUploadFile, fileData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        if (resp.code === 200) {
          return {
            ...resp.result,
            name: resp.result.fileName,
            url: resp.result.filePath
          }
        }
      } catch (err) {
        console.log('uploadFile = ', err)
      }
    },
    /**
     * @description 删除服务器中的文件
     * @param filePath 文件路径 带http的
     * */
    async deleteFileFromServer(filePath) {
      const resp = await trRequestDelete(commonFileApi.deleteFile, {
        url: filePath
      })
      return resp.code === 200
    },
    /**
     * @description 从服务器中下载文件
     */
    downloadFileFromServer(fileUrl, fileName) {
      trRequestPost(
        commonFileApi.postDownloadFile,
        { file: fileUrl },
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, responseType: 'arraybuffer' }
      )
        .then(res => {
          if (res && res.data) {
            const blob = new Blob([res.data], { type: 'application/octet-stream' })
            const blobUrl = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.style.display = 'none'
            a.download = fileName
            a.href = blobUrl
            a.click()
          }
        })
        .catch(err => {
          console.log('handleDownLoad = ', err)
        })
    },
    _handleExceed() {
      this.$message.warning(`文件上传数量不能超过${this.schema.componentProps.limit}个!`)
    }
  }
}
