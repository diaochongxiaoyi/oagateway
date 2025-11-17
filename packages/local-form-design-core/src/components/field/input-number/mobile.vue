<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-26 09:07:23
-->
<template>
  <van-field
    v-model="modelValue"
    :label-width="_labelWidth"
    v-bind="schema.componentProps"
    type="number"
    :disabled="fieldDisabled"
    :rules="mobileFinalRules"
    :required="mobileRequired"
  >
    <template #label>
      <slot name="label"></slot>
    </template>
    <template #input>
      <number-format
        v-model="modelValue"
        :disabled="fieldDisabled"
        v-bind="schema.componentProps"
        custom-class="van-field__control"
      ></number-format>
    </template>
  </van-field>
</template>

<script>
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import NumberFormat from '../../extensions/number-format/NumberFormat.vue'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  components: { NumberFormat },
  mixins: [globalMixins, labelMixins, mobileRulesRquiredMixins],
  props: {
    value: {
      type: [String, Number],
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
  created() {
    this.modelValue = this.schema.componentProps.defaultValue
  }
}
</script>

<style></style>
