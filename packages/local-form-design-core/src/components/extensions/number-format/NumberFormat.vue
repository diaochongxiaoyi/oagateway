<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-11 16:01:41
-->
<template>
  <input
    v-number-control="config"
    type="text"
    autocomplete="off"
    :value="maskedValue"
    :readonly="readonly"
    :disabled="disabled"
    :class="[customClass]"
    @change="handleChange"
    @input="handleInput"
    @blur="handleBlur"
  />
</template>

<script>
import NumberFormat from './number-format'
import directive from './directive'
import defaultOptions from './options'
import { cloneDeep } from './core'
const options = cloneDeep(defaultOptions)
export default {
  name: 'NumberFormat',
  directives: {
    'number-control': directive
  },
  props: {
    value: {
      type: [String, Number],
      require: true,
      default: ''
    },
    // 空值
    nullValue: {
      type: [Number, String],
      default: options.nullValue
    },
    // 是否返回带格式数据
    masked: {
      type: Boolean,
      default: false
    },
    //只读
    readonly: {
      type: Boolean,
      default: false
    },
    //禁用
    disabled: {
      type: Boolean,
      default: false
    },
    reverseFill: {
      type: Boolean,
      default: options.reverseFill
    },
    prefill: {
      type: Boolean,
      default: options.prefill
    },
    // 精度
    precision: {
      type: Number,
      default: () => options.precision
    },
    minimumFractionDigits: {
      type: Number,
      default: () => options.minimumFractionDigits
    },
    // 小数分隔符
    decimal: {
      type: String,
      default: () => options.decimal
    },
    // 最小值
    min: {
      type: Number,
      default: () => options.min
    },
    // 最大值
    max: {
      type: Number,
      default: () => options.max
    },
    // 分隔符
    separator: {
      type: String,
      default: () => options.separator
    },
    // 前缀
    prefix: {
      type: String,
      default: () => options.prefix
    },
    //后缀
    suffix: {
      type: String,
      default: () => options.suffix
    },
    // 自定义class
    customClass: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      formatNumber: null,
      maskedValue: '',
      unmaskedValue: '',
      canEmit: false
    }
  },
  computed: {
    config() {
      return {
        // 前缀
        prefix: this.prefix,
        // 后缀
        suffix: this.suffix,
        // 分隔符
        separator: this.separator,
        // 小数分隔符号
        decimal: this.decimal,
        // 小数精度
        precision: this.precision,
        // 最小分数位数
        minimumFractionDigits: this.minimumFractionDigits,
        // 预填充
        prefill: this.prefill,
        // 反向填充
        reverseFill: this.reverseFill,
        // 最小值
        min: this.min,
        // 最大值
        max: this.max,
        // 空值
        nullValue: this.nullValue
      }
    },
    emittedValue() {
      if (this.masked) {
        return this.formatNumber.format(this.maskedValue)
      }
      return this.unmaskedValue
    }
  },
  watch: {
    value: {
      handler: function (nVal, oVal) {
        // console.log('nVal', nVal)
        const formatNumber = new NumberFormat(this.config)
        const number = formatNumber.format(nVal)
        if (number !== this.maskedValue) {
          this.maskedValue = number
        }
      },
      immediate: true
    },
    config: {
      handler(nVal, oVal) {
        this.formatNumber = new NumberFormat(this.config)
      }
    }
  },
  created() {
    // console.log('this.config', this.config)
    this.formatNumber = new NumberFormat(this.config)
  },
  methods: {
    handleInput(event) {
      const { target } = event
      this.maskedValue = target.value
      this.unmaskedValue = target.unmasked
      console.log('this.maskedValue', this.maskedValue)
      console.log('this.unmaskedValue', this.unmaskedValue)
      this.$emit('input', this.emittedValue)
    },
    handleChange() {
      this.$emit('input', this.emittedValue)
    },
    handleBlur() {
      //this.handleChange()
    }
  }
}
</script>

<style lang="scss" scoped></style>
