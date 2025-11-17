<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <card-title title="司机详情">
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
    <div class="paddinglr30">
      <tr-card-title title="出车情况">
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
      </tr-card-title>
    </div>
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
  name: 'view',
  components: {
    GatewayUserChoice,
    CardTitle,
    BaseAmount,
    AccessoryUpload,
    BaseOrganizationChoice,
    BaseMutUserChoiceEmail
  },
  data() {
    return {
      isEdit: false,
      // rules: {
      //   driverUserId: [{ required: true, message: '请选择司机', trigger: 'blur' }],
      //   phoneNo: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
      // },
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
            label: '出车开始时间',
            minWidth: 180,
            align: 'center',
            prop: 'departTime'
          },
          {
            label: '出车结束时间',
            minWidth: 180,
            align: 'center',
            prop: 'returnTime'
          },
          {
            label: '申请人',
            minWidth: 180,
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
            label: '车牌号',
            align: 'center',
            prop: 'carNumber',
            minWidth: 180
          },
          {
            label: '备注',
            align: 'center',
            prop: 'applyReason',
            minWidth: 180
          }
        ]
      },
      baseInfo: {
        userIds: '',
        processName: '',
        ownerOrganCode: '',
        ownerOrganName: '',
        slevel: '',
        birthDate: ''
      },
      baseForm: {
        listTypes: {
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
            disabled: true,
            prop: 'driverUserId',
            component: BaseMutUserChoiceEmail,
            bind: {
              disabled: true,
              orgId: this.$store.state.user.buss_organ_id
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
            prop: 'ownerOrgName',
            type: 'input',
            disabled: true,
            span: 1
          },
          {
            label: '联系方式',
            prop: 'phoneNo',
            disabled: true,
            span: 1,
            component: BaseAmount,
            bind: {
              maxlength: 11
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
            disabled: true,
            span: 1
          },
          {
            label: '驾照领取时间',
            disabled: true,
            prop: 'firstDrivingLicenseDate',
            type: 'date',
            bind: {
              valueFormat: 'yyyy-MM-dd',
              format: 'yyyy-MM-dd'
            }
          },
          {
            label: '驾照有效期',
            disabled: true,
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
  async created() {
    const { id } = this.$route.query
    this.isEdit = true
    await this.getDetail()
  },
  methods: {
    cancel() {
      this.$router.go(-1)
    },

    async getDetail() {
      this.$commonGet('vehicle', 'queryById', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
          this.loadData()
        }
      })
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
    },
    loadData() {
      const params = {
        driverUserId: this.baseInfo.driverUserId,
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
