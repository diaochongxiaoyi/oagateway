<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: GuangyuanTang 254202042@qq.com
 * @Date: 2024-02-05 14:50:42
-->
<template>
  <el-dialog title="模板预览" :visible.sync="visible" width="100%" top="10px" fullscreen @close="close">
    <div style="height: 800px">
      <tr-only-office v-if="data" :doc-api-url="data.api" :config="data.config"></tr-only-office>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'TrOfficeDialog',
  data() {
    return {
      visible: false,
      data: null,
      office: null
    }
  },
  methods: {
    show({ api, config }) {
      this.data = {
        api,
        config
      }
      this.visible = true
    },
    close() {
      this.visible = false
    }
  }
}
</script>
