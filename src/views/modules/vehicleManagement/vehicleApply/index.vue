<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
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

    <!-- <el-button v-for="item in btnData" :key="item.btnName" @click="oprate(item.btnCode)">{{ item.btnName }}</el-button> -->
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :top-buttons="tableOption.topButtons"
      :row-buttons="tableOption.rowButtons"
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
import TrTableDialog from '@/components/TrTableDialog'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'report-template',
  components: {
    TrTableDialog
  },
  data() {
    const _stateType = Object.assign(
      ...getDictionaryListFromType('vehicle_apply_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _expectType = Object.assign(
      ...getDictionaryListFromType('vehicle_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _operateType = Object.assign(
      ...getDictionaryListFromType('news_operate_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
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
            minWidth: 180 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '申请',
            title: '申请',
            type: 'primary', // 按钮类型
            func: () => {
              this.$router.push({ path: '/vehicleManagement/vehicleApply/add' })
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',
            disabled: row => {
              return row.applyState == 'under_approval' || row.applyState == 'pass' || row.applyState == 'invalid'
            },
            func: (row, index, tableData) => {
              this.$router.push({ path: '/vehicleManagement/vehicleApply/add', query: { id: row.id } })
            }
          },

          {
            name: '撤回',
            title: '撤回',
            disabled: row => {
              return row.applyState != 'under_approval'
            },
            func: (row, index, tableData) => {
              this.withdraw(row)
            }
          },
          {
            name: '作废',
            title: '作废',
            disabled: row => {
              return row.applyState !== 'pass'
            },
            func: (row, index, tableData) => {
              this.cancel(row)
            }
          },
          {
            name: '删除',
            title: '删除',
            disabled: row => {
              return row.applyState == 'under_approval' || row.applyState == 'pass'
            },
            func: (row, index, tableData) => {
              this.deleteById(row.id)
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
                    this.$router.push({ path: '/vehicleManagement/vehicleApply/view', query: { id: item.id, state: item.applyState } })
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
            minWidth: 120,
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
            label: '车辆所属单位',
            minWidth: 180,
            align: 'center',
            prop: 'ownerOrgName'
          },
          {
            label: '所需车型',
            minWidth: 180,
            align: 'center',
            prop: 'expectVehicleType',
            render: row => {
              return <span>{_expectType[row]}</span>
            }
          },
          {
            label: '状态',
            minWidth: 90,
            align: 'center',
            prop: 'applyState',
            render: row => {
              return <span>{_stateType[row]}</span>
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
          },
          {
            label: '创建时间',
            minWidth: 180,
            align: 'center',
            prop: 'createTime'
          },
          {
            label: '审核人',
            minWidth: 80,
            align: 'center',
            prop: 'approvalUserName'
          },
          {
            label: '审核时间',
            align: 'center',
            prop: 'approvalTime',
            minWidth: 180
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          sysCodeList: [],
          vehicleTypeList: getDictionaryListFromType('vehicle_type'),
          stateList: getDictionaryListFromType('vehicle_apply_state')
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
            label: '车辆所属单位',
            prop: 'ownerOrgId',
            type: 'select',
            labelKey: 'ownerOrgName',
            valueKey: 'ownerOrgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '请选择申请部门',
              clearable: true
            }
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
            label: '状态',
            prop: 'applyState',
            type: 'select',
            listTypeName: 'stateList'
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
          },
          {
            label: '创建时间',
            prop: 'createTime',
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
    this.affiliatedUnit()
  },
  methods: {
    isSelectable({ state }) {
      console.log(state, 1212)
      return false
    },
    affiliatedUnit() {
      this.$commonGet('vehicle', 'affiliatedUnit').then(res => {
        if (res.code === 200) {
          this.formOption.listTypes.sysCodeList = res.result
        }
      })
    },

    disableTemplate(val) {
      this.$confirm('请再次确认是否停用?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('vehicle', 'newCloumnDisable', { id: val.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('停用成功')
            this.loadData()
          }
        })
      })
    },
    enableTemplate(val) {
      this.$confirm('请再次确认是否启用?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('vehicle', 'newCloumnEnable', { id: val.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('启用成功')
            this.loadData()
          }
        })
      })
    },

    //删除分类
    deleteById(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('vehicle', 'deleteApply', { id: val }).then(res => {
            if (res.code == 200) {
              console.log(res.result)
              this.$message.success('删除成功')
              this.loadData()
            } else {
              this.$message({
                type: 'info',
                message: '删除失败'
              })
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

    handleClick() {},
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('vehicle', 'pageQueryApply', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },
    cancel(val) {
      this.$confirm('是否确定作废?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('vehicle', 'setInvalidApply', { id: val.id }).then(res => {
            if (res.code === 200) {
              this.$message.success('作废成功')
              this.loadData()
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消作废'
          })
        })
    },
    withdraw(val) {
      this.$confirm('是否确定撤回?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('vehicle', 'setWithdrawApply', { id: val.id }).then(res => {
            if (res.code === 200) {
              this.$message.success('撤回成功')
              this.loadData()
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
    public(val) {
      this.$commonPost('vehicle', 'newMsgPublish', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('发布成功')
          this.loadData()
        }
      })
    },
    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.publishTime
      return params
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
