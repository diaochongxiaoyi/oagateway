<template>
  <div>
    <card-title :title="$route.query.id ? '编辑申请单' : '新建申请单'">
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
      <el-button type="primary" @click="save()">保 存</el-button>
      <el-button type="primary" @click="submitVehicle()">提 交</el-button>
    </div>
    <el-dialog title="人员选择" :visible.sync="diaVisible" :show-close="false" :close-on-press-escape="false" :close-on-click-modal="false">
      <div class="dialog">
        <approve-form
          ref="approveForm"
          :radio-array="workflowInfo.btnList"
          :workflow-info="workflowInfo"
          :is-start-node="true"
          :hide-choose-path-slot="true"
          :org-list="orgList"
          @handleSubmitAudit="submit"
        >
        </approve-form>
        <div class="footer" style="text-align: right">
          <el-button @click="saveBack">取消</el-button>
          <el-button type="primary" @click="submityAudit">提交</el-button>
        </div>
      </div>
    </el-dialog>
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
import ApproveForm from '@/views/modules/collaborative-approval/components/ApproveForm.vue'

export default {
  name: 'add',
  components: {
    ApproveForm,
    GatewayUserChoice,
    CardTitle,
    BaseAmount,
    AccessoryUpload,
    BaseOrganizationChoice,
    BaseMutUserChoiceEmail
  },
  data() {
    return {
      orgList: [],
      workflowInfo: {},
      diaVisible: false,
      isEdit: false,
      rules: {
        ownerOrgId: [{ required: true, message: '请输入', trigger: 'blur' }],
        processId: [{ required: true, message: '请输入', trigger: 'blur' }],
        applyTitle: [{ required: true, message: '请输入', trigger: 'blur' }],
        departTime: [{ required: true, message: '请选择', trigger: 'blur' }],
        returnTime: [{ required: true, message: '请选择', trigger: 'blur' }],
        applyType: [{ required: true, message: '请选择', trigger: 'blur' }],
        passengerCount: [{ required: true, message: '请输入', trigger: 'blur' }],
        applyTypeRemark: [{ required: false, message: '请输入', trigger: 'blur' }]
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
      baseForm: {
        listTypes: {
          flowList: [],
          sysCodeList: [],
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
            label: '车辆所属单位',
            prop: 'ownerOrgId',
            type: 'select',
            listTypeName: 'sysCodeList',
            labelKey: 'ownerOrgName',
            valueKey: 'ownerOrgId',
            bind: {
              multiple: false,
              orgId: 1
            },
            span: 1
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
            bind: {
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '返回时间',
            prop: 'returnTime',
            type: 'datetime',
            bind: {
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '用车类型',
            prop: 'applyType',
            type: 'select',
            listTypeName: 'applyTypeList',
            span: 1
          },
          {
            label: '其他',
            prop: 'applyTypeRemark',
            show: false,
            span: 1
          },
          {
            label: '所需车型',
            prop: 'expectVehicleType',
            type: 'select',
            listTypeName: 'vehicleTypeList',
            span: 1
          },

          {
            label: '乘车人数',
            prop: 'passengerCount',
            component: BaseAmount,
            bind: {
              decimal: 0,
              max: 99999
            },

            span: 1
          },
          {
            label: '乘车人员',
            prop: 'passengerList',
            component: GatewayUserChoice,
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
            disabled: false,
            listTypeName: 'flowList',
            labelKey: 'processName',
            valueKey: 'processId',
            span: 1
          },
          {
            label: '用车事由',
            prop: 'applyReason',
            type: 'textarea',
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
              limit: 10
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
          this.rules.applyTypeRemark[0].required = newVal === 'other'
        }
      })
    }
  },
  created() {
    const { id } = this.$route.query
    this.getPageQuery()
    this.affiliatedUnit()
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
    saveBack() {
      this.diaVisible = false
    },
    getxml(res) {
      const _prams = {
        businessKey: res.result.businessKey,
        processKey: res.result.processKey,
        userId: this.$store.getters.userId,
        mode: 'view'
      }
      this.$commonGet('workflow-instance', 'initTaskAndXml', _prams).then(res => {
        if (res.result && res.result.isStartNode) {
          this.workflowInfo = res.result.init || {}
          this.diaVisible = true
        } else {
          this.$message.success('操作成功！')
          this.$router.go(-1)
        }
      })
    },
    submityAudit() {
      this.$refs.approveForm.submit()
    },
    async submit(data) {
      const params = {
        ...data,
        businessKey: this.workflowInfo.businessKey,
        processKey: this.workflowInfo.processKey,
        btnList: this.workflowInfo.btnList,
        userId: this.$store.getters.userId,
        taskId: this.workflowInfo.taskId,
        subProcessKey: this.workflowInfo.subProcessKey,
        sendTodoFlag: true // 发送待办
      }
      // 下个节点是会签的处理
      if (data.assigneeList && params.btnList && params.btnList.length > 0) {
        const assigneeList = (Array.isArray(data.assigneeList) ? data.assigneeList : data.assigneeList.split(',')).map(String)
        params.btnList[0].params = {
          assigneeList
        }
      }
      if (!params.toUserId || (Array.isArray(params?.toUserId) && params.toUserId.length === 0)) {
        params.toUserId = null
      }

      let formData = null
      if (this.$refs.trFormBuilderRef) {
        formData = this.$refs.trFormBuilderRef.getPlainFormData()
        if (formData) {
          params.formData = formData
        }
      }

      if (this.workflowInfo.formDataId) {
        const formInfo = {
          entityId: this.workflowInfo.formDataId,
          formCode: this.saveModel.formCode,
          formVersion: this.saveModel.formVersion,
          sysId: this.saveModel.sysId
        }
        const resp = await this.$commonGet('form-design', 'getFormData', formInfo)
        if (resp?.result) {
          params.formData = resp?.result
        }
      }
      this.$commonPost('vehicle', 'vehicleApplyAudit', params)
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$message.success('流程发起成功！')
            this.diaVisible = false
            this._saveBack()
          }
        })
        .catch(err => {
          console.log('err = ', err)
        })
    },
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
          if (this.baseForm.listTypes.flowList.length === 1) {
            this.baseInfo.processId = this.baseForm.listTypes.flowList[0].processId
          }
        }
      })
    },
    affiliatedUnit() {
      this.$commonGet('vehicle', 'affiliatedUnit').then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.sysCodeList = res.result
          if (Array.isArray(res.result) && res.result.length === 1) {
            this.baseInfo.ownerOrgId = res.result[0].ownerOrgId
          }
        }
      })
    },
    getDetail() {
      this.$commonGet('vehicle', 'getApplyInfo', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
        }
      })
    },
    submitVehicle() {
      this.$refs['baseInfoForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          const orgItem = this.baseForm.listTypes.sysCodeList.find(item => item.ownerOrgId === this.baseInfo.ownerOrgId)
          const _processItem = this.baseForm.listTypes.flowList.find(item => item.processId === this.baseInfo.processId)
          if (_processItem) {
            this.baseInfo.processVersion = _processItem.processVersion
            this.baseInfo.processName = _processItem.processName
          }
          if (orgItem) {
            this.baseInfo.ownerOrgName = orgItem.ownerOrgName
          }
          if (this.baseInfo.processId) {
            const flow = this.baseForm.listTypes.flowList.find(item => item.processId === this.baseInfo.processId)
            this.baseInfo.processName = flow.processName
            this.baseInfo.processVersion = flow.processVersion
          }
          this.$commonPost('vehicle', 'submitApply', this.baseInfo).then(res => {
            if (res && res.code === 200) {
              if (res.result.processKey) {
                this.getxml(res)
              } else {
                this.$message.success('操作成功！')
                this.$router.go(-1)
              }
            }
          })
        }
      })
    },
    save() {
      if (this.baseInfo.applyTitle == '') {
        this.$message.warning('请填写申请单名称')
        return
      }
      const orgItem = this.baseForm.listTypes.sysCodeList.find(item => item.ownerOrgId === this.baseInfo.ownerOrgId)
      const _processItem = this.baseForm.listTypes.flowList.find(item => item.processId === this.baseInfo.processId)
      if (orgItem) {
        this.baseInfo.ownerOrgName = orgItem.ownerOrgName
      }
      if (_processItem) {
        this.baseInfo.processVersion = _processItem.processVersion
        this.baseInfo.processName = _processItem.processName
      }
      this.$commonPost('vehicle', 'saveOrUpdateApply', this.baseInfo).then(res => {
        if (res && res.code === 200) {
          this.$message.success('操作成功！')
          this.$router.go(-1)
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
