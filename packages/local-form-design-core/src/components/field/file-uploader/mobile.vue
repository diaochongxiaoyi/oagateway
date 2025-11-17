<template>
  <van-field
    :label-width="_labelWidth"
    v-bind="schema.componentProps"
    :disabled="fieldDisabled"
    :rules="mobileFinalRules"
    :required="mobileRequired"
  >
    <template #input>
      <div>
        <van-uploader
          v-model="fileList"
          :max-size="$attrs.maxFileSize * 1024 * 1024"
          :after-read="afterRead"
          multiple
          :max-count="$attrs.limit"
          :preview-full-image="false"
          :click-preview="handleDownLoad"
          v-bind="$attrs"
          :before-delete="beforeDelete"
          :before-read="beforeRead"
          :disabled="fieldDisabled"
          @oversize="onOversize"
        >
          <van-button :disabled="disabled" icon="plus" type="primary">上传文件</van-button>
          <template #preview-cover="file">
            <div class="preview-cover">
              <div>
                <van-icon class="file--op" name="down" @click.native="handleDownLoad(file)" />
              </div>
              <div>{{ file.name }}</div>
            </div>
          </template>
        </van-uploader>
        <ul>
          <li v-for="item in fileList" :key="item.url">{{ item.name }}</li>
        </ul>
      </div>
    </template>
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import { Toast } from 'vant'
import uploaderMixins from '../uploader-mixins'
import modelMixins from '../model-mixins'
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [uploaderMixins, modelMixins, labelMixins, globalMixins, mobileRulesRquiredMixins],
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    }
  },
  data() {
    return {
      fileList: []
    }
  },
  watch: {
    fileList: {
      deep: true,
      handler(val) {
        this._handleChange(val)
      }
    }
  },
  methods: {
    onOversize() {
      const maxFileSize = this.$attrs.maxFileSize
      Toast(`文件大小超出${maxFileSize}M限制！`)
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
    beforeRead() {
      if (this.disabled) {
        return false
      }
    },
    async afterRead(param) {
      if (this.fieldDisabled) {
        return false
      }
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
  display: block;
  position: absolute;
  bottom: -10px;
  box-sizing: border-box;
  width: 100%;
  padding: 4px;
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
