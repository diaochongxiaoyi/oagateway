<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-18 15:25:20
-->
<template>
  <div style="padding: 16px">
    <el-form :model="rootSchema" label-width="80px">
      <el-form-item label="页面名称">
        <el-input v-model="rootSchema.label"></el-input>
      </el-form-item>
      <el-form-item label="唯一标识">
        <el-input v-model="rootSchema.id" disabled></el-input>
      </el-form-item>

      <el-form-item label="标签位置">
        <el-radio-group v-model="rootSchema.componentProps.labelPosition">
          <el-radio-button label="right">右</el-radio-button>
          <el-radio-button label="left">左</el-radio-button>
          <el-radio-button label="top">上</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="标签宽度">
        <input-size v-model="rootSchema.componentProps.labelWidth"></input-size>
      </el-form-item>
      <el-form-item label="内边距">
        <input-size v-model="rootSchema.componentProps.style.padding"></input-size>
      </el-form-item>
      <el-form-item label="背景颜色">
        <el-color-picker v-model="rootSchema.componentProps.style.background"></el-color-picker>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import InputSize from '../../../../components/extensions/input-size/InputSize.vue'
export default {
  name: 'FormConfig',
  components: { InputSize },
  inject: ['designer', 'pageSchema'],
  computed: {
    rootSchema() {
      console.log(this.pageSchema.schemas[0], 1000000000000000000)
      return this.pageSchema.schemas[0]
    }
  }
}
</script>

<style lang="scss" scoped></style>
