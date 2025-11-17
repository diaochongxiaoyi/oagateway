<template>
  <van-field
    :label-width="_labelWidth"
    v-bind="schema.componentProps"
    :disabled="fieldDisabled"
    :rules="mobileFinalRules"
    :required="mobileRequired"
  >
    <template #input>
      <van-uploader
        v-model="uploadFiles"
        :after-read="handleAfterRead"
        multiple
        :preview-full-image="false"
        v-bind="compatAttrs"
        :before-delete="beforeDelete"
        :before-read="handleBeforeRead"
        :disabled="fieldDisabled"
      >
        <template #preview-cover="file">
          <div class="preview-cover">
            <van-icon class="file--op" name="down" @click.native="handleDownLoad(file)" />
          </div>
        </template>
      </van-uploader>
    </template>
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import { Toast } from 'vant'
import uploaderMixins from '../uploader-mixins'
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [uploaderMixins, labelMixins, globalMixins, mobileRulesRquiredMixins],
  props: {
    value: {
      type: [Array],
      default: () => [],
      require: true
    }
  },
  computed: {
    uploadFiles: {
      get() {
        return this.value ?? []
      },
      set(val) {
        this.$emit('input', val)
      }
    },
    // 组件配置兼容转换
    compatAttrs() {
      return {
        // max-count 文件上传数量限制
        maxCount: this.schema.componentProps.limit,
        // 文件类型
        accept: this.schema.componentProps.accept,
        // 文件返回类型
        resultType: 'file'
      }
    }
  },
  methods: {
    // 文件读取前的回调函数
    handleBeforeRead(file) {
      return this.beforeUpload(file)
    },
    async beforeDelete(file) {
      const res = await this.deleteFileFromServer(file.url)
      if (res) {
        Toast('删除成功！')
        return true
      } else {
        Toast('删除失败，请联系管理员！')
        return false
      }
    },
    // 文件读取完成后的回调函数
    async handleAfterRead(param) {
      param.status = 'uploading'
      param.message = '上传中'
      const file = await this.uploadFileToServer(param)
      param.status = 'success'
      param.message = ''
      param.url = file.filePath
    },
    handleDownLoad(file) {
      this.downloadFileFromServer(file.url, file.file.name)
    }
  }
}
</script>
<style lang="scss" scoped>
.preview-cover {
  position: absolute;
  bottom: 0;
  box-sizing: border-box;
  width: 100%;
  padding: 0;
  color: #fff;
  font-size: 12px;
  text-align: center;
  background: rgba(0, 0, 0, 0.3);
  .file--op {
    padding-left: 0.5em;
    padding-right: 0.5em;
  }
}
</style>
