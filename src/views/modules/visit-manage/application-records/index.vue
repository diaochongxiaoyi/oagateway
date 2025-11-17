<template>
  <div>
    <div class="top-title">
      <span style="padding-left: 30px">申请记录</span>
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
    <el-button type="primary" class="top-button" @click="exportTable()">导出</el-button>

    <tr-table
      ref="table"
      class="all"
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
  </div>
</template>
<config>
  {
      "title": "申请记录",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
import { getOrganId } from '@/utils/index.js'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
export default {
  name: 'index',
  components: {
    CardTitle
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
            minWidth: 150
          }
        },
        rowButtons: [
          {
            name: '详情',
            title: '详情',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/visitManage/visitDetail',
                query: {
                  id: row.id,
                  approvalId: row.approvalId
                }
              })
            },
            disabled: row => {
              return false
            }
          },
          {
            name: '核验',
            title: '核验',
            func: (row, index, tableData) => {
              this.checkVisit(row)
            },
            disabled: row => {
              const allowedStates = ['REGISTERED', 'APPROVED']
              return !allowedStates.includes(row.state)
            }
          }
        ],

        columns: [
          {
            label: '类型',
            align: 'center',
            prop: 'type',
            render: (text, row) => {
              const type = row.type === 'VISIT_APPLY' ? '来访申请' : '代客登记'
              return <span>{type}</span>
            }
            // minWidth: '100',
          },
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
            }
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
            prop: 'visitNumber'
          },
          {
            label: '来访事由',
            align: 'center',
            prop: 'visitCauseMatter'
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
            label: '受访单位',
            prop: 'unitName',
            type: 'input'
          },
          {
            label: '受访人',
            prop: 'userName',
            type: 'input'
          },
          {
            label: '状态',
            prop: 'state',
            type: 'select',
            listTypeName: 'statusList',
            labelKey: 'label',
            valueKey: 'value'
          }
        ],
        listTypes: {
          statusList: getDictionaryListFromType('visit_apply_state')
        }
      }
    }
  },
  mounted() {
    this.loadData()
  },

  methods: {
    exportTable() {
      const formData = this.formOption.formData
      delete this.formOption.formData.visit
      this.$commonGet('visitManage', 'historyExport', formData, { responseType: 'blob' }).then(res => {
        const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '申请记录.xlsx')
        downloadFile(res.data, fileName)
      })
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
      this.loadData()
    },
    checkVisit(row) {
      this.$confirm('是否确认进行核验？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const saveModel = {
            ...row,
            plateType: 'PC'
          }
          this.$commonPost('visitManage', 'validateApply', saveModel).then(res => {
            if (res.code === 200) {
              this.$message.success('核验成功')
            } else {
              this.$message.error(res.message)
            }
          })
        })
        .catch(() => {
          // 用户取消，无需处理
        })
    },
    //加载数据
    loadData() {
      const formData = this.formOption.formData
      delete this.formOption.formData.visit

      this.$commonGet('visitManage', 'historyPageQuery', formData)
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

<style lang="scss" scoped></style>
