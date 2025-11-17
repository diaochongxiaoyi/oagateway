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
      <!-- <el-divider>组件配置</el-divider> -->
      <!-- <el-form-item label="提示语">
        <el-input v-model="currentSchema.componentProps.placeholder"></el-input>
      </el-form-item>
      <el-form-item label="最大长度">
        <el-input-number v-model="currentSchema.componentProps.maxlength" controls-position="right" :min="1"></el-input-number>
      </el-form-item>
      <el-form-item label="选项来源">
        <el-radio-group v-model="currentSchema.componentProps.dataSource">
          <el-radio-button label="CUSTOME">自定义</el-radio-button>
          <el-radio-button label="INTERFACE">数据接口</el-radio-button>
        </el-radio-group>
      </el-form-item> -->
      <!-- 选项管理 -->
      <template v-if="currentSchema.componentProps.dataSource == 'CUSTOME'">
        <options-editor v-model="currentSchema.componentProps.options" />
      </template>
      <template v-if="currentSchema.componentProps.dataSource == 'INTERFACE'">
        <data-source-editor :schema="currentSchema" />
      </template>
      <div style="height: 10px"></div>
      <el-form-item label="是否多选">
        <el-switch v-model="currentSchema.componentProps.multiple"></el-switch>
      </el-form-item>
      <!-- 字段联动 -->
      <!-- <field-relation v-if="!currentSchema.componentProps.multiple" style="margin-top: 16px" :schema="currentSchema" /> -->
      <!-- <el-divider>表单校验</el-divider> -->
      <rules-editor :schema="currentSchema" />
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import OptionsEditor from '../../extensions/options-editor/OptionsEditor.vue'
import RulesEditor from '../../extensions/rules-editor/RulesEditor.vue'
import DataSourceEditor from '../../extensions/data-source-editor/DataSourceEditor.vue'
import FieldRelation from '../../extensions/field-relation/FieldRelation.vue'
export default {
  name: 'ConfigPanel',
  components: { OptionsEditor, LabelEditor, RulesEditor, DataSourceEditor, FieldRelation },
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
    handleLinkage() {
      this.$message.warning('字段联动晚点再搞,统一提一个字段联动bug,谢谢')
    }
  }
}
</script>

<style></style>
