<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 10:16:50
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-14 16:16:30
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/components/NodeTable.vue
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
      key-field="tempId"
      :table="tableOption.table"
      :columns="tableOption.columns"
      :cell-style="columnStyle"
      @radio-change="handleSelectionChange"
    >
      <template #topButtons>
        <el-button type="primary" @click="handleAdd">新增</el-button>
        <el-button @click="handleEdit">编辑</el-button>
        <el-button @click="handleDelete">删除</el-button>
      </template>
    </tr-table>
    <node-dialog ref="dialog" @submit="handleSave" />
  </div>
</template>

<script>
import NodeDialog from './NodeDialog.vue'
import lib from '@/utils/lib'
export default {
  name: 'NodeTable',
  components: { NodeDialog },
  props: {
    itemId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      list: [],
      total: 0,
      tableOption: {
        table: {
          firstColumn: {
            type: 'radio',
            width: '80',
            label: '序号',
            fixed: true
          },
          disabledAutoLoad: true
        },
        rowId: [],
        rowButtons: [],
        columns: [
          {
            label: `节点标题`,
            minWidth: 250,
            prop: `nodeName`,
            bind: {
              maxlength: 80
            }
          },
          { label: `开始时间`, minWidth: 200, prop: `startDate` },
          { label: `完成时限`, minWidth: 100, prop: `endDate` }
        ]
      }
    }
  },
  created() {},
  mounted() {},
  methods: {
    columnStyle({ row, column, rowIndex, columnIndex }) {
      if (columnIndex == 1) {
        return 'background:#ffffff'
      }
    },
    loadData(nodeList) {
      console.log('loading dat')
      this.list = nodeList.map(d => {
        return { ...d, tempId: lib.str.randomStr() }
      })
    },
    handleSave(data) {
      const idx = this.list.findIndex(d => d.tempId == data?.tempId)
      if (idx == -1) {
        // 未找到 直接push
        this.list.push(data)
      } else {
        // 更新数据
        this.list.splice(idx, 1, data)
      }
    },
    handleAdd() {
      const dialog = this.$refs.dialog
      dialog.openDialog()
    },
    handleEdit() {
      if (!this.tableSelect.tempId) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      const dialog = this.$refs.dialog
      dialog.openDialog(this.tableSelect)
    },
    handleDelete() {
      if (!this.tableSelect.tempId) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      this.$confirm('请确认是否删除?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        if (res) {
          const data = this.tableSelect
          const idx = this.list.findIndex(d => d.tempId == data?.tempId)
          this.list.splice(idx, 1)
        }
      })
    },
    // 列表选中
    handleSelectionChange(e) {
      this.tableSelect = e
    },
    handleChangeEvent(type, val) {
      console.log('handleChangeEvent事件', type, val)
    }
  }
}
</script>

<style lang="scss" scoped></style>
