import { documentType } from '@/settings'
import SparkMD5 from 'spark-md5'

export default {
  data() {
    return {
      cancelUploadFlag: false,
      percentage: 0,
      showProgress: false,
      dialogVisible: false,
      previewFileData: {
        api: '',
        config: {}
      },
      documentType
    }
  },
  methods: {
    isPreviewAble(item) {
      // 通知公告不支持预览
      if (this.isNotice) {
        return false
      }
      const fileType = item.fileType
      return (
        fileType.indexOf('pdf') > -1 ||
        fileType.indexOf('xls') > -1 ||
        fileType.indexOf('xlsx') > -1 ||
        fileType.indexOf('doc') > -1 ||
        fileType.indexOf('docx') > -1 ||
        fileType.indexOf('ppt') > -1 ||
        fileType.indexOf('pptx') > -1 ||
        fileType.indexOf('png') > -1 ||
        fileType.indexOf('jpg') > -1 ||
        fileType.indexOf('bmp') > -1 ||
        fileType.indexOf('gif') > -1 ||
        fileType.indexOf('zip') > -1 ||
        fileType.indexOf('rar') > -1 ||
        fileType.indexOf('html') > -1
      )
    },
    previewFile(item) {
      const params = {
        fileUrl: item.fileUri,
        mode: 'view',
        type: 'desktop'
      }
      if (documentType === 'wps') {
        this.$commonGet('common', 'getPreviewLink', { filePath: item.filePath }).then(res => {
          if (res && res.code === 200) {
            this.dialogVisible = true
            this.previewFileData = {
              url: res.result.clean
            }
          }
        })
      } else {
        this.$commonGet('common', 'previewOaFile', params).then(res => {
          if (res.code === 200) {
            this.dialogVisible = true
            this.previewFileData.api = res.result.api
            this.previewFileData.config = res.result.config
          }
        })
      }
    },
    async computeMD5(file) {
      this.showProgress = true
      const fileReader = new FileReader()
      const time = new Date().getTime()
      const blobSlice = File.prototype.slice || File.prototype.mozSlice || File.prototype.webkitSlice
      let currentChunk = 0
      const chunkSize = 8 * 1024 * 1024
      const chunks = Math.ceil(file.size / chunkSize)
      const spark = new SparkMD5.ArrayBuffer()
      // file.pause()
      loadNext()

      return new Promise((resolve, reject) => {
        fileReader.onload = e => {
          spark.append(e.target.result)
          if (currentChunk < chunks) {
            currentChunk++
            loadNext()
          } else {
            const md5 = spark.end()
            resolve({ md5, file })
            console.log(
              `MD5计算完毕：${file.name} \nMD5：${md5} \n分片：${chunks} 大小:${file.size} 用时：${new Date().getTime() - time} ms`
            )
          }
        }

        fileReader.onerror = function () {
          this.error(`文件${file.name}读取出错，请检查该文件`)
          file.cancel()
          reject()
        }
      })

      function loadNext() {
        const start = currentChunk * chunkSize
        const end = start + chunkSize >= file.size ? file.size : start + chunkSize
        fileReader.readAsArrayBuffer(blobSlice.call(file, start, end))
      }
    },
    async uploadFileChunk(param, md5, flag) {
      this.cancelUploadFlag = false // 每次上传前重置
      const file = param.file
      const chunkSize = 8 * 1024 * 1024
      const totalChunks = Math.ceil(file.size / chunkSize)
      const fileName = file.name
      for (let i = 0; i < totalChunks; i++) {
        if (!this.cancelUploadFlag) {
          await this.test(i, chunkSize, file, totalChunks, fileName, md5, flag)
          this.percentage = Math.round((i / totalChunks) * 100)
        } else {
          throw new Error('中止传输')
        }
      }
    },
    handleCancelUpload() {
      this.$confirm('确定要取消当前上传吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.showProgress = false
          this.cancelUploadFlag = true
          this.percentage = 0
        })
        .catch(() => {
          // 用户点了取消，不做处理
        })
    },
    async test(i, chunkSize, file, totalChunks, fileName, md5, flag) {
      const start = i * chunkSize
      const end = Math.min(start + chunkSize, file.size)
      const chunk = file.slice(start, end)

      const fileExtension = fileName.slice(fileName.lastIndexOf('.'))
      const formData = new FormData()

      formData.append('chunkNumber', i + 1)
      formData.append('identifier', md5) // 添加 MD5 值
      formData.append('file', chunk, fileName)
      formData.append('totalSize', file.size)
      formData.append('chunkSize', chunkSize)
      formData.append('currentChunkSize', chunk.size)
      formData.append('totalChunks', totalChunks)
      formData.append('fileType', fileExtension)
      formData.append('fileName', fileName)
      formData.append('relativePath', fileName)
      try {
        const res = await this.$commonPost('workflow', 'chunkUpload', formData, {
          // headers: { 'Content-Type': 'multipart/form-data' },
          hideLoading: true
        })
        if (res.code === 200) {
          console.log(i, totalChunks)
          if (i === totalChunks - 1) {
            debugger
            this.percentage = 100
            // 展示一秒进度条后隐藏
            setTimeout(() => {
              this.showProgress = false
              this.percentage = 0
            }, 500)
            res.result.name = fileName
            this.fileList.push(res.result)
          }
        }
      } catch (error) {
        this.showProgress = false
        this.percentage = 0
        file.name = file.fileName
        file.failFlag = true
        if (
          this.fileList.filter(item => {
            item.md5 === file.md5
          }).length === 0
        ) {
          this.fileList.push({ ...file })
        }
        return false // 失败时返回 false
      }
    }
  }
}
