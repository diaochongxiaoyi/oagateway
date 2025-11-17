<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 14:41:56
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px">
      <el-form-item label="标签名">
        <el-input v-model="currentSchema.fieldName"></el-input>
      </el-form-item>
      <!-- <el-form-item label="唯一标识">
        <el-input v-model="currentSchema.id" disabled></el-input>
      </el-form-item> -->
      <!-- <el-form-item label="文本对齐">
        <el-radio-group v-model="currentSchema.componentProps.textAlign">
          <el-radio-button label="left">左</el-radio-button>
          <el-radio-button label="center">中</el-radio-button>
          <el-radio-button label="right">右</el-radio-button>
        </el-radio-group>
      </el-form-item> -->
      <!-- <el-form-item label="文本颜色">
        <el-color-picker v-model="currentSchema.componentProps.color"></el-color-picker>
      </el-form-item>
      <el-form-item label="标题背景">
        <el-color-picker v-model="currentSchema.componentProps.background"></el-color-picker>
      </el-form-item>
      <el-form-item label="行高">
        <input-size v-model="currentSchema.componentProps.lineHeight"></input-size>
      </el-form-item> -->
      <el-form-item label="字体大小">
        <input-size v-model="currentSchema.componentProps.fontSize"></input-size>
      </el-form-item>
      <el-form-item label="字体粗细">
        <el-slider v-model="currentSchema.componentProps.fontWeight" :min="100" :max="1000" :step="100"></el-slider>
      </el-form-item>
      <!-- <el-form-item label="字体粗细">
        <el-slider v-model="currentSchema.componentProps.fontWeight" :min="100" :max="1000" :step="100"></el-slider>
      </el-form-item> -->
      <!-- <el-form-item label="水平内边距">
        <el-slider v-model="currentSchema.componentProps.padding"></el-slider>
      </el-form-item> -->
    </el-form>
  </div>
</template>

<script>
import InputSize from '../../extensions/input-size/InputSize.vue'
export default {
  name: 'ConfigPanel',
  components: { InputSize },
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
