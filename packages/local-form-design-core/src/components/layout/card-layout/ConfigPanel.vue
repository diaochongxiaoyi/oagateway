<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-24 11:15:18
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentNode" label-width="100px">
      <el-form-item label="标签名">
        <el-input v-model="currentNode.fieldName"></el-input>
      </el-form-item>
      <el-form-item label="唯一标识">
        <el-input v-model="currentNode.id" disabled></el-input>
      </el-form-item>
      <el-form-item label="标签颜色">
        <el-color-picker v-model="currentNode.componentProps.labelColor"></el-color-picker>
      </el-form-item>
      <el-form-item label="标签字体">
        <input-size v-model="currentNode.componentProps.fontSize"></input-size>
      </el-form-item>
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
    currentNode() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  },
  methods: {}
}
</script>

<style></style>
