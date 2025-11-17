<template>
  <div class="icon-uploader">
    <div class="icon-uploader__header">
      <img v-if="value" :src="value" class="icon-uploader__img" />
      <el-button v-if="!textMode" type="text" @click="showDialog">{{ btnName }}</el-button>
    </div>

    <el-dialog title="图标选择" :visible.sync="dialogVisible" width="800px">
      <el-radio-group v-model="iconType">
        <el-radio label="DEFAULT"> 默认图标 </el-radio>
        <el-radio label="SELF_DEFINE">自定义图标</el-radio>
      </el-radio-group>

      <!-- 图标展示 -->
      <div class="icon-uploader__content">
        <div v-if="iconType === 'DEFAULT'" class="icon-uploader__default-icon-list">
          <div v-for="icon in defaultIcons" :key="icon.data" class="icon-uploader__default-icon-wrapper" @click="handleClickIcon(icon)">
            <img :src="icon.data" :alt="icon.name" class="icon-uploader__default-icon-item" />
            <div v-if="iconString === icon.data" class="icon-uploader__selected-mark"></div>
          </div>
        </div>
        <div v-if="iconType === 'SELF_DEFINE'">
          <el-upload
            action=""
            :http-request="handleUpload"
            :before-upload="handleBeforeUpload"
            :show-file-list="false"
            class="icon-uploader__custom"
            accept=".png,.jpg,.jpeg"
          >
            <img v-if="uploadedIconString" :src="uploadedIconString" class="icon-uploader__source" />
            <i v-else class="el-icon-plus icon-uploader__icon"></i>
            <div slot="tip" class="el-upload__tip">支持格式为png、jpg、jpeg的自定义图标，图片尺寸不小于50 x 50像素，文件需要小于2M</div>
          </el-upload>
        </div>
      </div>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import DEFAULT_ICONS from './default-icons'
export default {
  name: 'IconUploader',
  props: {
    value: {
      type: String,
      default: ''
    },
    // 是否被禁用
    disabled: {
      type: Boolean,
      default: false
    },
    textMode: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 上传的icon
      uploadedIconString: null,
      //   默认的图标集合
      defaultIcons: DEFAULT_ICONS,
      //   是否展示弹窗
      dialogVisible: false,
      //  图标类型：自定义图标 SELF_DEFINE, 默认图标DEFAULT
      iconType: 'DEFAULT',
      //   图标展示的
      iconString: ''
    }
  },
  computed: {
    btnName() {
      if (this.iconString) {
        return '重新选择'
      }
      return '选择图标'
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val) {
          this.iconString = val
          const find = this.defaultIcons.find(icon => icon.data == val)
          if (!find) {
            this.uploadedIconString = val
          }
        }
      },
      immediate: true
    }
  },
  methods: {
    showDialog() {
      this.dialogVisible = true
    },
    // 上传前校验
    async handleBeforeUpload(file) {
      const validFormats = ['image/png', 'image/jpg', 'image/jpeg']
      if (!validFormats.includes(file.type)) {
        this.$message.warning('文件格式不正确，只支持png、jpg、jpeg格式')
        return Promise.reject()
      }
      const maxSize = 2 * 1024 * 1024 // 200KB
      if (file.size > maxSize) {
        this.$message.warning('文件大小不能超过200KB')
        return Promise.reject()
      }
      try {
        const dimensions = await this.getImageDimensions(file)
        if (dimensions.width <= 50 && dimensions.height <= 50) {
          this.$message.warning('图片尺寸不小于50x50像素')
          return Promise.reject()
        }
        return Promise.resolve()
      } catch (error) {
        this.$message.error('图片解析失败')
        return Promise.reject()
      }
    },
    // 图标上传
    async handleUpload(file) {
      try {
        // 验证通过，继续处理上传
        const icon = await this.fileToBase64(file.file)
        this.uploadedIconString = icon
        this.iconString = icon
      } catch (error) {
        // 验证失败，显示具体的错误信息
        this.uploadedIconString = null
      }
    },
    getImageDimensions(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = e => {
          const img = new Image()
          img.onload = () =>
            resolve({
              width: img.width,
              height: img.height
            })
          img.onerror = reject
          img.src = e.target.result
        }
        reader.readAsDataURL(file)
      })
    },

    /**
     * 将文件对象转换为base64字符串
     * @param {File} file - el-upload 上传的文件对象
     * @returns {Promise<string>} - 返回base64字符串的Promise
     */
    fileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = event => {
          resolve(event.target.result)
        }
        reader.onerror = error => {
          reject(error)
        }
        reader.readAsDataURL(file)
      })
    },
    // 点击确认按钮
    handleConfirm() {
      this.$emit('input', this.iconString)
      this.$emit('change', this.iconString) // 新增，通知表单校验
      this.dialogVisible = false
    },
    // 选中默认图标
    handleClickIcon(icon) {
      this.iconString = icon.data
    }
  }
}
</script>

<style lang="scss">
.icon-uploader {
  &__header {
    display: flex;
    column-gap: 10px;
    align-items: center;
  }

  &__img {
    width: 40px;
    height: 40px;
    object-fit: contain; /* 保持原始宽高比 */
  }

  &__content {
    margin-top: 20px;
  }

  &__default-icon-list {
    display: grid;
    grid-template-columns: repeat(6, 1fr); /* 每行6个图标 */
    gap: 10px; /* 图标之间的间距 */
    margin: 20px 0;
    height: 400px;
    overflow-y: auto;
  }

  &__default-icon-wrapper {
    position: relative; /* 为绿色标记定位做准备 */
    border: 1px dashed var(--tr-color-primary);
    border-radius: 5px;
    width: 80px;
    height: 80px;
  }

  &__default-icon-item {
    width: 80px;
    height: 80px;
    object-fit: contain; /* 保持原始宽高比 */
  }

  &__selected-mark {
    position: absolute;
    right: 0;
    bottom: 0;
    width: 0;
    height: 0;
    border-style: solid;
    border-width: 0 0 30px 30px; /* 从16px增加到20px */
    border-color: transparent transparent #67c23a transparent;

    /* 白色的勾 */
    &:after {
      content: '';
      position: absolute;
      left: -16px;
      top: 14px;
      width: 10px; /* 从8px增加到10px */
      height: 6px; /* 从5px增加到6px */
      border-left: 2px solid white; /* 从1.5px增加到2px */
      border-bottom: 2px solid white; /* 从1.5px增加到2px */
      transform: rotate(-45deg);
    }
  }
  &__uploader-wrapper {
    margin-top: 20px;
  }
  &__custom {
    .el-upload {
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      &:hover {
        border-color: #409eff;
      }
    }
  }
  &__source {
    width: 80x;
    height: 80px;
    display: block;
    padding: 10px;
  }
  &__icon {
    font-size: 24px;
    color: #8c939d;
    width: 80px;
    height: 80px;
    line-height: 80px;
    text-align: center;
  }
}
</style>
