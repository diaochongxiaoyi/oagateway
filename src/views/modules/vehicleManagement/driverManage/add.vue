<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <card-title :title="$route.query.id ? '编辑司机' : '添加司机'">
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
      <el-button type="primary" @click="submit">保 存</el-button>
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
        ownerOrgId: [{ required: true, message: '请输入所属组织', trigger: 'blur' }],
        driverUserId: [{ required: true, message: '请选择司机', trigger: 'blur' }],
        phoneNo: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
      },
      baseInfo: {
        userIds: '',
        processName: '',
        ownerOrganCode: '',
        ownerOrganName: '',
        phoneNo: '',
        birthDate: ''
      },
      baseForm: {
        listTypes: {
          sysCodeList: [],
          approveBtnList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ],
          sexList: [
            { label: '男', value: 1 },
            { label: '女', value: 2 }
          ],
          stateList: getDictionaryListFromType('topic_state')
        },
        formItems: [
          {
            label: '司机姓名',
            disabled: this.$route.query.id ? true : false,
            prop: 'driverUserId',
            component: BaseMutUserChoiceEmail,
            bind: {
              showTXL: false,
              disabled: this.$route.query.id ? true : false,
              orgId: 1
            },

            event: {
              selectData: e => {
                this.baseInfo.birthDate = e.birthDate
                this.baseInfo.age = this.calculateAge(e.birthDate) // 计算年龄
                this.baseInfo.gender = this.calculateGender(e.identityCard) // 计算性别
                console.log(e, 99)
              }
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
            label: '联系方式',
            prop: 'phoneNo',
            span: 1,
            type: 'input',
            bind: {
              maxlength: 11
            },
            event: {
              change: val => {
                const phonePattern = /^\d+$/
                if (!phonePattern.test(val)) {
                  this.baseInfo.phoneNo = '' // 如果输入无效，则清空输入
                } else {
                  this.baseInfo.phoneNo = val // 如果输入有效，则更新 baseInfo.phoneNo
                }
              }
            }
          },
          {
            label: '性别',
            prop: 'gender',
            type: 'input',
            disabled: true,
            span: 1
          },

          {
            label: '出生日期',
            prop: 'birthDate',
            type: 'input',
            disabled: true,
            span: 1
          },
          {
            label: '年龄',
            prop: 'age',
            disabled: true,
            span: 1
          },
          {
            label: '准驾车型',
            prop: 'permitDrivingType',
            type: 'input',
            span: 1
          },
          {
            label: '驾照领取时间',
            prop: 'firstDrivingLicenseDate',
            type: 'date',
            bind: {
              valueFormat: 'yyyy-MM-dd',
              format: 'yyyy-MM-dd'
            }
          },
          {
            label: '驾照有效期',
            prop: 'drivingLicenseEndDate',
            type: 'date',
            bind: {
              valueFormat: 'yyyy-MM-dd',
              format: 'yyyy-MM-dd'
            }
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
      this.$commonGet('vehicle', 'queryById', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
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
          this.$commonPost('vehicle', 'saveOrUpdate', this.baseInfo).then(res => {
            if (res && res.code === 200) {
              this.$message.success('操作成功！')
              this.$router.go(-1)
            }
          })
        }
      })
    },
    calculateAge(birthDate) {
      const birth = new Date(birthDate)
      const today = new Date()
      let age = today.getFullYear() - birth.getFullYear()
      const monthDiff = today.getMonth() - birth.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--
      }
      return age
    },
    calculateGender(identityCard) {
      if (!identityCard) return ''
      const genderCode = identityCard.charAt(identityCard.length - 2)
      return genderCode % 2 === 0 ? '女' : '男'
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
