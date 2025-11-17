<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 09:42:26
-->
<template>
  <div>
    <van-field
      :label-width="_labelWidth"
      readonly
      clickable
      :value="displayValue"
      :placeholder="placeholder"
      :disabled="fieldDisabled"
      :rules="mobileFinalRules"
      :required="mobileRequired"
      @click="handleClick"
    >
      <template #label>
        <slot name="label"></slot>
      </template>
    </van-field>
    <van-calendar v-model="showPicker" type="range" @confirm="onConfirm" />
  </div>
</template>

<script>
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import { formatDate } from '../../../utils/common'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'
export default {
  name: 'mobile',
  mixins: [labelMixins, globalMixins, mobileRulesRquiredMixins],
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    },
    value: {
      type: [String],
      default: '',
      require: true
    }
  },
  data() {
    return {
      showPicker: false,
      currentDate: new Date()
    }
  },
  computed: {
    placeholder() {
      return this.schema.componentProps.placeholder
    },
    required() {
      return this.schema.componentProps.required
    },
    displayValue() {
      if (this.value && this.value.length) {
        const date = this.value.split(',')
        return `${formatDate(Number(date[0]), this.schema.componentProps.format)}/${formatDate(
          Number(date[1]),
          this.schema.componentProps.format
        )}`
      }
      return ''
    }
  },
  methods: {
    formatter(type, val) {
      if (type === 'year') {
        return `${val}年`
      } else if (type === 'month') {
        return `${val}月`
      } else if (type === 'day') {
        return `${val}日`
      } else if (type === 'hour') {
        return `${val}时`
      } else if (type === 'minute') {
        return `${val}分`
      }
      return val
    },
    onConfirm(date) {
      const [start, end] = date
      const value = [start.getTime(), end.getTime()].join(',')
      this.$emit('input', value)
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
