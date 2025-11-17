<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-15 15:59:54
-->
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
        v-model="fileList"
        :before-read="beforeRead"
        :max-size="$attrs.maxFileSize * 1024 * 1024"
        multiple
        :max-count="$attrs.limit"
        v-bind="$attrs"
        :before-delete="beforeDelete"
        :disabled="fieldDisabled"
        @oversize="onOversize"
      />
    </template>
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import { Toast } from 'vant'
import modelMixins from '../model-mixins'
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [modelMixins, labelMixins, globalMixins, mobileRulesRquiredMixins],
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
        this._hanleChange(val)
      }
    }
  },
  methods: {
    // 上传前
    beforeRead(file) {
      if (this.fieldDisabled) {
        return false
      }
      return true
    },
    onOversize() {
      const maxFileSize = this.$attrs.maxFileSize
      Toast(`文件大小超出${maxFileSize}M限制！`)
    },
    beforeDelete() {
      return true
    }
  }
}
</script>
