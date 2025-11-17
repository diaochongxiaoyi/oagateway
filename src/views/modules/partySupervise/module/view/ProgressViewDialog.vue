<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 14:07:31
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-19 14:13:38
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/ProgressViewDialog.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <el-dialog v-if="visible" :title="pageTitle" width="50%" :visible.sync="visible" :destroy-on-close="true" :close-on-click-modal="false">
    <tr-block-view :data="baseInfo" :items="formItems" :span-size="1">
      <template #commonFileList>
        <accessory-preview title="" :file-list.sync="baseInfo.commonFileList" />
      </template>
    </tr-block-view>
  </el-dialog>
</template>
<script>
import AccessoryPreview from '@/components/AccessoryPreview.vue'
export default {
  name: 'progress-view-dialog',
  components: { AccessoryPreview },
  data() {
    return {
      pageTitle: '进度情况查看',
      visible: false,
      baseInfo: {
        progressDetail: '',
        commonFileList: []
      },
      formItems: [
        {
          label: '进度情况',
          prop: 'progressDetail'
        },
        {
          label: '附件',
          prop: 'commonFileList',
          slotName: 'commonFileList'
        }
      ]
    }
  },
  created() {},
  mounted() {},
  methods: {
    openDialog(data) {
      this.baseInfo = { ...data }
      this.visible = true
    },
    back() {
      this.visible = false
    }
  }
}
</script>

<style lang="scss" scoped></style>
