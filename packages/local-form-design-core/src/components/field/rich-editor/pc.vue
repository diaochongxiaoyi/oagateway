<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-14 08:25:28
-->
<template>
  <tr-rich-editor v-model="modelValue" :disabled="fieldDisabled" :config="config" />
</template>

<script>
import TrRichEditor from '@jxcc/tr-component-rich-editor'
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  components: { TrRichEditor },
  mixins: [globalMixins],
  props: {
    value: {
      type: [String],
      default: '',
      require: true
    }
  },
  data() {
    return {
      // pc 富文本配置
      config: {
        height: 400,
        menubar: false,
        toolbar:
          'undo redo | blocks alignleft aligncenter alignright alignjustify |  numlist bullist | fontsize forecolor backcolor | bold italic underline strikethrough | indent outdent | superscript subscript |',
        toolbar_mode: 'sliding'
      }
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(newVal) {
        this.$emit('input', newVal)
      }
    }
  }
}
</script>

<style></style>
