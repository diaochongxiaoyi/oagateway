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
      <el-form-item label="页面地址">
        <el-input v-model="currentSchema.componentProps.url" placeholder="地址以http://或https://开头"></el-input>
      </el-form-item>
      <el-form-item label="高度">
        <input-size v-model="currentSchema.componentProps.style.height"></input-size>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import InputSize from '../../extensions/input-size/InputSize.vue'
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
export default {
  name: 'ConfigPanel',
  components: { InputSize, LabelEditor },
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
