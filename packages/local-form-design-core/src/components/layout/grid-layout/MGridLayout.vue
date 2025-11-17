<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-02 15:51:20
-->
<template>
  <van-row v-bind="componentProps">
    <van-col v-for="(item, index) in schema.children" :key="index" v-bind="compatVanCol(item.componentProps)">
      <drag-box-layout :schemas="item.children" />
    </van-col>
  </van-row>
</template>

<script>
import DragBoxLayout from '../../..//designer/components/DragBoxLayout.vue'
export default {
  name: 'MGridLayout',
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
  },
  methods: {
    // 兼容H5布局 格栅布局
    compatVanCol(props) {
      return { ...props, span: 24 }
    }
  }
}
</script>

<style></style>
