<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-14 17:14:37
-->
<template>
  <el-dialog title="设置列宽" :visible.sync="visible" width="30%">
    <el-input v-model="width"></el-input>
    <span slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" @click="confirm">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'ColWidthSettingDialog',
  data() {
    return {
      visible: false,
      width: '',
      currentTh: null
    }
  },
  methods: {
    show(currentTh) {
      this.visible = true
      this.currentTh = currentTh
      this.width = currentTh.componentProps.width
    },
    confirm() {
      this.currentTh.componentProps.width = this.width
      this.visible = false
    }
  }
}
</script>

<style></style>
