<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-06 13:10:48
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px">
      <label-editor :schema="currentSchema" />
      <el-divider>组件配置</el-divider>
      <el-form-item label="提示语">
        <el-input v-model="currentSchema.componentProps.placeholder"></el-input>
      </el-form-item>
      <combining-editor :schema="currentSchema" />
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import CombiningEditor from '../../extensions/combining-editor/CombiningEditor.vue'
export default {
  name: 'ConfigPanel',
  components: { LabelEditor, CombiningEditor },
  inject: ['designer', 'pageSchema'],
  data() {
    return {}
  },
  computed: {
    currentSchema() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  }
}
</script>

<style></style>
