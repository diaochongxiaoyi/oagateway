<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-26 09:22:33
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px" label-position="left">
      <label-editor :schema="currentSchema" />
      <el-divider>组件配置</el-divider>
      <el-form-item label="样式设置">
        <!-- 展示类型  开关类型 switch 复选框 checkbox -->
        <el-radio-group v-model="currentSchema.componentProps.displayType">
          <el-radio-button label="switch">开关</el-radio-button>
          <el-radio-button label="checkbox">复选框</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="提示语">
        <el-input v-model="currentSchema.componentProps.placeholder"></el-input>
      </el-form-item>
      <el-form-item label="默认值">
        <el-switch v-model="currentSchema.componentProps.defaultValue"></el-switch>
      </el-form-item>
      <!-- 字段联动 -->
      <field-relation :schema="currentSchema" :custom-options="options" />
      <el-form-item label="是否只读">
        <el-switch v-model="currentSchema.componentProps.readonly"></el-switch>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import FieldRelation from '../../extensions/field-relation/FieldRelation.vue'
export default {
  name: 'ConfigPanel',
  components: { LabelEditor, FieldRelation },
  inject: ['designer'],
  data() {
    return {
      // 字段联动配置
      options: [
        {
          label: '开启',
          value: true
        },
        {
          label: '关闭',
          value: false
        }
      ]
    }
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
