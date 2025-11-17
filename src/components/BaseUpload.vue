<template>
  <div>
    <div v-if="!textMode" class="upload-content">
      <el-upload
        ref="upload"
        class="upload-demo"
        action=""
        :multiple="multiple"
        :before-upload="beforeUpload"
        :show-file-list="false"
        :http-request="uploadFileMethod"
        :accept="accept"
        :file-list="uploadFiles"
      >
        <el-button type="primary" :loading="loading">点击上传</el-button>
        <span v-if="!iconInfo" style="margin-left: 20px; color: #999999">支持扩展名：{{ accept }} ，且大小不超过{{ fileSize }}M</span>
        <el-tooltip v-else :content="iconInfo" effect="light">
          <i class="el-icon-warning-outline" style="margin: 8px 0 0 10px"></i>
        </el-tooltip>
      </el-upload>
    </div>

    <div class="upload-file-list">
      <div v-for="(item, index) in uploadFiles" :key="index" class="upload-file-item">
        <!--上传图片展示-->
        <el-image
          v-if="item.fileType == '.jpg' || item.fileType == '.png' || item.fileType == '.jpeg'"
          :ref="'preview' + index"
          fit="cover"
          :preview-src-list="[getFileUrl(item)]"
          lazy
          :src="getFileUrl(item)"
          alt=""
          class="upload-img img"
        />
        <!--上传文件缩略图展示-->
        <img v-else-if="item.fileType === '.pdf'" src="@/icons/pdf.png" alt="" class="upload-img" />
        <img v-else-if="item.fileType === '.doc'" src="@/icons/doc.png" alt="" class="upload-img" />
        <img v-else src="@/assets/images/icon-file.png" alt="" class="upload-img" />

        <div class="fileInfo" style="flex: 1; overflow: hidden">
          <div class="item-head">
            <div class="item-name" :title="item.fileName">{{ item.fileName }}</div>
            <div v-if="!textMode" style="display: flex">
              <a v-if="item.fileType === '.pdf'" target="_blank" :href="item.filePath" class="item-btn">预览</a>

              <p
                v-if="item.fileType == '.jpg' || item.fileType == '.png' || item.fileType == '.jpeg'"
                type="text"
                class="item-btn"
                @click="onPreview(index)"
              >
                预览
              </p>
              <a class="item-btn" type="text" :href="getFileUrl(item)" :download="item.fileName" target="_blank">下载</a>
              <p v-if="!item.type" class="item-btn" @click="deleteFile(index, item)">删除</p>
            </div>
          </div>
          <div>
            <span class="item-size">{{ getSize(item.fileSize) }}</span>
            <span v-if="!textMode" class="item-status"> 上传完成</span>
          </div>
        </div>
      </div>
    </div>
    <el-dialog title="预览" :visible.sync="dialogVisible" width="90vw" :close-on-click-modal="false">
      <div style="height: 70vh; overflow: auto">
        <web-office-view ref="WebOffices" />
      </div>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'BaseUpload',
  props: {
    // 双向绑定的值
    value: {
      type: String,
      default: null
    },
    iconInfo: {
      type: String,
      default: ''
    },

    accept: {
      type: String,
      default: '.jpg,.jpeg,.png,.pdf,.doc,.docx'
    },

    multiple: {
      type: Boolean,
      default: true
    },
    textMode: {
      type: Boolean,
      default: false
    },
    fileList: {
      type: Array,
      default: () => []
    },
    limit: {
      type: Number,
      default: 6
    },
    fileSize: {
      type: Number,
      default: 50
    },
    filesId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 上传文件列表
      uploadFiles: [],
      loading: false,
      dialogVisible: false
    }
  },
  watch: {
    fileList: {
      handler(nval) {
        // this.uploadFiles = nval
      },
      deep: true,
      immediate: true
    },
    filesId: {
      handler(value) {
        if (value) {
          this.getFileByIds(value)
        }
      },
      deep: true,
      immediate: true
    },
    value: {
      handler(value) {
        if (value) {
          this.getFileByIds(value)
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    getFileUrl(item) {
      return `${process.env.VUE_APP_API}/common/commonFile/download?file=${item.fileUri}&token=${this.$store.state.user.token}`
    },
    getFileByIds(ids) {
      this.$commonGet('common', 'getFileByIds', { ids })
        .then(res => {
          // console.log(res)
          if (res.code === 200) {
            this.uploadFiles = res.result || []
          }
        })
        .catch(err => {})
    },

    onPreview(index) {
      const res = 'preview' + index
      console.log(this.$refs[res])
      this.$refs[res][0].clickHandler()
    },
    getSize(size) {
      if (size) {
        // return (size / 1024).toFixed(2) + 'M'
        const deteail = String(size).split('.')[0]
        if (deteail.length > 6) {
          return (size / 1024000).toFixed(2) + 'mb'
        } else if (deteail.length > 3) {
          return (size / 1024).toFixed(2) + 'kb'
        } else {
          return size + 'b'
        }
      } else {
        return '-'
      }
    },
    handleView(item) {
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.WebOffices.initOfficePlugin(this.getFileUrl(item), item.fileType, item.fileName)
      })
    },
    // 文件上传格式校验
    beforeUpload(file) {
      console.log('开始上传')
      if (file.size > 1024 * 1024 * 50) {
        this.$message.error('上传文件大小不能超过 50MB!')
        return false
      }
      console.log(file)
      if (this.uploadFiles && this.uploadFiles.length >= this.limit) {
        this.$message.error(`文件上传数量不能超过${this.limit}个!`)
        return false
      }
      const fileNameArr = file.name.split('.')
      const type = file.name && fileNameArr[fileNameArr.length - 1]
      const valideFileType = file.type && this.accept.indexOf(type) >= 0
      if (this.accept !== '*' && !valideFileType) {
        this.$message.error('文件类型不支持!')
        return false
      }
    },
    // 文件上传
    async uploadFileMethod(param) {
      this.loading = true
      const fileObject = param.file
      const fileData = new FormData()
      // console.log(fileObject.size, fileData)

      fileData.append('files', fileObject)
      try {
        const res = await this.$commonPost('common', 'uploadFiles', fileData, { 'Content-Type': 'multipart/form-data' })
        // console.log(res)
        if (res.code === 200) {
          this.loading = false
          // console.log(res)
          if (!this.uploadFiles) {
            this.uploadFiles = []
          }
          const result = res.result
          result.forEach(o => (o.fileSize = fileObject.size))
          if (this.uploadFiles && this.uploadFiles.length >= this.limit) {
            // this.$message.error(`文件上传数量不能超过${this.limit}个!`)
            return false
          }
          this.uploadFiles = [...this.uploadFiles, ...result]
          console.log(this.uploadFiles)
          this.$emit('updataFileData', this.uploadFiles)
          this.$emit('update:fileList', this.uploadFiles)
        }
      } catch (error) {
        this.loading = false
        // console.log(error)
      }
    },
    deleteFile(index, item) {
      this.uploadFiles.splice(index, 1)
      console.log(this.uploadFiles)
      this.$commonDelete('common', 'deleteFile', { url: item.fileUri }).then(res => {
        // console.log(res)
        if (res.code === 200) {
          this.$emit('updataFileData', this.uploadFiles)
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.file-form-item {
  margin-bottom: 0px !important;
}
.upload-content {
  margin-bottom: 10px;
  display: flex;
}
.upload-file-list {
  display: flex;
  flex-wrap: wrap;
  .upload-file-item {
    // width: 400px;
    // height: 80px;
    border-radius: 2px;
    border: 1px solid #d2d2d2;
    display: flex;
    align-items: center;
    margin-right: 20px;
    margin-bottom: 20px;
    padding: 0 5px;
    height: 60px;
    // width: 340px;
    .upload-img {
      width: 40px;
      height: 40px;
      // margin: 0 10px;
      &.img {
        width: 50px;
        height: 50px;
        margin: 10px;
        border: 1px solid #d2d2d2;
        box-sizing: border-box;
      }
    }
    .fileInfo {
      display: flex;
      flex-direction: column;
      // margin-left: 5px;
      .item-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        .item-name {
          width: 140px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          margin-right: 20px;
        }
        .item-btn {
          color: #409eff;
          margin-right: 5px;
          text-align: center;
          padding: 2px;
          font-size: 12px;
          cursor: pointer;
        }
        .item-btn:hover {
          background: #409eff;
          color: #fff;
          padding: 2px;
          cursor: pointer;
          border-radius: 2px;
        }
      }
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
