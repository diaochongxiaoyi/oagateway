<template>
  <div>
    <el-col :span="24">
      <el-form-item label-width="80" :label="title" :required="required">
        <div style="">
          <el-upload
            ref="upload"
            action=""
            :before-upload="beforeUpload"
            :limit="limit"
            :http-request="uploadFileMethod"
            :accept="accept"
            list-type="picture-card"
            :file-list="uploadFiles"
          >
            <div v-if="uploadFiles.length < limit" class="card">
              <i slot="default" class="el-icon-plus"></i>
            </div>

            <div slot="file" slot-scope="{ file }">
              <img class="el-upload-list__item-thumbnail" :src="file.filePath" alt="" />
              <span class="el-upload-list__item-actions">
                <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                  <i class="el-icon-zoom-in"></i>
                </span>
                <span class="el-upload-list__item-delete" @click="downloadFile(file)">
                  <i class="el-icon-download"></i>
                </span>
                <span v-if="showUpload" class="el-upload-list__item-delete" @click="deleteFile(file)">
                  <i class="el-icon-delete"></i>
                </span>
              </span>
            </div>
          </el-upload>
        </div>
      </el-form-item>
    </el-col>

    <el-dialog :visible.sync="dialogVisible">
      <img width="100%" :src="dialogImageUrl" alt="" />
    </el-dialog>
  </div>
</template>
<script>
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import { TrOnlyOffice } from '@jxcc/tr-component-onlyoffice'

export default {
  name: 'accessory-upload',
  components: { TrOnlyOffice },
  props: {
    required: {
      type: Boolean,
      default: false
    },
    btnUploadStyle: {
      type: Boolean,
      default: true
    },
    title: {
      type: String,
      default: '附件：'
    },
    accept: {
      type: String,
      default: '.jpg,.jpeg,.png,.pdf,.doc,.docx,.xlsx,.dwg,.rar,.zip'
    },
    showAccept: {
      type: String,
      default: '.jpg,.jpeg,.png,.pdf,.doc,.docx,.xlsx'
    },
    acceptImage: {
      type: Array,
      default: () => ['image/jpeg', 'image/png']
    },
    tips: {
      type: Boolean,
      default: true
    },
    save: {
      type: Boolean,
      default: false
    },
    fileList: {
      type: Array,
      default: () => []
    },
    limit: {
      type: Number,
      default: 100
    },
    imageSize: {
      type: Number,
      default: 50
    },
    fileSize: {
      type: Number,
      default: 500
    },
    doDel: {
      type: Boolean,
      default: false
    },
    value: {
      type: [Object, Array],
      default: () => []
    },
    showUpload: {
      type: Boolean,
      default: true
    },
    // 是否为通知公告
    isNotice: {
      type: Boolean,
      false: false
    }
  },
  data() {
    return {
      // 上传文件列表
      dialogImageUrl: '',
      uploadFiles: this.fileList || [],
      loading: false,
      dialogVisible: false,
      config: null,
      dialogHeight: {
        height: document.body.clientHeight - 70 + 'px'
      }
    }
  },
  watch: {
    fileList(value) {
      this.uploadFiles = value || []
    },
    value: {
      handler: function (val) {
        this.uploadFiles = val || []
      },
      immediate: true
    }
  },
  methods: {
    isPreviewAble(item) {
      // 通知公告不支持预览
      if (this.isNotice) {
        return false
      }
      const fileType = item.fileType
      return fileType.indexOf('pdf') > -1 || fileType.indexOf('xlsx') > -1 || fileType.indexOf('doc') > -1 || fileType.indexOf('docx') > -1
    },
    handleClose() {
      this.dialogVisible = false
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.filePath
      this.dialogVisible = true
    },
    // 文件上传格式校验
    beforeUpload(file) {
      // console.log(file)
      if (this.acceptImage.includes(file.type)) {
        if (file.size > 1024 * 1024 * this.imageSize) {
          this.$message.error(`上传图片大小不能超过${this.imageSize}MB!`)
          return false
        }
      }
      if (file.size > 1024 * 1024 * this.fileSize) {
        this.$message.error(`上传文件大小不能超过${this.fileSize}MB!`)
        return false
      }
      if (this.uploadFiles && this.uploadFiles.length >= this.limit) {
        this.$message.error(`文件上传数量不能超过${this.limit}个!`)
        return false
      }
      const type = file.name && file.name.replace(/.+\./, '')
      const validateFileType = this.accept.indexOf(type.toLowerCase()) > -1
      if (!validateFileType) {
        this.$message.error('文件类型不支持!')
        return false
      }
      // 增加文件名长度限制
      const MAX_FILENAME_LENGTH = 64
      if (file.name && file.name.length > MAX_FILENAME_LENGTH) {
        this.$message.error('文件名长度超出64个字符!')
        return false
      }
    },
    // 文件上传
    async uploadFileMethod(param) {
      this.loading = true
      const fileObject = param.file
      const fileData = new FormData()
      fileData.append('file', fileObject)
      try {
        const apiModule = this.isNotice ? 'announce' : 'common'
        const res = await this.$commonPost(apiModule, 'uploadFiles', fileData, { headers: { 'Content-Type': 'multipart/form-data' } })
        if (res.code === 200) {
          this.loading = false
          if (!this.uploadFiles) {
            this.uploadFiles = []
          }

          this.uploadFiles.push(res.result)
          console.log(this.uploadFiles, 1212)
          this.$emit('updateFileData', this.uploadFiles)
        }
      } catch (error) {
        this.loading = false
        // console.log(error)
      }
    },
    deleteFile(item) {
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$emit('deleteFile', JSON.parse(JSON.stringify(item)))
          this.uploadFiles.splice(0, 1)
          this.$emit('updateFileData', this.uploadFiles)
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    downloadFile(item) {
      this.$emit('downloadFile', item)
      // 是否为外部附件
      const isExt = item.isExt || false
      const apiModule = 'common'
      const param = { file: item.filePath, ext: isExt }
      this.$commonGet(apiModule, 'downloadFile', param, { responseType: 'blob', timeout: 0, isToken: true }).then(res => {
        // 如果是json格式的数据，不下载
        if (res && res.type === 'application/json') {
          return
        } else {
          let fileName = item.fileName || item.name
          const { fileType } = item
          const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
          fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
          filters.downloadFn(res.data, fileName)
        }
      })
    },
    formatSize(size) {
      if (size / 1024 > 1024) {
        return `${(size / 1024 / 1024).toFixed(2)}M`
      } else {
        return `${(size / 1024).toFixed(2)}K`
      }
    },
    previewFile(item) {
      if (this.isNotice) {
        this.$message.info('通知公告文件暂不支持预览')
        return
      }
      if (!this.showAccept.includes(item.fileType)) {
        this.$message.error('暂不支持该文件类型预览')
        return
      }
      const param = {
        fileUrl: item.fileUri
      }
      this.$commonGet('common', 'previewOaFile', param).then(res => {
        if (res && res.code === 200) {
          this.config = res.result
        }
      })
      setTimeout(() => {
        this.dialogVisible = true
      }, 500)
    }
  }
}
</script>
<style lang="scss" scoped>
.upload-file-list {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  .upload-file-item {
    width: 90%;
    height: 80px;
    border-radius: 2px;
    border: 1px solid #d2d2d2;
    display: flex;
    align-items: center;
    margin-right: 20px;
    margin-bottom: 20px;
    .upload-img {
      width: 60px;
      height: 60px;
      margin: 0 10px;
    }
    .item-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .item-name {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      a {
        cursor: pointer;
      }
    }
    .btn-flex {
      display: flex;
    }
    .item-btn {
      color: #409eff;
      margin-right: 10px;
      cursor: pointer;
    }
    .item-btn:hover {
      text-decoration: underline;
    }
    .item-size {
      color: #d2d2d2;
      margin-right: 10px;
    }
    .item-status {
      color: #67c23a;
    }
  }
}
::v-deep .el-upload--picture-card {
  width: 0;
  height: 0;
  display: table-row;
  line-height: 0;
  background-color: transparent;
}
.card {
  background-color: #fbfdff;
  border: 1px dashed #c0ccda;
  border-radius: 6px;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  width: 100px;
  height: 100px;
  cursor: pointer;
  line-height: 100px;
  display: inline-block;
}
::v-deep .el-upload-list__item {
  width: 100px;
  height: 100px;
}
</style>
