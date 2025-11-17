<!--
 * @Descripttion: 流程关联配置
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 16:20:20
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px">
      <label-editor :schema="currentSchema" />
      <el-divider>组件配置</el-divider>
      <el-form-item label="提示语">
        <el-input v-model="currentSchema.componentProps.placeholder"></el-input>
      </el-form-item>
      <el-form-item label="关联表单">
        <el-input
          v-model="currentSchema.componentProps.relatedName"
          :placeholder="currentSchema.componentProps.placeholder"
          @focus="handleFocus"
        ></el-input>
      </el-form-item>
      <el-divider>表单校验</el-divider>
      <rules-editor :schema="currentSchema" />
    </el-form>

    <related-process-dialog ref="related-process-dialog" @result="handleResult" />
  </div>
</template>

<script>
import { trRequestGet } from '@jxcc/tr-plugin-request'
import formDesignApi from '../../../apis/form-design'
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import RulesEditor from '../../extensions/rules-editor/RulesEditor.vue'
import RelatedProcessDialog from './components/RelatedProcessDialog.vue'
export default {
  name: 'ConfigPanel',
  components: { LabelEditor, RulesEditor, RelatedProcessDialog },
  inject: ['designer', 'pageSchema'],
  data() {
    return {
      formList: []
    }
  },
  computed: {
    currentSchema() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    },
    extendData() {
      return this.pageSchema.extendData
    }
  },
  created() {
    // 启用+当前系统+当前业务实体
    this.getFormList()
  },
  methods: {
    getFormList() {
      const params = {
        // 状态
        state: 'enable',
        // 当前系统
        sysId: this.extendData.sysId,
        // 当前业务实体
        organizationId: this.extendData.organizationId
      }
      trRequestGet(formDesignApi.designPageQuery, params).then(res => {
        this.formList = res.result?.rows ?? []
      })
    },
    handleFocus() {
      this.handleChoose()
    },
    handleChoose() {
      this.$refs['related-process-dialog'].show(this.value)
    },
    handleResult(data) {
      this.currentSchema.componentProps.relatedCode = data.code
      this.currentSchema.componentProps.relatedName = data.name
      this.currentSchema.componentProps.sysId = data.sysId
      this.$emit('input', data.code)
    }
  }
}
</script>

<style></style>
