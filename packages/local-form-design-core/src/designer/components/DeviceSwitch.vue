<!--
 * @Descripttion: PC/H5模式切换组件 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-02 16:07:26
-->
<template>
  <el-radio-group :value="platform" @input="handleInput">
    <el-radio-button label="PC"><i class="el-icon-monitor"></i></el-radio-button>
    <!-- <el-radio-button label="H5"><i class="el-icon-mobile"></i></el-radio-button> -->
  </el-radio-group>
</template>

<script>
export default {
  name: 'DeviceSwitch',
  props: {
    platform: {
      type: String,
      default: null,
      require: true
    }
  },
  methods: {
    handleInput(e) {
      this.$emit('change', e)
    }
  }
}
</script>

<style></style>
