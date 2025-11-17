<template>
  <div>
    <el-col v-if="showUpload" :span="24">
      <div style="">
        <el-upload
          ref="upload"
          class="upload-demo"
          action=""
          :before-upload="beforeUpload"
          :show-file-list="false"
          :limit="limit"
          :http-request="uploadFileMethod"
          :accept="accept"
          :file-list="uploadFiles"
          multiple
        >
          <el-button v-show="!(uploadFiles.length >= limit)" type="primary" :disabled="uploadFiles.length >= limit" :loading="loading"
            >点击上传</el-button
          >
        </el-upload>
        <span v-if="tips" style="color: #999999; font-size: 12px"
          >支持扩展名：{{ accept }} ，且图片大小不超过{{ imageSize }}M，其他文件大小不超过{{ fileSize }}M</span
        >
      </div>
    </el-col>
    <el-col :span="24">
      <div v-if="uploadFiles && uploadFiles.length > 0" class="upload-file-list">
        <div v-for="(item, index) in uploadFiles" :key="index" class="upload-file-item">
          <!--上传图片展示-->
          <el-image
            v-if="item.fileType.indexOf('jpeg') > -1 || item.fileType.indexOf('jpg') > -1 || item.fileType.indexOf('png') > -1"
            fit="cover"
            :src="item.filePath"
            alt=""
            class="upload-img"
          />
          <!--上传文件缩略图展示-->
          <img v-else-if="item.fileType.indexOf('pdf') > -1" src="@/icons/pdf.png" alt="" class="upload-img" />
          <img v-else-if="item.fileType.indexOf('rar') > -1" src="@/icons/rar.webp" alt="" class="upload-img" />
          <img v-else-if="item.fileType.indexOf('dwg') > -1" src="@/icons/dwg.png" alt="" class="upload-img" />
          <img v-else-if="item.fileType.indexOf('xlsx') > -1" src="@/icons/xlsx.webp" alt="" class="upload-img" />
          <img v-else-if="item.fileType.indexOf('zip') > -1" src="@/icons/zip.webp" alt="" class="upload-img" />
          <img
            v-else-if="item.fileType.indexOf('doc') > -1 || item.fileType.indexOf('docx')"
            src="@/icons/word.webp"
            alt=""
            class="upload-img"
          />
          <img v-else src="@/assets/images/icon_file.png" alt="" class="upload-img" />

          <div style="flex: 1; overflow: hidden">
            <div class="item-head">
              <div class="item-name" :title="item.fileName || item.name">{{ item.fileName || item.name }}</div>
              <div class="btn-flex">
                <div v-if="isPreviewAble(item)" class="item-btn" @click="() => previewFile(item)">预览</div>
                <a class="item-btn" @click="downloadFile(item)">下载</a>
                <a v-if="showUpload" class="item-btn" @click="deleteFile(index, item)">删除</a>
              </div>
            </div>
            <div>
              <span v-if="item.fileSize" class="item-size">{{ formatSize(item.fileSize) }}</span>
              <span class="item-status">上传完成</span>
            </div>
          </div>
        </div>
      </div>
      <div v-if="uploadFiles && uploadFiles.length === 0 && !showUpload">暂无数据</div>
    </el-col>
    <el-dialog
      v-if="dialogVisible"
      title="文件预览"
      :visible.sync="dialogVisible"
      width="100%"
      :before-close="handleClose"
      :fullscreen="true"
      top="0"
    >
      <div style="height: calc(100vh - 150px)">
        <wps-office v-if="config && documentType === 'wps'" :url="config.url"></wps-office>
        <tr-only-office v-if="config && documentType !== 'wps'" :doc-api-url="config.api" :config="config.config" />
      </div>
      <span slot="footer" class="dialog-footer" />
    </el-dialog>
    <el-dialog v-if="signDialogVisible" title="电子用印" :visible.sync="signDialogVisible" width="80%" :top="0">
      <div style="height: calc(100vh - 100px); overflow-y: auto">
        <sign-file v-model="signFileObject" />
      </div>
    </el-dialog>
  </div>
</template>
<script>
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import { TrOnlyOffice } from '@jxcc/tr-component-onlyoffice'
import WpsOffice from '@/components/wps/WpsOffice'
import { documentType } from '@/settings'
import SignFile from '@/components/SignFile/SignFile.vue'
export default {
  name: 'AccessoryUpload',
  components: { TrOnlyOffice, WpsOffice, SignFile },
  props: {
    required: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '附件：'
    },
    accept: {
      type: String,
      default: '.jpg,.jpeg,.png,.pdf,.doc,.docx,.xlsx,.dwg,.rar,.zip,.ofd,.html'
    },
    showAccept: {
      type: String,
      default: 'jpg,.jpeg,.png,.pdf,.doc,.docx,.xlsx,.dwg,.rar,.zip,.ofd,.html'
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
      documentType,
      uploadFiles: this.fileList || [],
      loading: false,
      dialogVisible: false,
      config: null,
      signDialogVisible: false,
      signFileObject: ''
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
    signFile(item) {
      if (item.filePath && (item.fileType === '.pdf' || item.fileType === '.ofd')) {
        this.signFileObject = item
        this.signDialogVisible = true
      } else {
        this.$message.error('文件不存在或文件类型错误')
      }
    },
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
    handleClose() {
      this.dialogVisible = false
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
          console.log(res)
          if (!this.uploadFiles) {
            this.uploadFiles = []
          }
          this.uploadFiles.push(res.result)
          this.$emit('updateFileData', this.uploadFiles)
        }
      } catch (error) {
        this.loading = false
        // console.log(error)
      }
    },
    deleteFile(index, item) {
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const deledFile = this.uploadFiles[index]
          this.$emit('deleteFile', JSON.parse(JSON.stringify(deledFile)))
          this.uploadFiles.splice(index, 1)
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
      const param = { file: item.fileUri, ext: isExt }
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
      console.log(item, 121)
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
      if (documentType === 'wps') {
        this.$commonGet('common', 'getPreviewLink', { filePath: item.filePath }).then(res => {
          if (res && res.code === 200) {
            this.config = {
              url: res.result.clean
            }
          }
        })
      } else {
        this.$commonGet('common', 'previewOaFile', param).then(res => {
          if (res && res.code === 200) {
            this.config = res.result
          }
        })
      }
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
</style>
