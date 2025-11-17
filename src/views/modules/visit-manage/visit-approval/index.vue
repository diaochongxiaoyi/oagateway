<template>
  <div>
    <div class="top-title">
      <span style="padding-left: 30px">来访审批</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <el-button v-if="activeName === '0'" type="primary" class="top-button" @click="processBatch()">批量审批</el-button>

    <el-tabs v-model="activeName" style="margin: 0 30px" @tab-click="handleClick">
      <el-tab-pane label="待审批" name="0"> </el-tab-pane>
      <el-tab-pane label="已审批" name="1"></el-tab-pane>
      <tr-table
        ref="table"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :row-buttons="activeName === '0' ? tableOption.rowButtons : tableOption.rowButtons1"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        @selection-change="selectionItem"
      >
      </tr-table>
    </el-tabs>
    <approval-dialog ref="approvalDialogRef" :select-item="selectItem" @refresh="loadData"></approval-dialog>
  </div>
</template>
<config>
  {
      "title": "来访审批",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
import ApprovalDialog from './components/ApprovalDialog'

export default {
  name: 'index',
  components: {
    CardTitle,
    ApprovalDialog
  },
  data() {
    return {
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          firstColumn: {
            type: 'selection',
            width: '80',
            label: '',
            fixed: true
          },
          rowButtonsConfig: {
            label: '操作',
            align: 'center',
            minWidth: 120
          }
        },
        rowButtons: [
          {
            name: '详情',
            title: '详情',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/visitManage/approvalDetail',
                query: {
                  id: row.applyId,
                  type: 'view'
                }
              })
            },
            disabled: row => {
              return false
            }
          },
          {
            name: '审批',
            title: '审批',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/visitManage/approvalDetail',
                query: {
                  id: row.applyId,
                  type: 'approve'
                }
              })
            },
            disabled: row => {
              return false
            }
          }
        ],
        rowButtons1: [
          {
            name: '详情',
            title: '详情',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/visitManage/approvalDetail',
                query: {
                  id: row.applyId,
                  type: 'view'
                }
              })
            },
            disabled: row => {
              return false
            }
          }
        ],
        columns: [
          {
            label: '受访单位',
            align: 'center',
            prop: 'unitName'
            // minWidth: '100',
          },
          {
            label: '受访人',
            align: 'center',
            prop: 'userName'
            // minWidth: '100'
          },
          {
            label: '访客姓名',
            align: 'center',
            prop: 'visitUserName'
          },
          {
            label: '联系电话',
            align: 'center',
            prop: 'visitPhone'
          },
          {
            label: '来访时间',
            align: 'center',
            prop: 'visitTime',
            render: (text, row) => {
              const visitTime = row.visitStartTime + ' - ' + row.visitEndTime
              return <span>{visitTime}</span>
            },
            minWidth: '140'
          },

          {
            label: '来访人数',
            align: 'center',
            prop: 'visitNumber'
          },
          {
            label: '来访事由',
            align: 'center',
            prop: 'visitCauseMatter',
            minWidth: '120'
          },
          {
            label: '车牌号',
            align: 'center',
            prop: 'visitVehicleNumber'
          },
          {
            label: '审批时间',
            align: 'center',
            prop: 'approveTime',
            show: () => {
              return this.activeName && this.activeName === '1'
            }
          },
          {
            label: '审批决策意见',
            align: 'center',
            prop: 'approvalDecision',
            show: () => {
              return this.activeName && this.activeName === '1'
            },
            render: (text, row) => {
              const result = row.result === 'AGREE' ? '同意' : '不同意'
              const approvalDecision = row.opinion ? `${result},${row.opinion}` : result
              return <span>{approvalDecision}</span>
            }
          }
        ]
      },
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10,
          state: 'WAIT_APPROVAL'
        },
        formItems: [
          {
            label: '访客姓名',
            prop: 'visitUserName',
            type: 'input'
          },
          {
            label: '来访时间',
            prop: 'visit',
            begin: 'StartTime',
            end: 'EndTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              format: 'yyyy-MM-dd',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },
      activeName: 0,
      selectItem: []
    }
  },
  mounted() {
    this.loadData()
  },

  methods: {
    selectionItem(data) {
      this.selectItem = data
    },
    //获取字典数据
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => o.value === value)
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    handleClick() {
      if (this.activeName === '1') {
        this.tableOption.table.firstColumn = {}
        this.formOption.formData = {
          pageNum: 1,
          pageSize: 10,
          state: 'COMPLETE_APPROVAL'
        }
      } else {
        this.tableOption.table.firstColumn = {
          type: 'selection',
          width: '80',
          label: '',
          fixed: true
        }
        this.formOption.formData = {
          pageNum: 1,
          pageSize: 10,
          state: 'WAIT_APPROVAL'
        }
      }
      this.loadData()
    },

    //批量审批
    processBatch() {
      if (this.selectItem.length === 0) {
        this.$message.warning('请选择数据')
        return
      }
      this.$refs.approvalDialogRef.show()
    },
    //加载数据
    loadData() {
      const formData = this.formOption.formData
      delete formData.visit
      this.$commonGet('visitManage', 'VApageQuery', formData)
        .then(res => {
          if (res.code === 200) {
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
          }
        })
        .catch(console.log)
    },

    //重置，搜索，分页
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10,
        state: this.activeName === '1' ? 'COMPLETE_APPROVAL' : 'WAIT_APPROVAL'
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.formOption.formData.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.formOption.formData.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },
    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>

<style lang="scss" scoped></style>
