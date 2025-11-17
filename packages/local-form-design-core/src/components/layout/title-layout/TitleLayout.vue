<!--
 * @Descripttion: 布局组件 标题
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 14:39:02
-->
<template>
  <div :style="customStyle">
    {{ schema.fieldName }}
  </div>
</template>

<script>
export default {
  name: 'TitleLayout',
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
    }
  },
  computed: {
    customStyle() {
      const style = Object.assign({}, this.schema.componentProps)
      style.padding = `0px ${style.padding}px`
      style.minHeight = style.lineHeight
      console.log('style', style)
      return style
    }
  }
}
</script>

<style></style>
