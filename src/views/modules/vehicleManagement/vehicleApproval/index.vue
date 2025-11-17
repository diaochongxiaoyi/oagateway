<template>
  <div>
    <tr-search-form
      ref="searchForm"
      label-width="100px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <el-tabs v-model="activeTab" class="paddinglr30" @tab-click="tabClick">
      <el-tab-pane label="待审批" name="0"></el-tab-pane>
      <el-tab-pane label="已审批" name="1"></el-tab-pane>
    </el-tabs>
    <!-- <el-button v-for="item in btnData" :key="item.btnName" @click="oprate(item.btnCode)">{{ item.btnName }}</el-button> -->
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :top-buttons="tableOption.topButtons"
      :row-buttons="activeTab === '0' ? tableOption.rowButtons : []"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :row-button-size="tableOption.table.rowButtonSize"
      :total="tableOption.table.total"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
  </div>
</template>

<script>
import { getDictionaryListFromType } from '@/utils'
import filters from '@/utils/filters'
import { TrApprove } from '@jxcc/tr-approve'
export default {
  name: 'report-template',
  components: { TrApprove },
  data() {
    const _applyType = Object.assign(
      ...getDictionaryListFromType('vehicle_apply_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _expectType = Object.assign(
      ...getDictionaryListFromType('vehicle_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      activeTab: localStorage.getItem('activeTab') || '0',

      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {},
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 9,
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作',
            minWidth: 80 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '导出',
            title: '导出',
            func: () => {
              this.export()
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '审批',
            title: '审批',
            show: row => {
              return row.approvalFlag == 0
            },
            func: (row, index, tableData) => {
              this.$router.push({ path: '/vehicleManagement/vehicleApproval/add', query: { id: row.applyId, type: 'approve' } })
            }
          }
        ],

        columns: [
          {
            label: '申请单编号',
            minWidth: 200,
            align: 'center',
            prop: 'applyNo',
            render: (number, item, index) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    localStorage.setItem('activeTab', this.activeTab)
                    this.$router.push({ path: '/vehicleManagement/vehicleApply/view', query: { id: item.applyId } })
                  }}
                >
                  {number}
                </span>
              )
            }
          },
          {
            label: '申请单名称',
            minWidth: 180,
            align: 'center',
            prop: 'applyTitle'
          },
          {
            label: '申请人',
            align: 'center',
            prop: 'applicantName'
          },
          {
            label: '申请部门',
            minWidth: 180,
            align: 'center',
            prop: 'applicantDeptName'
          },

          {
            label: '状态',
            minWidth: 90,
            align: 'center',
            prop: 'applyState',
            render: row => {
              return <span>{_applyType[row]}</span>
            }
          },
          {
            label: '所需车型',
            align: 'center',
            prop: 'expectVehicleType',
            render: row => {
              return <span>{_expectType[row]}</span>
            }
          },
          {
            label: '出车时间',
            minWidth: 180,
            align: 'center',
            prop: 'departTime'
          },
          {
            label: '返回时间',
            minWidth: 180,
            align: 'center',
            prop: 'returnTime'
          }
        ]
      },
      formOption: {
        formData: {
          approvalFlag: ''
        },
        listTypes: {
          vehicleTypeList: getDictionaryListFromType('vehicle_type')
        },
        formItems: [
          {
            label: '申请单编号',
            prop: 'applyNo',
            type: 'input'
          },
          {
            label: '申请单名称',
            prop: 'applyTitle'
          },
          {
            label: '申请人',
            prop: 'applicantName'
          },
          {
            label: '申请部门',
            prop: 'applicantDeptName'
          },
          {
            label: '所需车型',
            prop: 'expectVehicleType',
            type: 'select',
            listTypeName: 'vehicleTypeList'
          },

          {
            label: '出车时间',
            prop: 'departTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          },
          {
            label: '返回时间',
            prop: 'returnTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },

      btnId: null
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    isSelectable({ state }) {
      console.log(state, 1212)
      return false
    },

    export() {
      this.formOption.formData.approvalFlag = this.activeTab
      this.$commonGet('vehicle', 'exportApproval', this.formOption.formData, {
        responseType: 'blob'
      }).then(res => {
        if (res.data) {
          filters.downloadFn(res.data, '审批.xlsx')
        }
      })
    },

    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('vehicle', 'pageQueryApproval', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },

    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      params.approvalFlag = this.activeTab
      delete params.departTime
      delete params.returnTime
      return params
    },
    tabClick(val) {
      localStorage.setItem('activeTab', this.activeTab)
      this.tableOption.table.pageNum = 1
      this.tableOption.table.pageSize = 10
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
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
.click {
  color: #00afff;
  cursor: pointer;
}
</style>
