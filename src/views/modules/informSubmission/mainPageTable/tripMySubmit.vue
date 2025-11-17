<template>
  <div class="mainBox">
    <tr-search-form
      ref="searchForm"
      label-width="120px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <tr-table
      class="trtable"
      table-name="TTableDemo"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :row-buttons="tableOption.rowButtons"
      :top-buttons="tableOption.topButtons"
      :columns="tableOption.columns"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      :total="tableOption.table.total"
      show-pagination
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
  </div>
</template>

<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
import { downloadFn } from '@/utils/filters'
export default {
  name: 'trip-my-submit',
  components: {
    CardTitle
  },
  data() {
    return {
      stateList: getDictionaryListFromType('filing_state'),
      tripDictList: getDictionaryListFromType('filing_type'),
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        rowButtons: [
          {
            name: '编辑', // 按钮名称
            title: '编辑', // 按钮提示
            type: 'primary', // 按钮类型
            disabled: row => row.state === 'disable', // disabled配置  Function/Boolean
            func: (row, index, tableData) => {
              this.$emit('linkToDuty', row, 'edit')
              // this.$parent.$parent.$parent.linkTo('tripMessage', row.id)
            }
          },
          {
            name: '取消',
            title: '取消',
            disabled: row => row.state === 'disable', // disabled配置  Function/Boolean
            func: (row, index, tableData) => {
              this.cancel(row)
            }
          }
        ],
        // 顶部操作按钮
        topButtons: [
          {
            name: '导出', // 按钮名称
            title: '导出', // 按钮提示
            func: () => {
              this.export()
            }
          }
        ],
        columns: [
          {
            label: '报备时间',
            minWidth: 80,
            align: 'center',
            prop: 'createTime'
          },
          {
            label: '报备类型',
            align: 'center',
            minWidth: 80,
            prop: 'type',
            value: data => {
              const val = this.tripDictList.find(i => i.value == data.type)
              if (val) return val.label
              else return '-'
            }
          },
          {
            label: '出差/请假人员',
            align: 'center',
            minWidth: 100,
            prop: 'filingUserName'
          },
          {
            label: '出差/请假开始时间',
            align: 'center',
            minWidth: 100,
            prop: 'startTime'
          },
          {
            label: '出差/请假结束时间',
            align: 'center',
            prop: 'endTime'
          },
          {
            label: '事由',
            align: 'center',
            prop: 'reason'
          },
          {
            label: '报送对象',
            align: 'center',
            prop: 'receiver',
            minWidth: 200
          },
          {
            label: '记录状态',
            align: 'center',
            prop: 'state',
            value: data => {
              const val = this.stateList.find(i => i.value == data.state)
              if (val) return val.label
              else return '-'
            }
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '出差/请假人员',
            prop: 'filingUserName',
            type: 'input'
          },

          {
            label: '报备时间段',
            prop: 'sendTime',
            type: 'daterange',
            // begin: 'StartDate',
            // end: 'EndDate',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      }
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    loadData() {
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        filingUserName: this.formOption.formData.filingUserName
      }
      if (this.formOption.formData.sendTime) {
        params.startTime = this.formOption.formData.sendTime[0]
        params.endTime = this.formOption.formData.sendTime[1]
      }
      this.$commonGet('informSubmission', 'filingTripPageQuery', params).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res?.result?.rows ?? []
          this.tableOption.table.total = res?.result?.total ?? 0
        }
      })
    },
    //取消我的填报
    cancel(val) {
      // cancelTripById
      this.$confirm('是否取消单据?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonGet('informSubmission', 'cancelTripById', { id: val.id }).then(res => {
            if (res.code === 200) {
              this.$message.success('操作成功')
              this.loadData()
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消'
          })
        })
    },
    export() {
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      this.$commonGet('informSubmission', 'tripSubmitExport', params, {
        responseType: 'blob'
      }).then(res => {
        if (res.data) {
          downloadFn(res.data, '请假出差我填报的列表.xlsx')
        }
      })
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData()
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
.mainBox {
  border-radius: 10px;
  background-color: #ffffff;
  margin-top: 10px;
  width: 100%;
  .title {
    width: 100%;
    line-height: 36px;
    background: #ffffff;
    display: flex;
    align-items: center;
    margin: 18px auto;
    font-size: 16px;
    font-weight: 500;
    border-left: solid 4px #409eff;
    padding-left: 14px;
    box-sizing: border-box;
    justify-content: space-between;
  }
  .trtable {
    width: 100%;
  }
}
</style>
