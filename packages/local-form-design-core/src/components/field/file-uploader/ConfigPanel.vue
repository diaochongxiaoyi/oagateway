<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-06-03 08:22:16
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px">
      <label-editor :schema="currentSchema" />
      <!-- <el-divider>组件配置</el-divider> -->
      <!-- <el-form-item label="文件类型">
        <el-input v-model="currentSchema.componentProps.accept" :placeholder="currentSchema.componentProps.placeholder"></el-input>
      </el-form-item>
      <el-form-item label="最大数量(个)">
        <el-input-number v-model="currentSchema.componentProps.limit"></el-input-number>
      </el-form-item>
      <el-form-item label="最大大小(M)">
        <el-input-number
          v-model="currentSchema.componentProps.maxFileSize"
          controls-position="right"
          :min="1"
          :max="currentSchema.componentProps.maxFileSizelimit"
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
