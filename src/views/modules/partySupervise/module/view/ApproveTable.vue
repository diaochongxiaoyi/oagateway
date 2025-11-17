<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 10:16:50
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-20 14:50:50
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/ApproveTable.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <div style="width: 100%">
    <tr-table
      ref="tr-table"
      :data="list"
      :total="total"
      :table="tableOption.table"
      :columns="tableOption.columns"
      :row-buttons="tableOption.rowButtons"
      :cell-style="columnStyle"
    >
    </tr-table>
    <progress-view-dialog ref="dialog" />
  </div>
</template>

<script>
import ProgressViewDialog from './ProgressViewDialog.vue'
export default {
  name: 'approve-table',
  components: { ProgressViewDialog },
  props: {
    dataList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      list: [],
      total: 0,
      tableOption: {
        table: {
          firstColumn: {
            type: 'index',
            width: '80',
            label: '序号',
            fixed: true
          },
          disabledAutoLoad: true
        },
        rowId: [],
        rowButtons: [],
        columns: [
          { label: `操作人`, minWidth: 150, prop: `userName` },
          { label: `所属组织`, minWidth: 200, prop: `orgName` },
          { label: `审批时间`, minWidth: 200, prop: `updateTime` },
          { label: `审批意见`, minWidth: 150, prop: `approvalResultName` },
          { label: `意见详情`, minWidth: 150, prop: `opinionDetails` }
        ]
      }
    }
  },
  created() {},
  mounted() {
    this.list = this.dataList
  },
  methods: {
    columnStyle({ row, column, rowIndex, columnIndex }) {
      if (columnIndex == 1) {
        return 'background:#ffffff'
      }
    },
    handleDetail() {
      const dialog = this.$refs.dialog
      dialog.openDialog()
    },

    handleChangeEvent(type, val) {
      console.log('handleChangeEvent事件', type, val)
    }
  }
}
</script>

<style lang="scss" scoped></style>
