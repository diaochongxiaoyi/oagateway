<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 15:25:59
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
      <el-form-item label="文本内容">
        <el-input v-model="currentSchema.componentProps.content"></el-input>
      </el-form-item>
      <el-form-item label="文本位置">
        <el-radio-group v-model="currentSchema.componentProps.contentPosition">
          <el-radio-button label="left">右</el-radio-button>
          <el-radio-button label="center">中</el-radio-button>
          <el-radio-button label="right">右</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="上下边距">
        <el-slider v-model="currentSchema.componentProps.padding"></el-slider>
      </el-form-item>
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
