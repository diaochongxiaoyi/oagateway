<!--
 * @Descripttion: 单行文本输入配置
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 16:20:20
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px">
      <label-editor :schema="currentSchema" />
      <!-- 系统字段没有组件配置相关 -->
      <template v-if="currentSchema.category != 'SYSTEM'">
        <!-- <el-divider>组件配置</el-divider>
        <el-form-item label="提示语">
          <el-input v-model="currentSchema.componentProps.placeholder"></el-input>
        </el-form-item>
        <el-form-item label="默认值">
          <el-input v-model="currentSchema.componentProps.defaultValue"></el-input>
        </el-form-item>
        <el-form-item label="最大长度">
          <el-input-number v-model="currentSchema.componentProps.maxlength" controls-position="right" :min="1"></el-input-number>
        </el-form-item>
        <el-form-item label="是否只读">
          <el-switch v-model="currentSchema.componentProps.readonly"></el-switch>
        </el-form-item> -->
        <!-- <el-divider>表单校验</el-divider> -->
        <rules-editor :schema="currentSchema" />
      </template>
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import RulesEditor from '../../extensions/rules-editor/RulesEditor.vue'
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
