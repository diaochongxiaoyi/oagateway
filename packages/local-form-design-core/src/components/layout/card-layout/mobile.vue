<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 14:15:50
-->
<template>
  <van-collapse v-model="activeNames">
    <van-collapse-item name="c">
      <template #title>
        <div :style="customStyle">{{ schema.fieldName }}</div>
      </template>
      <drag-box-layout :schemas="schema.children" />
    </van-collapse-item>
  </van-collapse>
</template>

<script>
import DragBoxLayout from '../../../designer/components/DragBoxLayout.vue'
export default {
  name: 'mobile',
  components: { DragBoxLayout },
  props: {
    schema: {
      type: Object,
      default: () => {},
      require: true
    }
  },
  data() {
    return {
      activeNames: ['c']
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

<style></style>
