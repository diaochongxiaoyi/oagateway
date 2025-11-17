<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-06-19 10:22:55
-->
<template>
  <van-field
    v-model="modelValue"
    :label-width="_labelWidth"
    v-bind="schema.componentProps"
    :rules="mobileFinalRules"
    :required="mobileRequired"
    :disabled="fieldDisabled"
  >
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
