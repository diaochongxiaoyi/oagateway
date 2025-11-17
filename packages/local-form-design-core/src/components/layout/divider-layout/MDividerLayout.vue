<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 15:24:27
-->
<template>
  <div :style="customStyle">
    <van-divider v-bind="schema.componentProps">{{ schema.componentProps.content }}</van-divider>
  </div>
</template>

<script>
export default {
  name: 'MDividerLayout',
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
        padding: `${this.schema.componentProps.padding}px 0px`
      }
      return style
    }
  }
}
</script>

<style></style>
