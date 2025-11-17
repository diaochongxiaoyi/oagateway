<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <card-title title="记录详情">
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
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
export default {
  name: 'add',
  components: {
    GatewayUserChoice,
    CardTitle,
    BaseAmount,
    AccessoryUpload,
    BaseMutUserChoiceEmail
  },
  data() {
    return {
      isEdit: false,
      rules: {
        maintenanceStartTime: [{ required: true, message: '请选择', trigger: 'change' }],
        carNumber: [{ required: true, message: '请选择', trigger: 'change' }],
        maintenanceType: [{ required: true, message: '请选择', trigger: 'change' }],
        title: [{ required: true, message: '请输入专题标题', trigger: 'change' }]
      },
      baseInfo: {
        carNumber: '',
        vehicleId: ''
      },
      baseForm: {
        listTypes: {
          carNumberList: [],
          maintenanceTypeList: getDictionaryListFromType('vehicle_maintenance_type'),
          stateList: getDictionaryListFromType('topic_state')
        },
        formItems: [
          {
            label: '车牌号',
            prop: 'carNumber',
            span: 1,
            disabled: true
          },
          {
            label: '维保开始时间',
            disabled: true,
            prop: 'maintenanceStartTime',
            type: 'datetime',
            bind: {
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '维保结束时间',
            disabled: true,
            prop: 'maintenanceEndTime',
            type: 'datetime',
            bind: {
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '送修人员',
            disabled: true,
            prop: 'deliveryUserId',
            span: 1,
            component: BaseMutUserChoiceEmail,
            bind: {
              orgId: this.$store.state.user.buss_organ_id
            }
          },

          {
            label: '维保类型',
            disabled: true,
            prop: 'maintenanceType',
            type: 'select',
            listTypeName: 'maintenanceTypeList',
            span: 1
          },

          {
            label: '金额(元)',
            prop: 'amount',
            disabled: true,
            component: BaseAmount,
            bind: {
              maxlength: 11
            },
            span: 1
          },
          {
            label: '维修内容',
            disabled: true,
            prop: 'maintenanceContent',
            span: 1
          },
          {
            label: '详细描述',
            prop: 'maintenanceDetail',
            disabled: true,
            type: 'textarea',
            bind: {
              placeholder: '请输入255字以内',
              maxlength: 255
            },
            span: 2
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
  created() {
    const { id } = this.$route.query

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
    getDetail() {
      this.$commonGet('vehicle', 'getMaintainInfo', { id: this.$route.query.id }).then(res => {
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
