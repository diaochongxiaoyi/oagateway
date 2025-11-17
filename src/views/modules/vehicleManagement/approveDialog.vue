<template>
  <tr-table-dialog
    ref="tr-table-dialog"
    :load-func="chooseLoadFunc"
    :columns="getColumnsByType(type)"
    :title="title"
    :table="getDataByType(type)"
    :form-data="dialogOption.formData"
    :form-list-types="dialogOption.listTypes"
    :form-items="getFormItemsByType(type)"
    :error-msg="dialogOption.errorMsg"
    :show-confirm="showConfirm"
    @rest="dialogReset"
    @result="chooseResult"
    @dialogCancel="dialogCancel"
  />
</template>

<script>
import { getDictionaryListFromType } from '@/utils'
import TrTableDialog from '@/components/TrTableDialog'
export default {
  name: 'approve-dialog',
  components: { TrTableDialog },
  data() {
    const _operateType = Object.assign(
      ...getDictionaryListFromType('vehicle_operatelog_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _fpoperateType = Object.assign(
      ...getDictionaryListFromType('vehicle_assign_operatelog_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _carType = Object.assign(
      ...getDictionaryListFromType('vehicle_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      api: '',
      title: '操作日志',
      showConfirm: false,
      type: '',
      dialogOption: {
        formData: {},
        listTypes: {
          stateList: getDictionaryListFromType('vehicle_state'),
          typeList: getDictionaryListFromType('vehicle_type'),
          fpoperationTypeList: getDictionaryListFromType('vehicle_assign_operatelog_type'),
          operationTypeList: getDictionaryListFromType('vehicle_operatelog_type')
        },
        formItemscl: [
          {
            label: '操作时间',
            prop: 'operateTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: { valueFormat: 'yyyy-MM-dd' }
          },
          {
            label: '操作者',
            prop: 'operatorName',
            bind: { placeholder: '请输入姓名' }
          },
          {
            label: '员工号',
            prop: 'operatorNo',
            bind: { placeholder: '请输入员工号' }
          },
          {
            label: '车牌号',
            prop: 'carNumber',
            bind: { placeholder: '请输入车牌号' }
          },
          {
            label: '操作类型',
            type: 'select',
            prop: 'operateType',
            listTypeName: 'operationTypeList',
            bind: { placeholder: '请选择操作类型' }
          }
        ],
        formItemsclfp: [
          {
            label: '车牌号',
            prop: 'carNumber',
            type: 'input'
          },
          {
            label: '品牌',
            prop: 'brandName'
          },
          {
            label: '车辆型号',
            prop: 'vehicleModel'
          }
          // {
          //   label: '车辆类型',
          //   prop: 'vehicleType',
          //   type: 'select',
          //   listTypeName: 'typeList'
          // }
        ],
        formItemssj: [
          {
            label: '操作时间',
            prop: 'operateTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: { valueFormat: 'yyyy-MM-dd' }
          },
          {
            label: '操作者',
            prop: 'operatorName',
            bind: { placeholder: '请输入姓名' }
          },
          {
            label: '员工号',
            prop: 'operatorNo',
            bind: { placeholder: '请输入员工号' }
          },
          {
            label: '司机姓名',
            prop: 'driverUserName',
            bind: { placeholder: '请输入司机姓名' }
          },
          {
            label: '操作类型',
            type: 'select',
            prop: 'operateType',
            listTypeName: 'operationTypeList',
            bind: { placeholder: '请选择操作类型' }
          }
        ],
        formItemsfp: [
          {
            label: '操作时间',
            prop: 'operateTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: { valueFormat: 'yyyy-MM-dd' }
          },
          {
            label: '操作者',
            prop: 'operatorName',
            bind: { placeholder: '请输入姓名' }
          },
          {
            label: '员工号',
            prop: 'operatorNo',
            bind: { placeholder: '请输入员工号' }
          },
          {
            label: '车牌号',
            prop: 'carNumber',
            bind: { placeholder: '请输入车牌号' }
          },
          {
            label: '申请单名称',
            prop: 'applyTitle',
            bind: { placeholder: '请输入' }
          },
          {
            label: '申请单编号',
            prop: 'applyNo',
            bind: { placeholder: '请输入' }
          },
          {
            label: '司机姓名',
            prop: 'driverUserName',
            bind: { placeholder: '请输入' }
          },
          {
            label: '操作类型',
            type: 'select',
            prop: 'operateType',
            listTypeName: 'fpoperationTypeList',
            bind: { placeholder: '请选择操作类型' }
          }
        ],
        columnscl: [
          {
            label: '操作时间',
            align: 'center',
            minWidth: 120,
            prop: 'operateTime'
          },
          {
            label: '操作者',
            align: 'center',
            prop: 'operatorName'
          },
          {
            label: '员工号',
            align: 'center',
            prop: 'operatorNo'
          },
          {
            label: '操作类型',
            align: 'center',
            prop: 'operateType',
            render: row => {
              return <span>{_operateType[row]}</span>
            }
          },
          {
            label: '车牌号',
            align: 'center',
            prop: 'carNumber'
          },
          {
            label: '变更前',
            align: 'center',
            prop: 'beforeValue'
          },
          {
            label: '变更后',
            align: 'center',
            prop: 'afterValue'
          }
        ],
        columnsclfp: [
          {
            label: '车牌号',
            align: 'center',
            minWidth: 120,
            prop: 'carNumber'
          },
          {
            label: '品牌',
            align: 'center',
            prop: 'brandName'
          },

          {
            label: '车辆类型',
            minWidth: 120,
            align: 'center',
            prop: 'vehicleType',
            render: row => {
              return <span>{_carType[row]}</span>
            }
          },
          {
            label: '车辆型号',
            align: 'center',
            prop: 'vehicleModel'
          },
          {
            label: '车辆颜色',
            align: 'center',
            prop: 'vehicleColor'
          },
          {
            label: '车辆识别码',
            minWidth: 120,
            align: 'center',
            prop: 'vin'
          },
          {
            label: '车辆里程数',
            align: 'center',
            minWidth: 120,
            prop: 'totalMileage'
          },
          {
            label: '下次年检时间',
            align: 'center',
            minWidth: 120,
            prop: 'nextAnnualInspectionDate'
          },
          {
            label: '保险时间',
            align: 'center',
            minWidth: 120,
            prop: 'insuranceEndDate'
          }
        ],
        columnssj: [
          {
            label: '操作时间',
            align: 'center',
            minWidth: 120,
            prop: 'operateTime'
          },
          {
            label: '操作者',
            align: 'center',
            prop: 'operatorName'
          },
          {
            label: '员工号',
            align: 'center',
            prop: 'operatorNo'
          },
          {
            label: '操作类型',
            align: 'center',
            prop: 'operateType',
            render: row => {
              return <span>{_operateType[row]}</span>
            }
          },
          {
            label: '司机姓名',
            align: 'center',
            prop: 'driverUserName'
          },
          {
            label: '变更前',
            align: 'center',
            prop: 'beforeValue'
          },
          {
            label: '变更后',
            align: 'center',
            prop: 'afterValue'
          }
        ],
        columnsfp: [
          {
            label: '操作时间',
            align: 'center',
            minWidth: 120,
            prop: 'operateTime'
          },
          {
            label: '操作者',
            align: 'center',
            prop: 'operatorName'
          },
          {
            label: '员工号',
            align: 'center',
            prop: 'operatorNo'
          },
          {
            label: '操作类型',
            align: 'center',
            prop: 'operateType',
            render: row => {
              return <span>{_fpoperateType[row]}</span>
            }
          },
          {
            label: '车牌号',
            align: 'center',
            prop: 'carNumber'
          },
          {
            label: '司机名',
            align: 'center',
            prop: 'driverUserName'
          },
          {
            label: '申请单名称',
            align: 'center',
            prop: 'applyTitle'
          },
          {
            label: '申请单编号',
            align: 'center',
            prop: 'applyNo'
          }
        ],
        table: {},
        tableSelect: {
          firstColumn: {
            keyField: 'id',
            type: 'radio', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          }
        },
        width: ''
      }
    }
  },
  methods: {
    getColumnsByType(type) {
      switch (type) {
        case 'sj':
          return this.dialogOption.columnssj
        case 'fp':
          return this.dialogOption.columnsfp
        case 'cl':
          return this.dialogOption.columnscl
        case 'clfp':
          return this.dialogOption.columnsclfp
        default:
          return this.dialogOption.columns
      }
    },
    getDataByType(type) {
      switch (type) {
        case 'clfp':
          return this.dialogOption.tableSelect
        default:
          return this.dialogOption.table
      }
    },
    getFormItemsByType(type) {
      switch (type) {
        case 'sj':
          return this.dialogOption.formItemssj
        case 'fp':
          return this.dialogOption.formItemsfp
        case 'cl':
          return this.dialogOption.formItemscl
        case 'clfp':
          return this.dialogOption.formItemsclfp
        default:
          return this.dialogOption.formItems
      }
    },
    show(val, api, id) {
      this.api = api
      this.type = val
      this.ownerOrgId = id
      this.dialogOption.formItems
      this.$refs['tr-table-dialog'].show()
      if (val === 'clfp') {
        this.title = '选择车辆'
        this.showConfirm = true
      }
    },
    dialogCancel() {
      this.dialogOption.formData = {}
    },
    chooseResult(val) {
      this.$emit('result', val)
    },
    dialogReset() {
      this.dialogOption.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
    },
    async chooseLoadFunc(pageNum, pageSize, params) {
      console.log(this.api, 222)
      const param = JSON.parse(JSON.stringify(params))
      if (this.type === 'clfp') {
        param.vehicleState = 'free'
        param.ownerOrgId = this.ownerOrgId
      }
      delete param.operateTime
      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    async doGetContractByPage(params) {
      const resp = await this.$commonGet('vehicle', this.api, {
        ...params
      })
      if (resp.code === 200 && resp.result) {
        return {
          rows: resp.result?.rows ?? [],
          total: resp.result?.total ?? 0
        }
      } else {
        return {
          rows: [],
          total: 0
        }
      }
    }
  }
}
</script>
