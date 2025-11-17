<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 14:07:08
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-03 16:04:35
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/ApproveDialog.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <el-dialog v-if="visible" :title="pageTitle" width="30%" :visible.sync="visible" :destroy-on-close="true" :close-on-click-modal="false">
  </el-dialog>
</template>
<script>
export default {
  name: 'approve-dialog',
  components: {},
  data() {
    return {
      pageTitle: '批示标题',
      visible: false
    }
  },
  created() {},
  mounted() {},
  methods: {
    openDialog() {
      this.visible = true
    },
    back() {
      this.visible = false
    }
  }
}
</script>

<style lang="scss" scoped></style>
