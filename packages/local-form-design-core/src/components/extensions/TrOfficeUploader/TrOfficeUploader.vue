<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: GuangyuanTang 254202042@qq.com
 * @Date: 2024-02-20 15:53:13
-->
<template>
  <div>
    <el-upload
      :limit="limit"
      action
      :before-remove="beforeRemove"
      multiple
      :file-list="uploadFiles"
      :http-request="handleUploadFile"
      :before-upload="beforeUpload"
      :on-exceed="handleExceed"
      :disabled="fieldDisabled"
      :accept="accept"
    >
      <el-button :loading="loading" icon="el-icon-upload2" size="small" type="primary" :disabled="uploaderDisabled()">上传</el-button>
      <div slot="file" slot-scope="{ file }" class="file__list">
        <div class="file__container">
          <span class="file--name">{{ file.name }}</span>
          <span class="file--ops">
            <i class="el-icon-download" @click="handleDownLoad(file)"></i>
            <i v-if="!fieldDisabled" class="el-icon-delete" @click="handleRemove(file)"></i>
            <i class="el-icon-search" @click="handleOpen(file)"></i>
          </span>
        </div>
      </div>
    </el-upload>
    <tr-office-dialog ref="MyOfficeDialogRef"></tr-office-dialog>
  </div>
</template>

<script>
import { trRequestPost, trRequestGet, trRequestDelete } from '@jxcc/tr-plugin-request'
import commonFileApi from '../../../apis/common-file'
import oaFileAPI from '../../../apis/oa-file'
import TrOfficeDialog from './TrOfficeDialog.vue'
// 一定要支持v-model
export default {
  name: 'TrOfficeUploader',
  components: {
    TrOfficeDialog
  },
  props: {
    // 文件数量限制
    limit: {
      type: Number,
      default: 10
    },
    maxFileSize: {
      type: Number,
      default: 500
    },
    // 接收文件类型
    accept: {
      type: String,
      default: '.doc,.docx,.xls,.xlsx'
    },
    // 是否只读
    readonly: {
      type: Boolean,
      default: false
    },
    // 是否必填
    required: {
      type: Boolean,
      default: false
    },
    // 是否允许多人编辑
    allowCoEdit: {
      type: Boolean,
      default: false
    },
    fieldDisabled: {
      type: Boolean,
      default: false
    },
    value: {
      type: Array,
      default: () => []
    },
    schema: {
      type: Object,
      default: () => {}
    },
    // 当前的上传类型： setOfRed， mainTemps
    uploaderType: {
      type: String,
      default: 'mainTemps'
    },
    // 正文的类型: word,excel
    mainTextType: {
      type: String,
      default: 'word'
    }
  },
  data() {
    return {
      uploadFiles: [],
      loading: false
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val && val.length) {
          this.uploadFiles = val.map(item => {
            return {
              ...item,
              name: item.fileName,
              url: item.fileUri
            }
          })
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    uploaderDisabled() {
      // 如果正文的类型时excel，则不用上传套红模板
      if (this.mainTextType === 'excel' && this.uploaderType === 'setOfRed') {
        return true
      }

      // if (this.fieldDisabled) {
      //   return true
      // }
    },
    beforeUpload(file) {
      const maxFileSize = this.maxFileSize
      const limit = this.limit
      const accept = this.accept

      // 上传的文件的后缀名
      const curFileName = file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase()
      console.log('curFileName:', curFileName)
      // 如果正文的类型时excel，则不用上传套红模板
      if (this.mainTextType === 'excel' && this.uploaderType === 'setOfRed') {
        return false
      }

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
    },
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
      this.$confirm(`确定移除 ${file.name}？`)
        .then(() => {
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
              this.$emit('input', this.uploadFiles)
            })
            .catch(error => {
              console.log('handleRemove = ', error)
            })
        })
        .catch(() => {
          this.$message.info('用户取消操作！')
        })
    },
    /**
     * @description 预览文件
     * */
    async handleOpen(file) {
      const fileUrl = file.fileUri ?? ''
      if (!fileUrl) {
        this.$message.warning('系统错误，无法获取文件地址！')
        return
      }
      try {
        const resp = await trRequestGet(oaFileAPI.getPreviewFileByFileUrl, {
          type: 'desktop',
          mode: 'view',
          fileUrl
        })

        if (resp && resp.code == 200) {
          const docConfig = resp.result
          docConfig.config.document.title = file.fileName
          this.$refs.MyOfficeDialogRef.show(docConfig)
        }
      } catch (err) {
        console.log('handleOpen err = ', err)
      }
    },
    handleExceed() {
      this.$message.warning(`文件上传数量不能超过${this.limit}个!`)
    },
    clearFiles() {
      this.uploadFiles = []
      this.$emit('input', this.uploadFiles)
    }
  }
}
</script>

<style scoped lang="scss">
::v-deep ul.el-upload-list {
  padding: 0.5em;
}
.file__container {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 0;
  .file--ops {
    i {
      font-weight: bold;
      padding: 0.5em;
    }
  }
}
</style>
