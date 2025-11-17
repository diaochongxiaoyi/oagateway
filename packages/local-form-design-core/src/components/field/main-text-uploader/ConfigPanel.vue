<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-15 15:59:54
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentNode" label-width="100px">
      <label-editor :schema="currentNode" />
      <el-divider>组件配置</el-divider>
      <el-form-item label="最大大小(M)">
        <el-input-number
          v-model="currentNode.componentProps.maxFileSize"
          controls-position="right"
          :max="currentNode.componentProps.maxFileSizelimit"
          :min="1"
        ></el-input-number>
      </el-form-item>
      <el-divider>表单校验</el-divider>
      <rules-editor :schema="currentNode" />
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import RulesEditor from '../../extensions/rules-editor/RulesEditor.vue'

export default {
  name: 'ConfigPanel',
  components: { LabelEditor, RulesEditor },
  inject: ['designer'],
  data() {
    return {}
  },
  computed: {
    currentNode() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  },
  methods: {}
}
</script>

<style></style>
