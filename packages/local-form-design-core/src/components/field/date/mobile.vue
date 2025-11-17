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
      :placeholder="placeholder"
      :value="displayValue"
      :disabled="fieldDisabled"
      :rules="mobileFinalRules"
      :required="mobileRequired"
      @click="handleClick"
    >
      <template #label>
        <slot name="label"></slot>
      </template>
    </van-field>
    <van-popup v-model="showPicker" position="bottom">
      <van-datetime-picker
        v-model="currentDate"
        :type="compatType"
        :formatter="pickerFormatter"
        @confirm="onConfirm"
        @cancel="showPicker = false"
      />
    </van-popup>
  </div>
</template>

<script>
import labelMixins from '../label-mixins'
import modelMixins from '../model-mixins'
import globalMixins from '../field-global-mixins'
import { formatDate } from '../../../utils/common'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [modelMixins, labelMixins, globalMixins, mobileRulesRquiredMixins],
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
    // date| 年月日
    // time|时间（小时和分钟）
    // year-month|年月
    // month-day|月日
    // datehour|年月日小时
    // datetime| 年月日和小时、分钟
    compatType() {
      // TODO 缺少年选择  年月日时分秒选择 需要兼容
      const type = this.schema.componentProps.type
      const format = this.schema.componentProps.format
      if (type == 'year' || type == 'month') {
        return 'year-month'
      } else if (type == 'date') {
        return 'date'
      } else if (type == 'datetime' && format == 'yyyy-MM-dd HH') {
        return 'datehour'
      } else if (type == 'datetime' && format == 'yyyy-MM-dd HH:mm') {
        return 'datetime'
      } else if (type == 'datetime' && format == 'yyyy-MM-dd HH:mm:ss') {
        return 'datetime'
      } else {
        return 'date'
      }
    },
    displayValue() {
      return formatDate(this.value, this.schema.componentProps.format)
    }
  },
  methods: {
    pickerFormatter(type, val) {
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
    onConfirm(value) {
      this.$emit('input', value.getTime())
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
