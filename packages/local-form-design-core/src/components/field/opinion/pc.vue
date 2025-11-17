<!--
 * @Descripttion: 意见栏
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-06 10:16:51
-->
<template>
  <el-input v-model="modelValue" type="textarea" v-bind="$attrs" readonly></el-input>
</template>

<script>
export default {
  name: 'pc',
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    },
    value: {
      type: [String, Array, Number, Object, Boolean],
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
