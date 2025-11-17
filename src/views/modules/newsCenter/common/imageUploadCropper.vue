<template>
  <div>
    <el-upload class="upload-demo" action="" :show-file-list="false" :on-change="handleImageChange">
      <img v-if="imageUrl" :src="imageUrl" class="image" />
      <i v-else class="el-icon-plus avatar-uploader-icon"></i>
    </el-upload>
    <el-dialog title="裁剪图片" :visible.sync="dialogVisible" width="50%" center append-to-body>
      <vue-cropper
        ref="cropper"
        style="height: 300px"
        :img="imageUrl"
        :output-size="1"
        :output-type="outputType"
        :info="true"
        :can-move="true"
        :can-move-box="true"
        :can-drag-box="true"
        :auto-crop="true"
        :auto-crop-width="300"
        :auto-crop-height="300"
        @realTime="realTime"
        @ready="cropReady"
      ></vue-cropper>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="confirmCrop">确 定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'image-upload-cropper',
  data() {
    return {
      imageUrl: '',
      previews: {},
      dialogVisible: false,
      outputType: 'jpeg'
    }
  },
  methods: {
    handleImageChange(file) {
      const isJPG = file.raw.type === 'image/jpeg' || file.raw.type === 'image/png'
      const isLt2M = file.raw.size / 1024 / 1024 < 2

      if (!isJPG) {
        this.$message.error('上传图片只能是 JPG 或 PNG 格式!')
      }
      if (!isLt2M) {
        this.$message.error('上传图片大小不能超过 2MB!')
      }
      if (isJPG && isLt2M) {
        this.imageUrl = URL.createObjectURL(file.raw)
        this.dialogVisible = true // 显示裁剪对话框
      }
    },
    cropImage() {
      // This method is called whenever the user makes changes in the cropper.
      // You can use it to preview the cropped image or perform other actions.
    },
    cropReady() {
      // When the cropper is ready, we can apply the initial crop.
      this.$nextTick(() => {
        this.$refs.cropper.getCroppedCanvas().toBlob(blob => {
          const url = URL.createObjectURL(blob)
          this.imageUrl = url
          this.dialogVisible = false // 关闭裁剪对话框
        }, this.outputType)
      })
    },
    realTime(data) {
      this.previews = data
    },
    confirmCrop() {
      this.$refs.cropper.getCropBlob(async data => {
        console.log('data,', data)
        const url = URL.createObjectURL(data)

        const formData = new FormData()
        formData.append('file', data, 'cropped-image.jpg')
        try {
          const apiModule = this.isNotice ? 'announce' : 'common'
          const res = await this.$commonPost(apiModule, 'uploadFiles', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
          if (res.code === 200) {
            this.loading = false
            console.log(res)
            this.imageUrl = res.result.filePath
            this.dialogVisible = false // 关闭裁剪对话框
            this.$emit('updateFileData', res.result)
          }
        } catch (error) {
          this.loading = false
          // console.log(error)
        }
      })
    }
  }
}
</script>

<style scoped>
.image {
  width: 150px;
  height: 150px;
  display: block;
}
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 150px;
  height: 150px;
  line-height: 150px;
  text-align: center;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
}
</style>
