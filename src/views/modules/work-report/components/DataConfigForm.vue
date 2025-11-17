<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-07-17 16:11:59
-->
<template>
  <div class="form-container">
    <tr-card-title title="基本信息">
      <tr-block-form ref="tr-block-form" :rules="rules" label-width="100px" :list-types="listTypes" :form-items="formItems" :data="data">
        <template #templateIcon>
          <icon-uploader
            v-model="data.templateIcon"
            :text-mode="isDisabled"
            @change="
              () => {
                $refs['tr-block-form'] && $refs['tr-block-form'].$refs['tr-block-form'].validateField('templateIcon')
              }
            "
          />
        </template>
      </tr-block-form>
    </tr-card-title>
    <tr-card-title title="权限设置">
      <tr-block-form ref="tr-block-form1" label-width="100px" :list-types="listTypes" :form-items="formItems1" :data="data">
        <template #mbgly>
          <gateway-user-choice v-model="data.managerUserIdList" :org-id="organIdList" title="选择人员" multiple :init-data="organList">
          </gateway-user-choice>
        </template>
        <template #hbdx>
          <gateway-user-choice
            v-model="data.reportReceiveUserIdList"
            :org-id="organIdList"
            title="选择人员"
            multiple
            :init-data="organList"
          >
          </gateway-user-choice>
        </template>
        <template #tbry>
          <el-col :span="9">
            <gateway-user-choice v-model="data.fillUserIdList" :org-id="organIdList" title="选择人员" multiple :init-data="organList">
            </gateway-user-choice>
          </el-col>
          <el-col :span="9">
            <base-organization-choice-email
              :id="$store.state.user.buss_organ_id"
              v-model="data.fillDeptIdList"
              :org-list="orgList"
              :disabled="disabledView"
              :organ-id-list="organIdList"
              :org-id="orgList && Array.isArray(orgList) && orgList.length > 0 ? orgList.map(i => i.id) : $store.state.user.buss_organ_id"
              multiple
              @getOrgInfo="setDept"
            ></base-organization-choice-email>
          </el-col>
        </template>
      </tr-block-form>
    </tr-card-title>
    <tr-card-title title="填报设置">
      <tr-block-form ref="tr-block-form2" label-width="100px" :list-types="listTypes" :form-items="formItems2" :data="data">
        <template #frequencyConfigList>
          <el-date-picker
            v-show="data.frequencyType === 'notFixed'"
            v-model="data.fillDeadlineDate"
            value-format="yyyy-MM-dd"
            type="date"
            placeholder="选择日期"
          >
          </el-date-picker>
          <el-cascader
            v-show="data.frequencyType !== 'notFixed'"
            v-model="data.frequencyConfigList"
            :options="dateOptions"
            :props="{ expandTrigger: 'hover' }"
            @change="handleChange"
          ></el-cascader>
        </template>
      </tr-block-form>
      <tr-block-form ref="tr-block-form3" label-width="150px" :list-types="listTypes" :form-items="formItems3" :data="data">
        <template #zdtx>
          <el-switch v-model="data.remindUserFillFlag" :disabled="disabledView" :active-value="1" :inactive-value="0"> </el-switch>
        </template>
        <template #txsj>
          截至填报前
          <el-input-number
            v-model="data.remindAdvanceHour"
            :disabled="disabledView"
            :precision="0"
            :min="1"
            :max="100"
            label="描述文字"
          ></el-input-number>
          小时
        </template>
        <template #dxtx>
          <el-switch v-model="data.remindSendSmsFlag" :disabled="disabledView" :active-value="1" :inactive-value="0"> </el-switch>
        </template>
        <template #yxxg>
          <el-switch v-model="data.updateAfterDeadlineFlag" :disabled="disabledView" :active-value="1" :inactive-value="0"> </el-switch>
        </template>
        <template #tjdf>
          <el-switch v-model="data.repeatFillFlag" :disabled="disabledView" :active-value="1" :inactive-value="0"> </el-switch>
        </template>
      </tr-block-form>
    </tr-card-title>
  </div>
</template>
<script>
const timeDate = [
  { label: '0时', value: '0' },
  { label: '1时', value: '1' },
  { label: '2时', value: '2' },
  { label: '3时', value: '3' },
  { label: '4时', value: '4' },
  { label: '5时', value: '5' },
  { label: '6时', value: '6' },
  { label: '7时', value: '7' },
  { label: '8时', value: '8' },
  { label: '9时', value: '9' },
  { label: '10时', value: '10' },
  { label: '11时', value: '11' },
  { label: '12时', value: '12' },
  { label: '13时', value: '13' },
  { label: '14时', value: '14' },
  { label: '15时', value: '15' },
  { label: '16时', value: '16' },
  { label: '17时', value: '17' },
  { label: '18时', value: '18' },
  { label: '19时', value: '19' },
  { label: '20时', value: '20' },
  { label: '21时', value: '21' },
  { label: '22时', value: '22' },
  { label: '23时', value: '23' }
]
const weekDate = [
  { label: '周一', value: '1', children: timeDate },
  { label: '周二', value: '2', children: timeDate },
  { label: '周三', value: '3', children: timeDate },
  { label: '周四', value: '4', children: timeDate },
  { label: '周五', value: '5', children: timeDate },
  { label: '周六', value: '6', children: timeDate },
  { label: '周日', value: '7', children: timeDate }
]
const monthDate = [
  { label: '1号', value: '1', children: timeDate },
  { label: '2号', value: '2', children: timeDate },
  { label: '3号', value: '3', children: timeDate },
  { label: '4号', value: '4', children: timeDate },
  { label: '5号', value: '5', children: timeDate },
  { label: '6号', value: '6', children: timeDate },
  { label: '7号', value: '7', children: timeDate },
  { label: '8号', value: '8', children: timeDate },
  { label: '9号', value: '9', children: timeDate },
  { label: '10号', value: '10', children: timeDate },
  { label: '11号', value: '11', children: timeDate },
  { label: '12号', value: '12', children: timeDate },
  { label: '13号', value: '13', children: timeDate },
  { label: '14号', value: '14', children: timeDate },
  { label: '15号', value: '15', children: timeDate },
  { label: '16号', value: '16', children: timeDate },
  { label: '17号', value: '17', children: timeDate },
  { label: '18号', value: '18', children: timeDate },
  { label: '19号', value: '19', children: timeDate },
  { label: '20号', value: '20', children: timeDate },
  { label: '21号', value: '21', children: timeDate },
  { label: '22号', value: '22', children: timeDate },
  { label: '23号', value: '23', children: timeDate },
  { label: '24号', value: '24', children: timeDate },
  { label: '25号', value: '25', children: timeDate },
  { label: '26号', value: '26', children: timeDate },
  { label: '27号', value: '27', children: timeDate },
  { label: '28号', value: '28', children: timeDate },
  { label: '29号', value: '29', children: timeDate },
  { label: '30号', value: '30', children: timeDate },
  { label: '31号', value: '31', children: timeDate }
]
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import attachcolumnsMixins from '../../../../mixins/attachcolumns-mixins'
import BaseOrganizationChoiceEmail from '@/components/BaseOrganizationChoiceEmail.vue'
import BaseMutUserChoiceEmail from '@/components/BaseMutUserChoiceEmail.vue'
import { getDictionaryListFromType } from '@/utils'
import IconUploader from './IconUploader.vue'

export default {
  name: 'DataConfigForm',
  components: {
    BaseMutUserChoiceEmail,
    BaseOrganizationChoiceEmail,
    GatewayUserChoice,
    IconUploader
  },
  mixins: [attachcolumnsMixins],
  props: {
    saveModel: {
      type: Object,
      default: () => {}
    },
    // add edit view detail copy
    mode: {
      type: String,
      default: 'add'
    },
    isDisabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      rules: {
        templateIcon: [{ required: true, message: '请选择图标', trigger: 'blur' }]
      },
      organList: [],
      listTypes: {
        frequencyList: getDictionaryListFromType('ReportTemplateFrequencyType')
      },
      disabledView: this.mode === 'view' ? true : false,
      dateOptions: null,
      formItems: [
        {
          label: '模板名称',
          prop: 'templateName',
          disabled: this.mode === 'view',
          bind: {
            minlength: 1,
            maxlength: 199
          },
          rules: [{ required: true, message: '请输入名称！' }]
        },
        {
          label: '所属组织',
          prop: 'bussOrganName',
          disabled: true
        },
        {
          label: '图标',
          prop: 'templateIcon',
          slotName: 'templateIcon'
        },
        {
          label: '模板描述',
          prop: 'templateRemark',
          disabled: this.mode === 'view',
          bind: {
            minlength: 1,
            maxlength: 199
          },
          span: 3,
          type: 'textarea'
        }
      ],
      formItems1: [
        {
          label: '模板管理员',
          prop: 'mbgly',
          slotName: 'mbgly'
        },
        {
          label: '汇报对象',
          prop: 'hbdx',
          slotName: 'hbdx'
        },
        {
          label: '填报人员',
          prop: 'tbry',
          span: 4,
          bind: {
            required: true
          },
          slotName: 'tbry'
        }
      ],
      formItems2: [
        {
          label: '填报频率',
          prop: 'frequencyType',
          type: 'select',
          listTypeName: 'frequencyList'
        },
        {
          label: '截止填报时间',
          prop: 'frequencyConfigList',
          span: 1,
          slotName: 'frequencyConfigList'
        }
      ],
      formItems3: [
        {
          label: '自动提醒未提交的人',
          prop: 'zdtx',
          slotName: 'zdtx'
        },
        {
          label: '截止填报后允许修改',
          prop: 'yxxg',
          slotName: 'yxxg'
        },
        {
          label: '提醒时间',
          prop: 'txsj',
          slotName: 'txsj'
        },
        {
          label: '短信提醒',
          prop: 'dxtx',
          slotName: 'dxtx'
        }
      ],
      data: {
        frequencyConfigList: null,
        frequencyType: 'notFixed',
        remindAdvanceHour: 2,
        bussOrganName: '',
        remindUserFillFlag: 1,
        repeatFillFlag: 1,
        templateIcon: '',
        managerUserIdList: [],
        reportReceiveUserIdList: []
      },
      jzsj: null,
      orgList: null,
      organIdList: [this.$store.state.user.buss_organ_id]
    }
  },
  watch: {
    saveModel: {
      handler(val) {
        if (val) {
          this.data = this.saveModel
          this.jzsj = this.saveModel.frequencyConfigList
        }
      }
    },
    'data.frequencyType': {
      handler(nVal, oVal) {
        if (nVal != 'notFixed') {
          // this.data.fillDeadlineDate = null
          if (nVal === 'byDay') {
            this.dateOptions = [
              { label: '当天', value: 'currentCycle', children: timeDate },
              { label: '下一天', value: 'nextCycle', children: timeDate }
            ]
          } else if (nVal === 'byWeek') {
            this.dateOptions = [
              {
                label: '本周',
                value: 'currentCycle',
                children: weekDate
              },
              { label: '下周', value: 'nextCycle', children: weekDate }
            ]
          } else if (nVal === 'byMonth') {
            this.dateOptions = [
              {
                label: '本月',
                value: 'currentCycle',
                children: monthDate
              },
              { label: '下月', value: 'nextCycle', children: monthDate }
            ]
          }
          this.formItems2.forEach(item => {
            if (item.prop === 'frequencyConfigList') {
              item.rules = [{ required: true, message: '当前字段为必填项！' }]
            }
          })
          this.formItems3 = this.formItems3.filter(item => {
            return item.prop != 'tjdf'
          })
        } else {
          this.formItems3.push({
            label: '允许提交多份',
            prop: 'tjdf',
            slotName: 'tjdf'
          })
          this.formItems2.forEach(item => {
            if (item.prop === 'frequencyConfigList') {
              item.rules = [{ required: false, message: '当前字段为必填项！' }]
            }
          })
        }
        this.data.frequencyConfigList = null
        if (this.jzsj) {
          this.data.frequencyConfigList = this.jzsj
        }
      },
      immediate: true
    }
  },
  created() {
    this.getOrganList()
    this.getOrgName()
    if (!this.$route.query.mode) {
      this.$set(this.data, 'managerUserIdList', [this.$store.getters.sysuser.id])
      this.$set(this.data, 'reportReceiveUserIdList', [this.$store.getters.sysuser.id])
    }
    if (this.mode != 'add' && this.mode != 'copy') {
      this.formItems2.map(item => {
        if (item.prop === 'frequencyType') {
          item.disabled = true
        }
      })
    }
  },

  methods: {
    async getOrgName() {
      const name = await this._fetchThisOrgNameById(this.$store.state.user.buss_organ_id)
      this.data.bussOrganName = name
    },

    validate() {
      if (!this.data.fillUserIdList && !this.data.fillDeptIdList) {
        this.$message.warning('填报人员未填写')
        this.$emit('check', false)
        return
      }
      this.$refs['tr-block-form'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          this.$refs['tr-block-form2'].$refs['tr-block-form'].validate(valid1 => {
            if (valid1) {
              this.$emit('check', true)
            } else {
              this.$emit('check', false)
            }
          })
        } else {
          this.$emit('check', false)
        }
      })
    },
    handleChange(val) {
      return 1
    },
    setDept() {},
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          if (res.code === 200) {
            this.organIdList = res?.result?.organIdList ?? [this.$store.state.user.buss_organ_id]
            this.organList = res?.result?.organList ?? []
          }
        })
      }
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .el-date-editor {
  width: 100% !important;
}

::v-deep .el-cascader {
  width: 100% !important;
}
::v-deep .el-col-24 .el-form-item {
}
</style>
