<template>
  <div>
    <div class="top-title">
      <span style="padding-left: 30px">来访申请</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <el-button type="primary" class="top-button" @click="addVisit('visit')">来访申请</el-button>
    <el-button type="primary" class="top-button" @click="addVisit('valet')">代客登记</el-button>

    <el-tabs v-model="activeName" style="margin: 0 30px" @tab-click="handleClick">
      <el-tab-pane label="来访申请" name="0"> </el-tab-pane>
      <el-tab-pane label="代客登记" name="1"></el-tab-pane>
      <tr-table
        ref="table"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
    </el-tabs>
    <visit-detail-dialog ref="visitDetailDialog"></visit-detail-dialog>
  </div>
</template>
<config>
  {
      "title": "来访申请",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import { getDictionaryListFromType } from '@/utils'
import VisitDetailDialog from './components/VisitDetailDialog.vue'
export default {
  name: 'index',
  components: {
    CardTitle,
    AccessoryUpload,
    VisitDetailDialog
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
          rowButtonsConfig: {
            label: '操作',
            align: 'center',
            minWidth: 250
          }
        },
        rowButtons: [
          {
            name: '详情',
            title: '详情信息',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/visitManage/visitDetail',
                query: {
                  id: row.id
                }
              })
            }
          },
          {
            name: '来访码',
            title: '来访码',
            func: (row, index, tableData) => {
              this.$refs.visitDetailDialog.show(row.id)
            },
            disabled: (roww, index) => {
              return roww.state !== 'APPROVED' && roww.state !== 'REGISTERED'
            }
          },
          {
            name: '撤回',
            title: '撤回',
            func: (row, index, tableData) => {
              this.withDrawn(row.id)
            },
            disabled: (roww, index) => {
              return roww.state !== 'PENDING_APPROVAL'
            }
          },
          {
            name: '编辑',
            title: '编辑',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/visitManage/addVisit',
                query: {
                  id: row.id,
                  type: 'edit'
                }
              })
            },
            disabled: (roww, index) => {
              return roww.state == 'PENDING_APPROVAL'
            }
          },
          {
            name: '删除',
            title: '删除',
            func: (row, index, tableData) => {
              this.deleteVisit(row.id)
            },
            disabled: (roww, index) => {
              return roww.state !== 'WITHDRAWN'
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
            label: '来访人数',
            align: 'center',
            prop: 'visitNumber',
            minWidth: '60'
          },
          {
            label: '来访事由',
            align: 'center',
            prop: 'visitCauseMatter',
            minWidth: '120'
          },
          {
            label: '状态',
            align: 'center',
            prop: 'state',
            render: (text, row) => {
              return <span>{this.getDictName('visit_apply_state', text)}</span>
            }
          }
        ]
      },
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10
        },
        formItems: [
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
          },
          {
            label: '状态',
            prop: 'state',
            type: 'select',
            listTypeName: 'statusList'
          }
        ],
        listTypes: {
          statusList: getDictionaryListFromType('visit_apply_state')
        }
      },
      activeName: 0
    }
  },
  mounted() {
    this.loadData()
  },

  methods: {
    //获取字典数据
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => o.value === value)
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    addVisit(type) {
      this.$router.push({
        query: {
          type: type === 'visit' ? 'add' : 'valet'
        },
        path: '/visitManage/addVisit'
      })
    },
    handleClick() {
      this.loadData()
    },
    //加载数据
    loadData() {
      const type = this.activeName === '0' ? 'VISIT_APPLY' : 'PROXY_REGISTRATION'
      delete this.formOption.formData.visit
      const formData = { ...this.formOption.formData, type: type }
      this.$commonGet('visitManage', 'pageQueryApply', formData)
        .then(res => {
          if (res.code === 200) {
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
          }
        })
        .catch(console.log)
    },
    withDrawn(id) {
      this.$confirm('确认要撤回该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonGet('visitManage', 'withdrawnApply', { id: id }).then(res => {
            if (res.code == 200) {
              this.$message.success('撤回成功')
              this.loadData()
            } else {
              this.$message({
                type: 'info',
                message: '撤回失败'
              })
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消撤回'
          })
        })
    },
    deleteVisit(id) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('visitManage', 'delFlagByIdApply', { id: id }).then(res => {
            if (res.code == 200) {
              this.$message.success('删除成功')
              this.loadData()
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    //重置，搜索，分页
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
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

<style lang="scss" scoped>
::v-deep .el-dialog__wrapper {
  overflow: hidden;
}
::v-deep .el-dialog__body {
  overflow: auto;
  height: 600px;
}
</style>
