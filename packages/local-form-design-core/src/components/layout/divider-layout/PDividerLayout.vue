<!--
 * @Descripttion: 布局组件分割线
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 15:23:10
-->
<template>
  <div :style="customStyle">
    <el-divider :content-position="schema.componentProps.contentPosition"> {{ schema.componentProps.content }}</el-divider>
  </div>
</template>

<script>
export default {
  name: 'PDividerLayout',
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
    }
  },
  computed: {
    customStyle() {
      const style = {
        display: 'flex',
        padding: `${this.schema.componentProps.padding}px 0px`
      }
      return style
    }
  }
}
</script>

<style></style>
