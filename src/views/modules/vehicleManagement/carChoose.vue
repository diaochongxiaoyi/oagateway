<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2025-02-27 14:55:22
-->
<template>
  <tr-table-dialog
    ref="tr-table-dialog"
    :load-func="chooseLoadFunc"
    :columns="dialogOption.columns"
    title="选择车辆"
    :table="dialogOption.table"
    :form-data="dialogOption.formData"
    :form-list-types="dialogOption.listTypes"
    :form-items="dialogOption.formItems"
    :error-msg="dialogOption.errorMsg"
    @rest="dialogReset"
    @result="chooseResult"
    @dialogCancel="dialogCancel"
  />
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
import TrTableDialog from '@/components/TrTableDialog'
export default {
  name: 'car-choose',
  components: { TrTableDialog },
  data() {
    const _planType = Object.assign(
      ...getDictionaryListFromType('vehicle_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      dialogOption: {
        formData: {},
        listTypes: {
          sysCodeList: [],
          VehicleStateList: getDictionaryListFromType('vehicle_state')
        },
        formItems: [
          {
            label: '车牌号',
            prop: 'carNumber'
          },
          {
            label: '所属组织',
            prop: 'ownerOrgId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织',
              clearable: true
            }
          },
          {
            label: '品牌',
            prop: 'brandName'
          },
          {
            label: '型号',
            prop: 'vehicleModel'
          }
        ],
        columns: [
          {
            label: '车牌号',
            align: 'center',
            prop: 'carNumber'
          },
          {
            label: '所属组织',
            align: 'center',
            prop: 'ownerOrgName'
          },
          {
            label: '品牌',
            align: 'center',
            prop: 'brandName'
          },
          {
            label: '型号',
            align: 'center',
            prop: 'vehicleModel'
          },
          {
            label: '核载人数',
            align: 'center',
            prop: 'fullLoadPeopleCount'
          },
          {
            label: '车辆状态',
            align: 'center',
            prop: 'vehicleState',
            render: row => {
              return <span>{_planType[row]}</span>
            }
          },
          {
            label: '车辆颜色',
            align: 'center',
            prop: 'vehicleColor'
          },
          {
            label: '车辆识别码',
            align: 'center',
            prop: 'vin'
          }
        ],
        table: {
          firstColumn: {
            keyField: 'id',
            type: 'radio', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          }
        }
      }
    }
  },
  mounted() {
    this.getListBySysCodeList()
  },
  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['vehicle_message'] }).then(res => {
        if (res.code === 200) {
          this.dialogOption.listTypes.sysCodeList = res.result
        }
      })
    },
    show() {
      this.$refs['tr-table-dialog'].show()
    },
    dialogCancel() {
      this.dialogOption.formData = {}
    },
    chooseResult(val) {
      this.$emit('chooseResult', val)
    },
    dialogReset() {
      this.dialogOption.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
    },
    async chooseLoadFunc(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))

      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    async doGetContractByPage(params) {
      const resp = await this.$commonGet('vehicle', 'vehiclePageQuery', {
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
