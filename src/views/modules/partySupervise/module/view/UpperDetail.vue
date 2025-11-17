<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-23 10:45:46
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-24 09:30:47
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/UpperDetail.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <el-dialog
    v-if="visible"
    :title="pageTitle"
    width="60%"
    :visible.sync="visible"
    :destroy-on-close="true"
    :close-on-click-modal="false"
    :before-close="back"
  >
    <tr-block-view ref="baseInfo" label-width="120px" :data="baseInfo" :items="formItems" :span-size="1">
      <template #commonFileList>
        <accessory-preview title="" :file-list.sync="baseInfo.commonFileList"></accessory-preview>
      </template>
    </tr-block-view>
  </el-dialog>
</template>
<script>
import AccessoryPreview from '@/components/AccessoryPreview.vue'

export default {
  name: 'upper-detail',
  components: { AccessoryPreview },
  data() {
    return {
      pageTitle: '事项结项',
      visible: false,
      baseInfo: {
        commentTitle: '',
        commentContent: '',
        commonFileList: []
      },
      listTypes: {},
      formItems: [
        {
          label: '批示标题',
          prop: 'commentTitle'
        },
        {
          label: '批示详情',
          prop: 'commentContent',
          type: 'textarea',
          bind: {
            rows: 6
          }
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
    loadData(data) {
      this.$commonPost('partySupervise', 'getInstructionById', { id: data.id }).then(res => {
        if (res.success) {
          console.log(res)
          this.baseInfo = { ...res.result }
        }
      })
    },
    openDialog(data = {}) {
      this.loadData(data) // 加载数据
      this.visible = true
    },
    back(done) {
      this.$emit('refresh')
      this.baseInfo = {}
      done()
    }
  }
}
</script>

<style lang="scss" scoped></style>
