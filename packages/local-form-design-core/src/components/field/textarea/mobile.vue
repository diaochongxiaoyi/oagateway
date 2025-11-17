<!--
 * @Descripttion: H5 对应的多行文本输入组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-19 15:25:59
-->
<template>
  <van-field
    v-model="modelValue"
    type="textarea"
    :label-width="_labelWidth"
    v-bind="schema.componentProps"
    :disabled="fieldDisabled"
    :rules="mobileFinalRules"
    :required="mobileRequired"
  >
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import globalMixins from '../field-global-mixins'
import labelMixins from '../label-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [globalMixins, labelMixins, mobileRulesRquiredMixins],
  props: {
    value: {
      type: [String],
      default: '',
      require: true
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
