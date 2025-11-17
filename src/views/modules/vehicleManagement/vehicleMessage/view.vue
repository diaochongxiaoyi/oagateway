<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <card-title title="车辆详情">
      <el-tabs v-model="activeName" style="padding: 20px">
        <el-tab-pane label="车辆信息" name="first">
          <tr-block-form
            ref="baseInfoForm"
            style="padding: 10px"
            label-width="auto"
            :data="baseInfo"
            :span-size="3"
            :form-items="baseForm.formItems"
            :list-types="baseForm.listTypes"
            :rules="rules"
          >
            <template #vehicleInfoRoleStr>
              <el-input v-model="baseInfo.vehicleInfoRoleStr" disabled :maxlength="99" :title="baseInfo.vehicleInfoRoleStr" />
            </template> </tr-block-form
        ></el-tab-pane>
        <el-tab-pane label="用车记录" name="second">
          <tr-table
            :table="tableOption.table"
            :data="tableOption.table.data"
            :columns="tableOption.columns"
            :page-size="tableOption.table.pageSize"
            :page-num="tableOption.table.pageNum"
            show-pagination
            :row-button-size="tableOption.table.rowButtonSize"
            :total="tableOption.table.total"
            @current-change="handleCurrentChange"
            @size-change="handleSizeChange"
          >
          </tr-table>
        </el-tab-pane>
        <el-tab-pane label="维保记录" name="third">
          <tr-table
            :table="tableOptionJS.table"
            :data="tableOptionJS.table.data"
            :columns="tableOptionJS.columns"
            :page-size="tableOptionJS.table.pageSize"
            :page-num="tableOptionJS.table.pageNum"
            show-pagination
            :row-button-size="tableOptionJS.table.rowButtonSize"
            :total="tableOptionJS.table.total"
            @current-change="handleCurrentChangeJS"
            @size-change="handleSizeChangeJS"
          >
          </tr-table>
        </el-tab-pane>
      </el-tabs>
    </card-title>
    <div class="footer">
      <el-button @click="cancel">返 回</el-button>
    </div>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitleNewStyle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'
import { getDictionaryListFromType } from '@/utils'
import BaseMutUserChoiceEmail from '@/components/BaseMutUserChoiceEmail.vue'
import BaseOrganizationChoice from '@/components/base/BaseOrganizationChoice/BaseOrganizationChoice.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
export default {
  name: 'add',
  components: {
    GatewayUserChoice,
    CardTitle,
    BaseAmount,
    AccessoryUpload,
    BaseOrganizationChoice,
    BaseMutUserChoiceEmail
  },
  data() {
    const _maintenanceType = Object.assign(
      ...getDictionaryListFromType('vehicle_maintenance_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      activeName: 'first',
      isEdit: false,
      rules: {
        name: [{ required: true, message: '请输入栏目', trigger: 'blur' }],
        ownerOrganId: [{ required: true, message: '请选择所属单位', trigger: 'blur' }],
        templateCode: [{ required: true, message: '请选择专题模板', trigger: 'blur' }],
        title: [{ required: true, message: '请输入专题标题', trigger: 'blur' }],
        recommendFlag: [{ required: true, message: '是否需要推荐专题', trigger: 'blur' }],
        imageFlag: [{ required: true, message: '是否图片栏目', trigger: 'blur' }],
        state: [{ required: true, message: '选择状态', trigger: 'blur' }]
      },
      tableOptionJS: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {},
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        columns: [
          {
            label: '车牌号',
            align: 'center',
            prop: 'carNumber'
          },
          {
            label: '维保开始时间',
            align: 'center',
            prop: 'maintenanceStartTime',
            minWidth: 180
          },
          {
            label: '维保结束时间',
            align: 'center',
            minWidth: 180,
            prop: 'maintenanceEndTime'
          },

          {
            label: '送修人员',
            align: 'center',
            prop: 'deliveryUserName'
          },
          {
            label: '维保类型',
            align: 'center',
            prop: 'maintenanceType',
            render: row => {
              return <span>{_maintenanceType[row]}</span>
            }
          },
          {
            label: '金额',
            align: 'center',
            prop: 'amount'
          },
          {
            label: '维修内容',
            align: 'center',
            prop: 'maintenanceContent'
          },
          {
            label: '详细描述',
            align: 'center',
            prop: 'maintenanceDetail'
          }
        ]
      },
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {},
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        columns: [
          {
            label: '申请单名称',
            minWidth: 180,
            align: 'center',
            prop: 'applyTitle'
          },
          {
            label: '申请单编号',
            align: 'center',
            prop: 'applyNo',
            minWidth: 180
          },
          {
            label: '申请人',
            align: 'center',
            prop: 'applicantName'
          },

          {
            label: '申请部门',
            align: 'center',
            prop: 'applicantDeptName'
          },
          {
            label: '出车时间',
            align: 'center',
            prop: 'departTime'
          },
          {
            label: '返回时间',
            align: 'center',
            prop: 'returnTime'
          },
          {
            label: '车牌号',
            align: 'center',
            prop: 'carNumber'
          },
          {
            label: '司机',
            align: 'center',
            prop: 'driverUserName'
          }
        ]
      },
      baseInfo: { vehicleInfoRoleStr: '' },
      baseForm: {
        listTypes: {
          typeList: getDictionaryListFromType('vehicle_type'),
          stateList: getDictionaryListFromType('vehicle_state')
        },
        formItems: [
          {
            label: '车牌号',
            prop: 'carNumber',
            type: 'input',
            disabled: true,
            bind: {
              maxlength: 23
            },
            span: 1
          },
          {
            label: '所属组织',
            prop: 'ownerOrgName',
            disabled: true,
            bind: {
              maxlength: 99
            },
            span: 1
          },
          {
            label: '使用组织',
            prop: 'vehicleInfoRoleStr',
            slotName: 'vehicleInfoRoleStr',
            disabled: true,
            bind: {
              maxlength: 99
            },
            span: 1
          },
          {
            label: '品牌',
            prop: 'brandName',
            disabled: true,
            bind: {
              maxlength: 99
            },
            span: 1
          },
          {
            label: '车辆类型',
            prop: 'vehicleType',
            disabled: true,
            type: 'select',
            listTypeName: 'typeList',
            span: 1
          },
          {
            label: '车辆型号',
            prop: 'vehicleModel',
            disabled: true,
            bind: {
              maxlength: 23
            },
            span: 1
          },
          {
            label: '车辆颜色',
            disabled: true,
            prop: 'vehicleColor',
            bind: {
              maxlength: 10
            },
            span: 1
          },
          {
            label: '车辆状态',
            disabled: true,
            prop: 'vehicleState',
            type: 'select',
            listTypeName: 'stateList',
            span: 1
          },

          {
            label: '核载人数',
            disabled: true,
            prop: 'fullLoadPeopleCount',
            bind: {
              maxlength: 99
            },
            span: 1
          },
          {
            label: '车辆里程数',
            prop: 'totalMileage',
            disabled: true,
            component: BaseAmount,
            bind: {
              maxlength: 7
            },
            span: 1
          },
          {
            label: '车辆识别码',
            disabled: true,
            prop: 'vin',
            span: 1
          },
          {
            label: '下次年检时间',
            disabled: true,
            prop: 'nextAnnualInspectionDate',
            type: 'date',
            bind: {
              valueFormat: 'yyyy-MM-dd',
              format: 'yyyy-MM-dd'
            }
          },
          {
            label: '保险到期时间',
            prop: 'insuranceEndDate',
            disabled: true,
            type: 'date',
            bind: {
              valueFormat: 'yyyy-MM-dd',
              format: 'yyyy-MM-dd'
            }
          },
          {
            label: '车辆照片',
            component: AccessoryUpload,
            prop: 'vehicleImagesList',
            bind: {
              title: '',
              showUpload: false,
              limit: 1,
              accept: '.jpg,.jpeg,.png'
            },
            //x
            event: {
              updateFileData: val => {
                this.baseInfo.vehicleImagesList = val
              }
            },
            span: 3
          }
        ]
      }
    }
  },
  created() {
    const { id } = this.$route.query
    this.isEdit = true
    this.getDetail()
  },
  methods: {
    cancel() {
      this.$router.go(-1)
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
    },
    handleCurrentChangeJS(val) {
      this.tableOptionJS.table.pageNum = val
      this.loadDataJS()
    },
    handleSizeChangeJS(val) {
      this.tableOptionJS.table.pageSize = val
      this.loadDataJS()
    },
    getDetail() {
      this.$commonGet('vehicle', 'getVehicleInfo', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
          this.baseInfo.vehicleInfoRoleStr = res.result.vehicleInfoRoleVos.map(item => item.visibleOrgName).join(',')
          this.loadData()
          this.loadDataJS()
        }
      })
    },
    loadDataJS() {
      const params = {
        carNumber: this.baseInfo.carNumber,
        pageNum: this.tableOptionJS.table.pageNum,
        pageSize: this.tableOptionJS.table.pageSize
      }
      this.$commonGet('vehicle', 'maintainList', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOptionJS.table.data = res.result.rows
          this.tableOptionJS.table.total = res.result.total
        } else {
          this.tableOptionJS.table.data = []
          this.tableOptionJS.table.total = 0
        }
      })
    },
    loadData() {
      const params = {
        vehicleId: this.baseInfo.id,
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      this.$commonGet('vehicle', 'pageQueryVehicle', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    }
  }
}
</script>
<style scoped>
.footer {
  margin-top: 30px;
  text-align: center;
}
</style>
