<!--
 * @Descripttion:  移动端级联选择 目前还有问题需要参考 area组件修改
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-16 13:16:40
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
      @click="handleClick"
    >
      <template #label>
        <slot name="label"></slot>
      </template>
    </van-field>
    <van-popup v-model="showPicker" position="bottom">
      <van-picker value-key="label" show-toolbar :columns="options" @confirm="handleConfirm" @cancel="showPicker = false" />
    </van-popup>
  </div>
</template>

<script>
import labelMixins from '../label-mixins'
import { trRequestPost } from '@jxcc/tr-plugin-request'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'
import globalMixins from '../field-global-mixins'

export default {
  name: 'mobile',
  mixins: [labelMixins, globalMixins, mobileRulesRquiredMixins],
  props: {
    value: {
      type: [String, Number],
      default: null,
      require: true
    },
    schema: {
      type: Object,
      require: true,
      default: () => {}
    }
  },
  data() {
    return {
      showPicker: false,
      modelValue: null,
      options: [],
      props: { label: 'label', value: 'value', children: 'children' }
    }
  },
  mounted() {
    if (this.schema.componentProps.dataSource == 'CUSTOME') {
      // 自定义
      this.props = { label: 'label', value: 'value', children: 'children' }
      this.options = this.schema.componentProps.options
    } else {
      this.props = {
        label: this.schema.componentProps.apiLabelKey,
        value: this.schema.componentProps.apiValueKey,
        children: this.schema.componentProps.apiChildrenKey
      }
      this.getInterfaceData()
    }
  },
  methods: {
    getInterfaceData() {
      const id = this.schema.componentProps.apiId
      const apiLabelKey = this.schema.componentProps.apiLabelKey
      const apiValueKey = this.schema.componentProps.apiValueKey
      if (id && apiLabelKey && apiValueKey) {
        trRequestPost('/gateway/interface/internal/post', { id, sysCode: 'workFlowSystem' }).then(res => {
          this.options = res.result?.content ?? []
        })
      }
    },
    handleConfirm(value) {
      console.log('handleConfirm  cascader ==>', value)
      this.$emit('input', value)
      this.modelValue = value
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
