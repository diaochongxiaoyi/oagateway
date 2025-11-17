<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 16:18:00
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px" label-position="left">
      <label-editor :schema="currentSchema" />
      <el-divider>组件配置</el-divider>
      <el-form-item label="提示语">
        <el-input v-model="currentSchema.componentProps.placeholder"></el-input>
      </el-form-item>
      <el-form-item label="保留小数位">
        <el-input-number v-model="currentSchema.componentProps.precision" :min="0"></el-input-number>
      </el-form-item>
      <el-form-item label="公式配置">
        <el-button @click="handleFormulaSetting">设置公式</el-button>
      </el-form-item>
    </el-form>
    <calculate-edit-dialog ref="calculate-edit-dialog" :schema="currentSchema" @confirm="handleFormulaConfirm" />
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import CalculateEditDialog from './components/CalculateEditDialog.vue'
export default {
  name: 'ConfigPanel',
  components: { LabelEditor, CalculateEditDialog },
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
  methods: {
    handleFormulaSetting() {
      this.$refs['calculate-edit-dialog'].show()
    },
    handleFormulaConfirm(formula) {
      this.currentSchema.componentProps.formula = formula
    }
  }
}
</script>

<style></style>
