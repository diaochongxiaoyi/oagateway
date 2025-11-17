<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <card-title :title="$route.query.id ? '编辑车辆' : '添加车辆'">
      <tr-block-form
        ref="baseInfoForm"
        label-width="auto"
        :data="baseInfo"
        :span-size="3"
        :form-items="baseForm.formItems"
        :list-types="baseForm.listTypes"
        :rules="rules"
      >
        <template #vehicleInfoRoleStr>
          <gateway-organ-choice
            v-model="baseInfo.vehicleInfoRoleStr"
            :back-string="false"
            multiple
            :disabled="$route.query.type === 'detail'"
          ></gateway-organ-choice> </template
      ></tr-block-form>
    </card-title>
    <div class="footer">
      <el-button @click="cancel">返 回</el-button>
      <el-button type="primary" @click="submit">保 存</el-button>
    </div>
  </div>
</template>
<script>
import GatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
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
    BaseMutUserChoiceEmail,
    GatewayOrganChoice
  },
  data() {
    return {
      isEdit: false,
      rules: {
        vehicleInfoRoleStr: [{ required: true, message: '请选择使用组织', trigger: 'change' }],
        ownerOrgId: [{ required: true, message: '请输入所属组织', trigger: 'blur' }],
        carNumber: [{ required: true, message: '请输入车牌号', trigger: 'blur' }],
        vehicleType: [{ required: true, message: '请选择', trigger: 'blur' }],
        vehicleState: [{ required: true, message: '请选择', trigger: 'blur' }],
        fullLoadPeopleCount: [{ required: true, message: '请输入', trigger: 'blur' }]
      },
      baseInfo: {
        userIds: '',
        processName: '',
        ownerOrganCode: '',
        ownerOrgName: '',
        slevel: '',
        groupFlag: ''
      },
      baseForm: {
        listTypes: {
          sysCodeList: [],
          typeList: getDictionaryListFromType('vehicle_type'),
          stateList: getDictionaryListFromType('vehicle_state')
        },
        formItems: [
          {
            label: '车牌号',
            prop: 'carNumber',
            type: 'input',
            bind: {
              maxlength: 23
            },
            span: 1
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
            label: '使用组织',
            slotName: 'vehicleInfoRoleStr',
            prop: 'vehicleInfoRoleStr',
            span: 1
          },
          {
            label: '品牌',
            prop: 'brandName',
            bind: {
              maxlength: 99
            },
            span: 1
          },
          {
            label: '车辆类型',
            prop: 'vehicleType',
            type: 'select',
            listTypeName: 'typeList',
            span: 1
          },
          {
            label: '车辆型号',
            prop: 'vehicleModel',
            bind: {
              maxlength: 23
            },
            span: 1
          },
          {
            label: '车辆颜色',
            prop: 'vehicleColor',
            bind: {
              maxlength: 10
            },
            span: 1
          },
          {
            label: '车辆状态',
            prop: 'vehicleState',
            type: 'select',
            listTypeName: 'stateList',
            span: 1
          },

          {
            label: '核载人数',
            prop: 'fullLoadPeopleCount',
            component: BaseAmount,
            bind: {
              max: 9999
            },
            span: 1
          },
          {
            label: '车辆里程数',
            prop: 'totalMileage',
            component: BaseAmount,
            bind: {
              max: 99999999999999,
              integer: true
            },
            span: 1
          },
          {
            label: '车辆识别码',
            prop: 'vin',
            bind: {
              maxlength: 32
            },
            span: 1
          },
          {
            label: '下次年检时间',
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
              limit: 10,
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
    this.getListBySysCodeList()
    if (id) {
      this.isEdit = true
      this.getDetail()
    } else {
      this.isEdit = false
    }
  },
  methods: {
    cancel() {
      this.$router.go(-1)
    },
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['vehicle_message'] }).then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.sysCodeList = res.result
          if (Array.isArray(res.result) && res.result.length === 1) {
            this.baseInfo.ownerOrgId = res.result[0].orgId
          }
        }
      })
    },
    getDetail() {
      this.$commonGet('vehicle', 'getVehicleInfo', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
          this.baseInfo.vehicleInfoRoleStr = res.result.vehicleInfoRoleVos.map(item => item.visibleOrgId).join(',')
          this.baseInfo.vehicleInfoRoleVos = []
        }
      })
    },
    submit() {
      this.$refs['baseInfoForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          const orgItem = this.baseForm.listTypes.sysCodeList.find(item => item.orgId === this.baseInfo.ownerOrgId)
          if (orgItem) {
            this.baseInfo.ownerOrgName = orgItem.orgName
          }
          debugger
          this.$commonPost('vehicle', 'vehicleSaveOrUpdate', this.baseInfo).then(res => {
            if (res && res.code === 200) {
              this.$message.success('操作成功！')
              this.$router.go(-1)
            }
          })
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
