<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-15 15:59:54
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px">
      <label-editor :schema="currentSchema" />
      <!-- <el-divider>组件配置</el-divider> -->
      <el-form-item label="文件类型">
        <el-input v-model="currentSchema.componentProps.accept"></el-input>
      </el-form-item>
      <!-- <el-form-item label="最大数量(个)">
        <el-input-number v-model="currentSchema.componentProps.limit"></el-input-number>
      </el-form-item>
      <el-form-item label="最大大小(M)">
        <el-input-number
          v-model="currentSchema.componentProps.maxFileSize"
          :max="currentSchema.componentProps.maxFileSizelimit"
          controls-position="right"
          :min="1"
        ></el-input-number>
      </el-form-item> -->
      <!-- <el-divider>表单校验</el-divider> -->
      <rules-editor :schema="currentSchema" />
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
    currentSchema() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  },
  methods: {}
}
</script>

<style></style>
