<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 14:05:10
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px">
      <el-form-item label="标签名">
        <el-input v-model="currentSchema.name" disabled></el-input>
      </el-form-item>
      <el-form-item label="唯一标识">
        <el-input v-model="currentSchema.id" disabled></el-input>
      </el-form-item>
      <!-- <el-divider>组件配置</el-divider>
      <el-form-item label="删除动作">
        <el-switch v-model="currentSchema.componentProps.hasDel"></el-switch>
      </el-form-item>
      <el-form-item label="新增动作">
        <el-switch v-model="currentSchema.componentProps.hasAdd"></el-switch>
      </el-form-item>
      <el-form-item label="新增文字">
        <el-input v-model="currentSchema.componentProps.addText"></el-input>
      </el-form-item> -->
    </el-form>
  </div>
</template>

<script>
export default {
  name: 'ConfigPanel',
  inject: ['designer'],
  computed: {
    currentSchema() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  }
}
</script>

<style></style>
