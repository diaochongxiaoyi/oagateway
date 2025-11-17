<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-26 09:33:01
-->
<template>
  <div>
    <van-field
      :label-width="_labelWidth"
      readonly
      clickable
      :value="modelValue"
      v-bind="schema.componentProps"
      :rules="mobileFinalRules"
      :required="mobileRequired"
      :disabled="fieldDisabled"
      @click="handleClick"
    >
      <template #label>
        <slot name="label"></slot>
      </template>
    </van-field>
    <van-popup v-model="showPicker" position="bottom">
      <van-picker show-toolbar value-key="label" :columns="options" @confirm="handleConfirm" @cancel="showPicker = false" />
    </van-popup>
  </div>
</template>

<script>
// import modelMixins from '../model-mixins'
import labelMixins from '../label-mixins'
import dataSourceMixins from '../data-source-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'
import globalMixins from '../field-global-mixins'
import mobilePickerMixins from '../mobile-picker-mixins.js'
export default {
  name: 'mobile',
  mixins: [mobilePickerMixins, globalMixins, labelMixins, dataSourceMixins, mobileRulesRquiredMixins],
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    }
  },
  data() {
    return {
      showPicker: false,
      modelValue: null
    }
  },
  methods: {
    handleConfirm(value) {
      console.log('handle mobile select confirm = ', value)
      this._handleChange(value.value)
      this.showPicker = false
    },
    handleClick() {
      if (!this.fieldDisabled) {
        this.showPicker = true
      }
    }
  }
}
</script>

<style></style>
