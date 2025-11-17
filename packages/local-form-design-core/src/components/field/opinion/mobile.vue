<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-06-03 08:22:16
-->
<template>
  <van-field
    v-model="modelValue"
    type="textarea"
    :label-width="_labelWidth"
    v-bind="schema.componentProps"
    :required="mobileRequired"
    :disabled="fieldDisabled"
    readonly
  >
    <!-- 
      :rules="mobileFinalRules" 
      这个属性移除，移动端需要进行页面跳转，第一个页面不需要进行验证，而是在第二个同步这个数据即可
    -->
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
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
  },
  mounted() {
    if (this.schema.componentProps.defaultValue) {
      this.modelValue = this.schema.componentProps.defaultValue
    }
  }
}
</script>

<style></style>
