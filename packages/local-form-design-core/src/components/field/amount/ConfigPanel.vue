<!--
 * @Descripttion: 单行文本输入配置
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 16:20:20
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px" label-position="left">
      <label-editor :schema="currentSchema" />
      <el-divider>组件配置</el-divider>
      <el-form-item label="提示语">
        <el-input v-model="currentSchema.componentProps.placeholder"></el-input>
      </el-form-item>
      <el-form-item label="最大值">
        <el-input-number
          v-model="currentSchema.componentProps.max"
          :max="10000000000"
          :min="-10000000000"
          controls-position="right"
        ></el-input-number>
      </el-form-item>
      <el-form-item label="最小值">
        <el-input-number
          v-model="currentSchema.componentProps.min"
          :max="10000000000"
          :min="-10000000000"
          controls-position="right"
        ></el-input-number>
      </el-form-item>
      <el-form-item label="小数位">
        <el-input-number v-model="currentSchema.componentProps.precision" controls-position="right" :min="0" :max="2"></el-input-number>
      </el-form-item>
      <el-form-item label="金额大写">
        <el-switch v-model="currentSchema.componentProps.rmbUpperCase"></el-switch>
      </el-form-item>
      <el-form-item label="金额千分位">
        <el-switch v-model="currentSchema.componentProps.controlThousands"></el-switch>
      </el-form-item>
      <el-form-item label="默认值">
        <el-input-number v-model="currentSchema.componentProps.defaultValue" controls-position="right"></el-input-number>
      </el-form-item>
      <el-form-item label="是否只读">
        <el-switch v-model="currentSchema.componentProps.readonly"></el-switch>
      </el-form-item>
      <el-divider>表单校验</el-divider>
      <rules-editor :schema="currentSchema" />
    </el-form>
  </div>
</template>

<script>
import RulesEditor from '../../extensions/rules-editor/RulesEditor.vue'
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
export default {
  name: 'ConfigPanel',
  components: { RulesEditor, LabelEditor },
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
