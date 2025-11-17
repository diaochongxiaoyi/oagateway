<!--
 * @Descripttion: 表单设计器操作区域
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-09 10:38:25
-->
<template>
  <el-form v-if="platform == 'PC'" v-bind="rootSchema.componentProps" v-model="formData">
    <drag-main-layout is-root :schemas="rootSchema.children"> </drag-main-layout>
  </el-form>
  <van-form v-else v-bind="rootSchema.componentProps">
    <drag-main-layout is-root :schemas="rootSchema.children"> </drag-main-layout>
  </van-form>
</template>

<script>
import DragMainLayout from '../../DragMainLayout.vue'
export default {
  name: 'MidContent',
  components: {
    DragMainLayout
  },
  inject: ['pageSchema', 'designer'],
  props: {
    rootSchema: {
      type: Object,
      default: () => {},
      require: true
    }
  },
  data() {
    return {
      // TODO:在设计器钟不展示 associated-info组件
      filteredChildren: []
    }
  },
  computed: {
    platform() {
      return this.designer.state.platform
    },
    formData() {
      return this.designer.state.formData
    }
  }
}
</script>

<style lang="scss" scoped></style>
