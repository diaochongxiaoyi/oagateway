<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-23 14:24:52
-->
<template>
  <div :class="['el-input', 'el-input--mini', fieldDisabled ? 'is-disabled' : '']">
    <number-format
      v-model="modelValue"
      custom-class="el-input__inner"
      v-bind="numberProps"
      :disabled="fieldDisabled"
      @input="handleInput"
    ></number-format>
    <!-- 中文大写 -->
    <div v-if="showRmbUpperCase">{{ modelValueUpperCase }}</div>
  </div>
</template>

<script>
import NumberFormat from '../../extensions/number-format/NumberFormat.vue'
import { rmbUpperCase } from '../../../../../tr-utils'
import globalMixins from '../field-global-mixins'
export default {
  name: 'Pc',
  components: { NumberFormat },
  mixins: [globalMixins],
  props: {
    value: {
      type: [String, Number],
      default: '',
      require: true
    }
  },
  data() {
    return {
      modelValueUpperCase: ''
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
    },
    // 是否展示中文大写
    showRmbUpperCase() {
      return this.schema.componentProps.rmbUpperCase
    },
    numberProps() {
      const componentProps = Object.assign({}, this.schema.componentProps)
      if (componentProps.controlThousands) {
        componentProps.separator = ','
      } else {
        componentProps.separator = ''
      }
      return componentProps
    }
  },
  methods: {
    handleInput(nVal) {
      this.modelValueUpperCase = rmbUpperCase(Number(nVal))
    }
  }
}
</script>

<style></style>
