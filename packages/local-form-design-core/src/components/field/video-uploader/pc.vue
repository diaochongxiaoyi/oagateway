<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-15 15:59:54
-->
<template>
  <div>
    <el-upload
      v-bind="componentProps"
      :before-upload="beforeUpload"
      action
      multiple
      list-type="picture-card"
      :http-request="handleUpload"
      :file-list="uploadFiles"
      :on-exceed="_handleExceed"
      :disabled="fieldDisabled"
    >
      <i slot="default" class="el-icon-video-camera-solid"></i>
      <div slot="file" slot-scope="{ file }">
        <video class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
        <span class="el-upload-list__item-actions">
          <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
            <i class="el-icon-zoom-in"></i>
          </span>
          <span v-if="!fieldDisabled" class="el-upload-list__item-delete" @click="handleDownload(file)">
            <i class="el-icon-download"></i>
          </span>
          <span v-if="!fieldDisabled" class="el-upload-list__item-delete" @click="handleRemove(file)">
            <i class="el-icon-delete"></i>
          </span>
        </span>
      </div>
    </el-upload>
    <el-dialog title="视频预览" :visible.sync="dialogVisible">
      <video width="100%" height="100%" controls :src="dialogImageUrl" alt="" />
    </el-dialog>
  </div>
</template>
<script>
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
      dialogImageUrl: '',
      dialogVisible: false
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
    async handleUpload(file) {
      const resp = await this.uploadFileToServer(file)
      this.uploadFiles.push({ ...resp })
      this.$emit('input', this.uploadFiles)
    },
    async handleRemove(file) {
      const res = await this.deleteFileFromServer(file.url)
      if (res) {
        const targetIndex = this.uploadFiles.findIndex(it => it.url === file.url)
        this.uploadFiles.splice(targetIndex, 1)
        this.$message.success('删除成功！')
      }
    },
    handlePictureCardPreview(file) {
      this.dialogImageUrl = file.url
      this.dialogVisible = true
    },
    handleDownload(file) {
      this.downloadFileFromServer(file.url, file.name)
    }
  }
}
</script>
