<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <card-title title="申请单详情">
      <tr-block-form
        ref="baseInfoForm"
        label-width="auto"
        :data="baseInfo"
        :span-size="3"
        :form-items="baseForm.formItems"
        :list-types="baseForm.listTypes"
        :rules="rules"
      ></tr-block-form>
    </card-title>
    <!-- <card-title title="审批"> -->
    <tr-card-title v-if="baseInfo.vehicleAssignFlag == '1'" title="分配车辆">
      <tr-block-form
        ref="baseInfoForm1"
        label-width="auto"
        :data="baseInfo.vehicleAssignVo"
        :span-size="3"
        :form-items="formItemsCL"
      ></tr-block-form>
    </tr-card-title>
    <tr-card-title title="审批">
      <tr-approve
        v-show="!$route.query.state || $route.query.state != 'new'"
        class="paddinglrb30"
        :process-key="baseInfo.processId"
        :user-id="$store.state.user.sysuser.id"
        :operation-url="operationUrl"
        :business-key="baseInfo.id"
        :is-approve="false"
        @back="cancel"
        @saveBack="saveBack"
        @handleSubmitAudit="handleSubmitBtnClick"
      ></tr-approve>
    </tr-card-title>
    <!-- </card-title> -->
    <div v-if="$route.query.state === 'new'" class="footer">
      <el-button @click="cancel">返 回</el-button>
    </div>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitleNewStyle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'
import { getDictionaryListFromType } from '@/utils'
import { TrApprove } from '@jxcc/tr-approve'
import '@jxcc/tr-approve/lib/index.css' // 引入css
import BaseMutUserChoiceEmail from '@/components/BaseMutUserChoiceEmail.vue'
import BaseOrganizationChoice from '@/components/base/BaseOrganizationChoice/BaseOrganizationChoice.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
export default {
  name: 'add',
  components: {
    GatewayUserChoice,
    CardTitle,
    BaseAmount,
    TrApprove,
    AccessoryUpload,
    BaseOrganizationChoice,
    BaseMutUserChoiceEmail
  },
  data() {
    return {
      isEdit: false,
      operationUrl: `/oaportal/oaVehicle/vehicleApply/operation`,
      rules: {
        applyTitle: [{ required: true, message: '请输入', trigger: 'blur' }],
        departTime: [{ required: true, message: '请选择', trigger: 'blur' }],
        returnTime: [{ required: true, message: '请选择', trigger: 'blur' }],
        applyType: [{ required: true, message: '请选择', trigger: 'blur' }],
        passengerCount: [{ required: true, message: '请输入', trigger: 'blur' }]
      },
      baseInfo: {
        userIds: '',
        applyTitle: '',
        applicantName: this.$store.state.user.sysuser.name,
        applicantId: this.$store.state.user.sysuser.id,
        applicantDeptName: this.$store.state.user.sysuser.allDeptId[0].organName,
        applicantDeptId: this.$store.state.user.sysuser.allDeptId[0].strId,
        applicantPositionName: this.$store.state.user.sysuser.allDeptId[0].positionName
      },
      formItemsCL: [
        {
          label: '车牌号:',
          prop: 'carNumber',
          type: 'input',

          disabled: true,
          span: 1
        },
        {
          label: '司机:',
          prop: 'driverUserName',
          type: 'input',

          disabled: true,
          span: 1
        },
        {
          label: '联系方式:',
          prop: 'phoneNo',
          type: 'input',

          disabled: true,
          span: 1
        }
      ],
      baseForm: {
        listTypes: {
          flowList: [],
          applyTypeList: getDictionaryListFromType('vehicle_apply_type'),
          vehicleTypeList: getDictionaryListFromType('vehicle_type')
        },
        formItems: [
          {
            label: '申请单名称：',
            prop: 'applyTitle',
            type: 'input',
            bind: {
              placeholder: '请输入50字以内的名称',
              maxlength: 50
            },
            disabled: true,
            span: 2.5
          },
          {
            label: '申请人',
            prop: 'applicantName',
            type: 'input',
            bind: {
              maxlength: 23
            },
            span: 1,
            disabled: true
          },
          {
            label: '申请部门：',
            prop: 'applicantDeptName',
            span: 1,
            disabled: true
          },
          {
            label: '职位',
            prop: 'applicantPositionName',
            span: 1,
            disabled: true
          },
          {
            label: '出车时间',
            prop: 'departTime',
            type: 'datetime',
            disabled: true,
            bind: {
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '返回时间',
            prop: 'returnTime',
            type: 'datetime',
            disabled: true,
            bind: {
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '用车类型',
            prop: 'applyType',
            disabled: true,
            type: 'select',
            listTypeName: 'applyTypeList',
            span: 1
          },
          {
            label: '其他',
            prop: 'applyTypeRemark',
            show: false,
            disabled: true,
            span: 1
          },
          {
            label: '所需车型',
            prop: 'expectVehicleType',
            type: 'select',
            disabled: true,
            listTypeName: 'vehicleTypeList',
            span: 1
          },

          {
            label: '乘车人数',
            prop: 'passengerCount',
            component: BaseAmount,
            disabled: true,
            bind: {
              decimal: 0,
              max: 99999
            },

            span: 1
          },
          {
            label: '乘车人员',
            prop: 'passengerList',
            disabled: true,
            component: BaseMutUserChoiceEmail,
            bind: {
              orgId: 1,
              multiple: true,
              backArray: true
            },
            span: 1
          },
          {
            label: '审批流程',
            prop: 'processId',
            type: 'select',
            disabled: true,
            listTypeName: 'flowList',
            labelKey: 'processName',
            valueKey: 'processId',
            span: 1
          },
          {
            label: '用车事由',
            prop: 'applyReason',
            type: 'textarea',
            disabled: true,
            bind: {
              minlength: 1,
              maxlength: 256
            },
            span: 3
          },
          {
            label: '车辆要求',
            prop: 'vehicleRequirement',
            type: 'textarea',
            disabled: true,

            bind: {
              minlength: 1,
              maxlength: 256
            },
            span: 3
          },
          {
            label: '文档附件',
            component: AccessoryUpload,
            prop: 'fileList',
            bind: {
              title: '',
              showUpload: false,
              limit: 1
            },
            //x
            event: {
              updateFileData: val => {
                this.baseInfo.fileList = val
              }
            },
            span: 3
          }
        ]
      }
    }
  },
  watch: {
    'baseInfo.applyType'(newVal) {
      this.baseForm.formItems.map(item => {
        if (item.prop === 'applyTypeRemark') {
          item.show = newVal === 'other'
        }
      })
    }
  },
  created() {
    const { id } = this.$route.query
    this.getPageQuery()
    if (id) {
      this.isEdit = true
      this.getDetail()
    } else {
      this.isEdit = false
    }
    console.log(this.$store.state.user.sysuser)

    this.baseInfo.applyTitle = this.$store.state.user.sysuser.name + '用车申请' + this.getCurrentDateTime()
  },
  methods: {
    cancel() {
      this.$router.go(-1)
    },
    getCurrentDateTime() {
      const now = new Date()
      const year = now.getFullYear()
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const day = String(now.getDate()).padStart(2, '0')
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const seconds = String(now.getSeconds()).padStart(2, '0')

      return `${year}${month}${day}${hours}${minutes}${seconds}`
    },
    handleSubmitBtnClick(val) {
      this.$commonPost('vehicle', 'vehicleApplyAudit', val).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.cancel()
        }
      })
    },
    saveBack(val) {
      this.$message.success('操作成功')
      this.cancel()
    },

    getPageQuery() {
      const param = {
        status: 1,
        pageNum: 1,
        pageSize: 1000,
        processType: 'vehicle'
      }
      this.$commonGet('workflow', 'pageQueryByPositionOrgId', param).then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.flowList = res.result.records
        }
      })
    },
    getDetail() {
      this.$commonGet('vehicle', 'getApplyInfo', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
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
