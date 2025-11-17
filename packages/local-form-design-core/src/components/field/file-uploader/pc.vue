<template>
  <el-upload
    action
    v-bind="componentProps"
    :before-remove="beforeRemove"
    multiple
    :file-list="uploadFiles"
    :http-request="handleUploadFile"
    :before-upload="beforeUpload"
    :on-exceed="_handleExceed"
    :disabled="fieldDisabled"
  >
    <el-button :loading="loading" icon="el-icon-upload2" size="small" type="primary">点击上传</el-button>
    <div slot="file" slot-scope="{ file }">
      <div class="file__container">
        <span class="file--name" @click="handleReview(file)">{{ file.name }}</span>
        <span class="file--ops">
          <i class="el-icon-download" @click="handleDownLoad(file)"></i>
          <i v-if="!fieldDisabled" class="el-icon-delete" @click="handleRemove(file)"></i>
        </span>
      </div>
      <file-preview-dialog ref="filePreviewDialogRef"></file-preview-dialog>
    </div>
  </el-upload>
</template>
<script>
import commonFileApi from '../../../apis/common-file'
import FilePreviewDialog from './components/FilePreviewDialog.vue'
import { trRequestPost, trRequestDelete } from '@jxcc/tr-plugin-request'
import globalMixins from '../field-global-mixins'
// import modelMixins from '../model-mixins'
import uploaderMixins from '../uploader-mixins'
export default {
  name: 'Pc',
  components: { FilePreviewDialog },
  mixins: [uploaderMixins, globalMixins],
  props: {
    value: {
      type: [Array],
      default: () => [],
      require: true
    }
  },
  data() {
    return {
      // uploadFiles: [],
      loading: false
    }
  },
  // watch: {
  //   uploadFiles: {
  //     deep: true,
  //     handler(val) {
  //       this._handleChange(val)
  //     }
  //   }
  // },
  computed: {
    uploadFiles: {
      get() {
        return this.value ?? []
      },
      set(val) {
        this.$emit('input', val)
      }
    }
  },
  methods: {
    // 文件预览:限制pdf,word,excel文件才能够预览
    handleReview(file) {
      const { fileType, fileUri } = file
      if (this.isOfficeOrPdfFile(fileType)) {
        this.$refs.filePreviewDialogRef.show(fileUri)
      }
    },
    // 是否支持预览
    isOfficeOrPdfFile(fileType) {
      // 将文件类型转换为小写，以便进行不区分大小写的比较
      const lowercaseType = fileType.toLowerCase()

      // 定义允许的文件类型数组
      const allowedTypes = ['.pdf', '.doc', '.docx', '.xls', '.xlsx']

      // 检查文件类型是否在允许的类型列表中
      return allowedTypes.includes(lowercaseType)
    },
    // beforeUpload 抽离在uploaderMixins中了
    async handleUploadFile(param) {
      this.loading = true
      const fileObject = param.file
      const fileData = new FormData()
      fileData.append('file', fileObject)
      try {
        const resp = await trRequestPost(commonFileApi.postUploadFile, fileData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        }).catch(console.log)
        if (resp.code === 200) {
          this.loading = false
          if (!this.uploadFiles) {
            this.uploadFiles = []
          }

          this.uploadFiles.push({
            ...resp.result,
            name: resp.result.fileName,
            url: resp.result.filePath
          })
          this.$emit('input', this.uploadFiles)
        }
      } catch (err) {
        console.log('catch errr = ', err)
        this.loading = false
      }
    },
    beforeRemove(file, fileList) {
      // 防止beforeUploadc触发该方法
      if (file && file.status === 'success') {
        return this.$confirm(`确定移除 ${file.name}？`)
      }
    },
    handleRemove(file, fileList) {
      trRequestDelete(commonFileApi.deleteFile, {
        url: file.filePath
      })
        .then(value => {
          const targetIndex = this.uploadFiles.findIndex(i => i.filePath === file.filePath)
          this.uploadFiles.splice(targetIndex, 1)
          this.$message({
            type: 'success',
            message: value.message
          })
        })
        .catch(error => {
          console.log('handleRemove = ', error)
        })
    },
    handleDownLoad(file) {
      trRequestPost(
        commonFileApi.postDownloadFile,
        { file: file.filePath },
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, responseType: 'arraybuffer' }
      )
        .then(res => {
          if (res && res.data) {
            const blob = new Blob([res.data], { type: 'application/octet-stream' })
            const blobUrl = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.style.display = 'none'
            a.download = file.name
            a.href = blobUrl
            a.click()
          }
        })
        .catch(err => {
          console.log('handleDownLoad = ', err)
        })
    }
  }
}
</script>

<style scoped lang="scss">
.file__container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.5em;
  padding-left: 0;
  .file--name {
    flex: 1;
    cursor: pointer;
  }
  .file--ops {
    flex: 2.5;
    i {
      font-weight: bold;
      padding: 0.5em;
    }
  }
}
</style>
