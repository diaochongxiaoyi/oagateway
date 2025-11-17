<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 10:16:50
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-10-17 09:48:16
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/ProgressTable.vue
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
      @radio-change="handleSelectionChange"
    >
      <template #topButtons>
        <el-button v-if="isEdit" type="primary" @click="handleAdd">新增</el-button>
        <!--        <el-button v-if="isEdit" @click="handleEdit">编辑</el-button>-->
        <!--        <el-button @click="handleDetail">查看</el-button>-->
        <!--        <el-button v-if="isEdit" @click="handleDelete">删除</el-button>-->
      </template>
    </tr-table>
    <progress-add-dialog ref="addDialog" @submit="handleSave" />
    <progress-view-dialog ref="viewDialog" />
  </div>
</template>

<script>
import ProgressViewDialog from './ProgressViewDialog.vue'
import ProgressAddDialog from './ProgressAddDialog.vue'
import lib from '@/utils/lib'
export default {
  name: 'progress-table',
  components: { ProgressViewDialog, ProgressAddDialog },
  props: {
    info: {
      type: Array,
      default: () => []
    },
    isEdit: {
      type: Boolean,
      default: false
    },
    itemId: {
      type: String,
      default: ''
    },
    itemNodeId: {
      type: [String, Number],
      default: null
    }
  },
  data() {
    return {
      list: [],
      total: 0,
      tableOption: {
        table: {},
        rowId: [],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.$commonGet('partySupervise', 'getProgresssNode', { id: row.id }).then(res => {
                if (res.success) {
                  const dialog = this.$refs.addDialog
                  dialog.openDialog(res.result)
                }
              })
            },
            disabled: row => {
              return !this.isEdit
            }
          },
          {
            name: '查看',
            func: row => {
              this.$commonGet('partySupervise', 'getProgresssNode', { id: row.id }).then(res => {
                if (res.success) {
                  const dialog = this.$refs.viewDialog
                  dialog.openDialog(res.result)
                }
              })
            }
          },
          {
            name: '删除',
            func: row => {
              this.$confirm('请确认是否删除?', '确认提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(res => {
                if (res) {
                  this.$commonPost('partySupervise', 'deleteProgresssNode', [row.id]).then(res => {
                    if (res.success) {
                      this.$message.success(res.message || '操作成功')
                      this.$emit('refresh')
                    }
                  })
                }
              })
            },
            disabled: row => {
              return !this.isEdit
            }
          }
        ],
        columns: [
          { label: `进度上报时间`, minWidth: 250, prop: `progressReportedDateStr` },
          { label: `完成详情`, minWidth: 200, prop: `progressDetail` },
          // { label: `责任人`, minWidth: 150, prop: `responsiblePersonName` },
          { label: `上报人`, minWidth: 150, prop: `reporterName` }
        ]
      }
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
      this.list = this.info.map(d => {
        return { ...d, tempId: lib.str.randomStr() }
      })
    },
    columnStyle({ row, column, rowIndex, columnIndex }) {
      if (columnIndex == 1) {
        return 'background:#ffffff'
      }
    },
    handleSave(data) {
      const method = data.id ? 'updateProgresssNode' : 'addProgresssNode'
      this.$commonPost('partySupervise', method, { ...data, itemId: this.itemId, itemNodeId: this.itemNodeId }).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.baseInfo = {}
          this.$emit('refresh')
        }
      })
    },
    handleAdd() {
      const dialog = this.$refs.addDialog
      dialog.openDialog()
    },
    handleEdit() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要编辑的数据行')
        return
      }
      // const dialog = this.$refs.addDialog
      // dialog.openDialog(this.tableSelect)
      this.$commonGet('partySupervise', 'getProgresssNode', { id: this.tableSelect.id }).then(res => {
        if (res.success) {
          const dialog = this.$refs.addDialog
          dialog.openDialog(res.result)
        }
      })
    },
    handleDelete() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要删除的数据行')
        return
      }
      this.$commonPost('partySupervise', 'deleteProgresssNode', [this.tableSelect.id]).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.$emit('refresh')
        }
      })
    },
    handleDetail() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      this.$commonGet('partySupervise', 'getProgresssNode', { id: this.tableSelect.id }).then(res => {
        if (res.success) {
          const dialog = this.$refs.viewDialog
          dialog.openDialog(res.result)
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
