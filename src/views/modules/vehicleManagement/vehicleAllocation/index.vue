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

    <el-dialog title="分配司机" :visible.sync="dialogVisible" width="500px" :close-on-click-modal="false">
      <el-form ref="formName" label-position="right" label-width="80px" :model="form">
        <el-form-item label="分配车辆" prop="name">
          <el-input
            v-model="vehicleName"
            readonly
            placeholder="请选择车辆"
            suffix-icon="el-icon-search"
            style="width: 80%"
            @focus="chooseCar"
          >
          </el-input>
          <!-- <el-select v-model="form.vehicleId" clearable filterable placeholder="请选择" style="width: 80%">
            <el-option v-for="item in listTypes.vehicleList" :key="item.id" :label="item.carInfo" :value="item.id"> </el-option>
          </el-select> -->
        </el-form-item>
        <el-form-item label="分配司机" prop="name">
          <el-select v-model="form.driverId" clearable filterable placeholder="请选择" style="width: 80%">
            <el-option v-for="item in listTypes.driverList" :key="item.id" :label="item.driverUserName" :value="item.id"> </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>
    <approve-dialog ref="approve-dialog" @result="chooseResult"></approve-dialog>
  </div>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
import filters from '@/utils/filters'
import approveDialog from '../approveDialog'
import TrTableDialog from '@/components/TrTableDialog'
export default {
  name: 'report-template',
  components: { TrTableDialog, approveDialog },
  data() {
    const _expectType = Object.assign(
      ...getDictionaryListFromType('vehicle_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _newsType = Object.assign(
      ...getDictionaryListFromType('vehicle_apply_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _operateType = Object.assign(
      ...getDictionaryListFromType('vehicle_apply_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      form: {
        applyId: '',
        vehicle: ''
      },
      vehicleName: '',
      thisId: '',
      ownerOrgId: null,
      dialogVisible: false,
      listTypes: {
        applyTypeList: getDictionaryListFromType('vehicle_apply_type'),
        vehicleTypeList: getDictionaryListFromType('vehicle_type'),
        driverList: []
      },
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
          },
          {
            name: '操作日志',
            title: '操作日志',
            func: () => {
              this.$refs['approve-dialog'].show('fp', 'pageQueryVehicleAssignLog')
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '分配车辆',
            title: '分配车辆',
            disabled: row => {
              return row.allowAssignFlag == '0'
            },
            func: (row, index, tableData) => {
              this.thisId = row.id
              this.ownerOrgId = row.ownerOrgId
              this.getInfo(row.id)
              this.getDriverList(row.ownerOrgId)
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
                    this.$router.push({ path: '/vehicleManagement/vehicleApply/view', query: { id: item.id } })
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
            label: '车辆所属单位',
            minWidth: 180,
            align: 'center',
            prop: 'ownerOrgName'
          },
          {
            label: '用车类型',
            align: 'center',
            prop: 'applyType',
            render: row => {
              return <span>{_newsType[row]}</span>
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
            label: '乘车人数',
            align: 'center',
            prop: 'passengerCount'
          },
          {
            label: '用车单状态',
            minWidth: 140,
            align: 'center',
            prop: 'applyState',
            render: row => {
              return <span>{_operateType[row]}</span>
            }
          },

          {
            label: '返回时间',
            minWidth: 180,
            align: 'center',
            prop: 'returnTime'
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
          applyTypeList: getDictionaryListFromType('vehicle_apply_type'),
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
            label: '用车类型',
            prop: 'applyType',
            type: 'select',
            listTypeName: 'applyTypeList'
          },
          // {
          //   label: '状态',
          //   prop: 'state',
          //   type: 'select',
          //   listTypeName: 'stateList'
          // },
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
            label: '审核时间',
            prop: 'approvalTime',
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
    affiliatedUnit() {
      this.$commonGet('vehicle', 'affiliatedUnit').then(res => {
        if (res.code === 200) {
          this.formOption.listTypes.sysCodeList = res.result
        }
      })
    },
    getDriverList(val) {
      const params = {
        pageNum: 1,
        pageSize: 1000,
        driverState: 'free',
        ownerOrgId: val
      }
      this.$commonGet('vehicle', 'pageQuery', params).then(res => {
        if (res.code === 200 && res.result) {
          this.listTypes.driverList = res.result.rows
        }
      })
    },
    chooseResult(val) {
      this.vehicleName = val.carNumber
      this.form.vehicleId = val.id
      console.log(val, 11111)
    },
    export() {
      this.$commonGet('vehicle', 'exportVehicleAssign', this.formOption.formData, {
        responseType: 'blob'
      }).then(res => {
        if (res.data) {
          filters.downloadFn(res.data, '车辆分配数据.xlsx')
        }
      })
    },
    submitForm() {
      this.$commonPost('vehicle', 'saveVehicleAssign', this.form).then(res => {
        if (res.code == 200) {
          this.$message.success('设置成功')
          this.dialogVisible = false
          this.loadData()
          this.form = {
            applyId: '',
            driverId: null,
            vehicleId: null
          }
        } else {
          this.$message.error('设置失败')
        }
      })
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    chooseCar() {
      this.$refs['approve-dialog'].show('clfp', 'vehiclePageQuery', this.ownerOrgId)
    },
    getInfo() {
      this.$commonGet('vehicle', 'getVehicleAssign', { applyId: this.thisId }).then(res => {
        if (res.code == 200 && res.result) {
          this.vehicleName = res.result.carNumber
          this.form = {
            applyId: res.result.applyId,
            driverId: res.result.driverId,
            vehicleId: res.result.vehicleId
          }
          this.dialogVisible = true
        } else {
          this.form = {
            applyId: this.thisId,
            driverId: null,
            vehicleId: null
          }
          this.dialogVisible = true
        }
      })
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('vehicle', 'pageQueryVehicleAssign', params).then(res => {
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
      delete params.publishTime
      delete params.approvalTime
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
