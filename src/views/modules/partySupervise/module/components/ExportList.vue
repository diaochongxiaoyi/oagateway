<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-02 14:28:53
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-24 14:22:29
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/components/ExportList.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <el-dialog v-if="visible" :title="pageTitle" width="50%" :visible.sync="visible" :destroy-on-close="true" :close-on-click-modal="false">
    <tr-block-form :data="baseInfo" :form-items="formItems" :list-types="listTypes" :span-size="1"></tr-block-form>
    <div class="footer-buttons">
      <el-button type="primary" @click="handleExport">提交</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { downloadFn } from '@/utils/filters'
export default {
  name: 'ExportList',
  components: {},
  data() {
    return {
      pageTitle: '导出事项清单',
      visible: false,
      baseInfo: {},
      listTypes: {
        workType: [
          { label: '年度计划事项', value: '0' },
          { label: '动态事项', value: '1' }
        ]
      },
      formItems: [
        {
          label: '清单类型',
          prop: 'itemType',
          type: 'select',
          listTypeName: 'workType'
        },
        {
          label: '数据截止日期',
          prop: 'dueDate',
          type: 'date',
          bind: {
            placeholder: '--年--月--日',
            format: 'yyyy年MM月dd日',
            valueFormat: 'yyyy-MM-dd'
          }
        }
      ]
    }
  },
  created() {},
  mounted() {},
  methods: {
    handleExport() {
      const params = {
        ...this.baseInfo
      }

      this.$commonGet('partySupervise', 'exportYear', this.$utils.common.formatSearchParamsGet(params), {
        responseType: 'blob',
        timeout: 0
      }).then(resp => {
        downloadFn(resp, `事项清单-${this.baseInfo.inventoryName}.xlsx`)
        this.baseInfo = {}
        this.visible = false
      })
    },
    openDialog(data) {
      this.baseInfo.id = data.id
      this.baseInfo.inventoryName = data.inventoryName
      this.visible = true
    },
    back() {
      this.visible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.footer-buttons {
  text-align: center;
}
</style>
