<!--
 * @Descripttion: 单选组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-10 16:20:20
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px" label-position="left">
      <label-editor :schema="currentSchema" />
      <el-divider>组件配置</el-divider>
      <el-form-item label="链接文本">
        <el-input v-model="currentSchema.componentProps.text"></el-input>
      </el-form-item>
      <el-form-item label="链接地址">
        <el-input v-model="currentSchema.componentProps.href" placeholder="地址以http://或https://开头"></el-input>
      </el-form-item>
      <el-form-item label="打开方式">
        <el-radio-group v-model="currentSchema.componentProps.target">
          <el-radio-button label="_self">当前页</el-radio-button>
          <el-radio-button label="_blank">新页面</el-radio-button>
        </el-radio-group>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import LabelEditor from '../../extensions/label-editor/LabelEditor.vue'
export default {
  name: 'ConfigPanel',
  components: { LabelEditor },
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
