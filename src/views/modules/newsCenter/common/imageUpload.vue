<template>
  <div class="image-uploader">
    <el-upload
      ref="uploadRef"
      class="upload-demo"
      action=""
      :show-file-list="false"
      :http-request="uploadFileMethod"
      :before-upload="beforeUpload"
      :data="{ index: index }"
    >
      <template v-if="fileList && fileList.length">
        <el-image fit="cover" :src="fileList[0].filePath" class="image-preview" @click="clearImage" />
      </template>
      <template v-else>
        <el-icon class="el-icon-plus avatar-uploader-icon" @click="selectFile"></el-icon>
      </template>
    </el-upload>
  </div>
</template>

<script>
export default {
  name: 'image-uploader',
  props: {
    fileList: {
      type: Array,
      default: () => []
    },
    index: {
      type: Number,
      required: true
    },
    acceptImage: {
      type: Array,
      default: () => ['image/jpeg', 'image/png']
    },
    imageSize: {
      type: Number,
      default: 50
    }
  },
  data() {
    return {
      uploadFiles: this.fileList || []
    }
  },
  watch: {
    fileList(value) {
      this.uploadFiles = value || []
    }
  },
  methods: {
    // 文件上传格式校验
    beforeUpload(file) {
      // console.log(file)
      if (this.acceptImage.includes(file.type)) {
        if (file.size > 1024 * 1024 * this.imageSize) {
          this.$message.error(`上传图片大小不能超过${this.imageSize}MB!`)
          return false
        }
      } else {
        this.$message.error(`上传图片不包涵${file.type}类型`)
        return false
      }
    },
    // 文件上传
    async uploadFileMethod(param) {
      console.log('param', param)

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
          this.uploadFiles = []
          this.uploadFiles.push(res.result)
          this.$emit('updateFileData', this.uploadFiles)
        }
      } catch (error) {
        this.loading = false
        // console.log(error)
      }
    },
    selectFile() {
      this.$refs.uploadRef.trigger('click')
    },
    clearImage() {
      this.$emit('updateFileData', null)
      // 清除文件列表
      this.$refs.uploadRef.clearFiles()
    }
  }
}
</script>

<style lang="scss" scoped>
.image-uploader {
  position: relative;
  display: inline-block;

  .upload-demo {
    cursor: pointer;

    .image-preview {
      width: 100px;
      height: 100px;
      object-fit: cover;
    }

    .avatar-uploader-icon {
      font-size: 28px;
      color: #8c939d;
      width: 100px;
      height: 100px;
      line-height: 100px;
      text-align: center;
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
    }
  }
}
</style>
