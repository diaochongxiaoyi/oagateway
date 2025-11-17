<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 10:17:25
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-10-17 09:28:23
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/FinishStatus.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <tr-block-view :data="baseInfo" :span-size="1" :items="formItems">
    <template #file>
      <accessory-preview title="" :file-list.sync="baseInfo.endProjectFileList" />
    </template>
  </tr-block-view>
</template>
<config>
{
  "title": "结项情况"
}
</config>

<script>
import AccessoryPreview from '@/components/AccessoryPreview.vue'

export default {
  name: 'finish-status',
  components: { AccessoryPreview },
  props: {
    info: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      baseInfo: {},
      listTypes: {
        finishSituation: [
          {
            label: '事项已完成',
            value: '0'
          },
          {
            label: '事项未完成',
            value: '1'
          }
        ]
      },
      formItems: [
        { label: '完成情况', prop: 'finishSituationName', span: 1 },
        { label: '完成情况描述', prop: 'finishSituationDesc', span: 1 },
        { label: '附件', slotName: 'file' }
      ]
    }
  },
  watch: {
    info: {
      handler() {
        this.loadData()
      },
      immediate: true,
      deep: true
    }
  },
  created() {},
  mounted() {},
  methods: {
    loadData() {
      this.baseInfo = { ...this.info, finishSituationName: this.info.finishSituation == '0' ? '事项已完成' : '事项未完成' }
    }
  }
}
</script>

<style lang="scss" scoped></style>
