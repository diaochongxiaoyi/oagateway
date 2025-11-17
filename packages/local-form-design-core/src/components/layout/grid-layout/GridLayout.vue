<!--
 * @Descripttion: 格栅布局
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-18 00:29:15
-->
<template>
  <el-row v-bind="componentProps" style="display: flex; flex-wrap: wrap">
    <el-col v-for="(item, index) in schema.children" :key="index" v-bind="item.componentProps">
      <drag-box-layout :schemas="item.children" />
    </el-col>
  </el-row>
</template>

<script>
import DragBoxLayout from '../../..//designer/components/DragBoxLayout.vue'
export default {
  name: 'GridLayout',
  components: { DragBoxLayout },
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
    }
  },
  computed: {
    componentProps() {
      return this.schema.componentProps
    }
  }
}
</script>

<style lang="scss" scoped></style>
