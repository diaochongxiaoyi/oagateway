<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-06-19 10:22:55
-->
<template>
  <van-field :label-width="_labelWidth" :rules="mobileFinalRules" :required="mobileRequired"> 点击查看 </van-field>
</template>

<script>
import { Toast } from 'vant'
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [labelMixins, globalMixins, mobileRulesRquiredMixins],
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
    async afterRead(param) {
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
