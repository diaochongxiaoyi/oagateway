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
        <span v-if="tips" style="color: #999999; font-size: 12px">支持扩展名：{{ accept }} ，且文件大小不超过{{ fileSize }}M</span>
      </div>
    </el-col>
    <el-col :span="24">
      <div v-if="uploadFiles && uploadFiles.length > 0" class="upload-file-list">
        <div v-for="(item, index) in uploadFiles" :key="index" class="upload-file-item">
          <!--上传图片展示-->
          <el-image fit="cover" :src="item" alt="" class="upload-img" />
          <div style="flex: 1; overflow: hidden">
            <div class="item-head">
              <div class="btn-flex">
                <a v-if="showUpload" class="item-btn" @click="deleteFile(index, item)">删除</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-if="uploadFiles && uploadFiles.length === 0 && !showUpload">暂无数据</div>
    </el-col>
  </div>
</template>
<script>
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import { fileToBase64 } from '@/utils/index.js'
export default {
  name: 'AccessorySign',
  props: {
    required: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '附P：'
    },
    accept: {
      type: String,
      default: '.png'
    },
    showAccept: {
      type: String,
      default: '.jpg,.jpeg,.png'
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
      uploadFiles: [],
      loading: false,
      dialogVisible: false,
      config: {},
      dialogHeight: {
        height: document.body.clientHeight - 70 + 'px'
      }
    }
  },
  watch: {
    value: {
      handler: function (val) {
        this.uploadFiles = val || []
      },
      immediate: true
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
    },
    // 文件上传格式校验
    beforeUpload(file) {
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
      this.$emit('updateFileData', param)
      fileToBase64(param.file).then(res => {
        const img = 'data:image/png;base64,' + res
        this.uploadFiles.push(img)
      })
      this.loading = false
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
    formatSize(size) {
      if (size / 1024 > 1024) {
        return `${(size / 1024 / 1024).toFixed(2)}M`
      } else {
        return `${(size / 1024).toFixed(2)}K`
      }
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
    width: 70%;
    height: 100px;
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
