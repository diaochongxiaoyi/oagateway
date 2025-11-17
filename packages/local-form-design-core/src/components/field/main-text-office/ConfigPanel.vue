<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: GuangyuanTang 254202042@qq.com
 * @Date: 2024-02-06 14:07:23
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentNode" label-width="100px">
      <label-editor :schema="currentNode" />
      <el-divider>组件配置</el-divider>
      <el-form-item label="最大大小(M)">
        <el-input-number v-model="currentNode.componentProps.maxFileSize" controls-position="right" :min="1"></el-input-number>
      </el-form-item>
      <el-form-item label="多人编辑方式">
        <el-radio-group v-model="currentNode.allowCoEdit">
          <div><el-radio :label="false">不允许多人同时编辑</el-radio></div>
          <div><el-radio :label="true">允许多人同时编辑</el-radio></div>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="正文文件格式">
        <el-radio-group v-model="currentNode.componentProps.accept" @change="handleAcceptChange">
          <el-radio label="word">文档</el-radio>
          <el-radio label="excel">表格</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-divider>表单校验</el-divider>
      <rules-editor :schema="currentNode" />
      <el-divider>模板配置</el-divider>
      <el-form-item label="正文模板">
        <tr-office-uploader
          ref="mainTextTempRef"
          v-model="currentNode.mainTextTemplates"
          :main-text-type="currentNode.componentProps.accept"
          :accept="accept"
        />
      </el-form-item>
      <el-form-item label="套红模板">
        <!-- 套红模板只能接受word文件 -->
        <tr-office-uploader
          ref="setOfRedRef"
          v-model="currentNode.setOfRedTemplates"
          uploader-type="setOfRed"
          :main-text-type="currentNode.componentProps.accept"
          :accept="accept"
        />
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
import RulesEditor from '../../extensions/rules-editor/RulesEditor.vue'
import { TrOfficeUploader } from '../../extensions/TrOfficeUploader'
export default {
  name: 'ConfigPanel',
  components: { LabelEditor, RulesEditor, TrOfficeUploader },
  inject: ['designer'],
  data() {
    return {
      accept: '.doc,.docx'
    }
  },
  computed: {
    currentNode() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  },
  methods: {
    handleAcceptChange(curAccept) {
      if (curAccept === 'excel') {
        this.accept = '.xls,.xlsx'
        this.$refs.setOfRedRef.clearFiles()
        this.$refs.mainTextTempRef.clearFiles()
      } else {
        this.accept = '.doc,.docx'
      }
    }
  }
}
</script>

<style></style>
