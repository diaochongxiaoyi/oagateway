<!--
 * @Descripttion: 卡片布局组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-16 16:33:16
-->
<template>
  <card-title :title="schema.fieldName" :custom-style="customStyle">
    <drag-box-layout :schemas="schema.children" />
  </card-title>
</template>

<script>
import CardTitle from './CardTitle.vue'
import DragBoxLayout from '../../../designer/components/DragBoxLayout.vue'
export default {
  name: 'pc',
  components: { CardTitle, DragBoxLayout },
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
    }
  },
  computed: {
    customStyle() {
      return {
        fontSize: this.schema.componentProps.fontSize,
        color: this.schema.componentProps.labelColor
      }
    }
  }
}
</script>

<style lang="scss" scoped></style>
