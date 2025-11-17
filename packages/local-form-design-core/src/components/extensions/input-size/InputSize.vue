<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-18 15:41:56
-->
<template>
  <el-input-number v-model="size" type="number" :min="min" :max="max" controls-position="right" placeholder="请输入" @change="handleChange">
  </el-input-number>
</template>

<script>
export default {
  name: 'InputSize',
  props: {
    value: {
      require: true,
      type: [String, Number],
      default: null
    },
    min: {
      type: Number,
      default: 0
    },
    max: {
      type: Number,
      default: 999
    }
  },
  data() {
    return {
      size: null,
      unit: 'px'
    }
  },
  watch: {
    value: {
      handler: function (val, oldVal) {
        const num = parseFloat(val)
        // 传入值为空或不正常时
        if (!num) {
          this.size = null
          return
        }
        this.size = String(num)
        this.unit = val.substring(this.size.length)
      },
      immediate: true
    }
  },
  methods: {
    handleChange(e) {
      this.$emit('input', this.size ? `${this.size}${this.unit}` : undefined)
    }
  }
}
</script>

<style></style>
