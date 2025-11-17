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
        <span class="file--name">{{ file.name }}</span>
        <span class="file--ops">
          <i class="el-icon-download" @click="handleDownLoad(file)"></i>
          <i v-if="!fieldDisabled" class="el-icon-delete" @click="handleRemove(file)"></i>
        </span>
      </div>
    </div>
  </el-upload>
</template>
<script>
import commonFileApi from '../../../apis/common-file'
import { trRequestPost, trRequestDelete } from '@jxcc/tr-plugin-request'
// import modelMixins from '../model-mixins'
import uploaderMixins from '../uploader-mixins'
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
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
        // console.log('uploadFiles get', this.value)
        return this.value ?? []
      },
      set(val) {
        // console.log('uploadFiles set', this.val)
        this.$emit('input', val)
      }
    }
  },
  methods: {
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
          // TODO 需要研究一下 computed有时候会无效
          this.$emit('input', this.uploadFiles)
          // console.log('this.uploadFiles', this.uploadFiles)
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
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded', responseType: 'blob' } }
      )
        .then(res => {
          console.log('handleDownLoad = ', res)
          const flow = res
          if (!flow) return
          const blob = new Blob([flow])
          const blobUrl = window.URL.createObjectURL(blob)

          const a = document.createElement('a')
          a.style.display = 'none'
          a.download = file.name // 自定义下载的文件名
          a.href = blobUrl
          a.click()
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
