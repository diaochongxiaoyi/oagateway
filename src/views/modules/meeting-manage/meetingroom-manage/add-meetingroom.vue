<template>
  <div>
    <div class="top-title">
      <span class="span-title">会议室管理</span>
    </div>
    <tr-block-form
      ref="baseInfoForm"
      label-width="auto"
      :data="baseInfo"
      :span-size="2"
      :form-items="baseInfoFormOption.formItems"
      :list-types="baseInfoFormOption.listTypes"
      :rules="baseRules"
    >
      <template #adminUserIdList>
        <gateway-user-choice
          v-model="baseInfo.adminUserIdList"
          multiple
          :org-id="1"
          :disabled="$route.query.type === 'detail'"
        ></gateway-user-choice>
      </template>
      <template #approveFlag>
        <el-radio-group v-model="baseInfo.approveFlag" :disabled="$route.query.type === 'detail'">
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </template>
      <template #approverUserIdList>
        <gateway-user-choice
          v-model="baseInfo.approverUserIdList"
          multiple
          :org-id="1"
          :disabled="$route.query.type === 'detail'"
        ></gateway-user-choice>
      </template>
      <template #visibleOrgId>
        <gateway-organ-choice
          v-model="baseInfo.visibleOrgId"
          :back-string="false"
          multiple
          :disabled="$route.query.type === 'detail'"
        ></gateway-organ-choice>
      </template>
      <template #meetingServices>
        <el-checkbox-group v-model="serviceTypeList">
          <el-checkbox
            v-for="service in servicesList"
            :key="service.label"
            :disabled="$route.query.type === 'detail'"
            :value="service.value"
            :label="service.value"
            >{{ service.label }}</el-checkbox
          >
        </el-checkbox-group>
      </template>
      <template #state>
        <el-radio-group v-model="baseInfo.state" :disabled="$route.query.type === 'detail'">
          <el-radio :label="'enable'">启用</el-radio>
          <el-radio :label="'disable'">停用</el-radio>
        </el-radio-group>
      </template>
      <template #description>
        <el-input
          v-model="baseInfo.description"
          :disabled="$route.query.type === 'detail'"
          type="textarea"
          :rows="6"
          placeholder="如:一楼;长形会议桌;可容纳40人;可投影"
        ></el-input>
      </template>
    </tr-block-form>
    <div class="btnList" style="text-align: center">
      <el-button @click="cancel()">取消</el-button>
      <el-button v-if="$route.query.type !== 'detail'" type="primary" @click="save()">保存</el-button>
    </div>
  </div>
</template>
<config>
  {
      "title": "会议室管理",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import gatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import { getDictionaryListFromType } from '@/utils'
import { getOrganId } from '@/utils/index.js'
import GatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'

export default {
  name: 'add-meetingroom',
  components: { CardTitle, AccessoryUpload, gatewayUserChoice, GatewayOrganChoice },
  props: {
    type: {
      type: String,
      default: 'add'
    }
  },
  data() {
    return {
      orgIdList: [],
      serviceTypeList: [],
      baseInfo: {
        orgId: null,
        visibleOrgId: [],
        adminUserIdList: '',
        approverUserIdList: '',
        serviceType: '',
        state: 'enable',
        approveFlag: 1,
        description: '',
        fileAttachList: []
      },
      servicesList: getDictionaryListFromType('meeting_service_type'),
      baseInfoFormOption: {
        formItems: [
          {
            label: '会议室名称：',
            prop: 'name',
            type: 'input',
            disabled: this.$route.query.type === 'detail',
            bind: {
              placeholder: '请输入50字以内'
            },
            span: 1
          },
          {
            label: '所属组织：',
            prop: 'orgId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            disabled: this.$route.query.type === 'detail',
            bind: {
              placeholder: '所属组织',
              clearable: true
            }
          },
          {
            label: '会议室管理员：',
            prop: 'adminUserIdList',
            slotName: 'adminUserIdList',
            span: 1
          },
          {
            label: '是否需审批：',
            prop: 'approveFlag',
            slotName: 'approveFlag',
            span: 1
          },
          {
            label: '会议室审批人：',
            slotName: 'approverUserIdList',
            prop: 'approverUserIdList',
            span: 1
          },

          {
            label: '使用组织',
            slotName: 'visibleOrgId',
            prop: 'visibleOrgId',
            span: 1
          },
          {
            label: '会议室类型：',
            prop: 'type',
            type: 'select',
            listTypeName: 'meetingroomTypeList',
            labelKey: 'label',
            valueKey: 'value',
            bind: {
              placeholder: '请选择会议室类型'
            },
            disabled: this.$route.query.type === 'detail',
            span: 1
          },
          {
            label: '容纳人数：',
            prop: 'supportNum',
            type: 'input',
            bind: {
              placeholder: '请输入人数'
            },
            disabled: this.$route.query.type === 'detail',
            span: 1
          },
          {
            label: '会议服务：',
            slotName: 'meetingServices',
            prop: 'meetingServices',
            span: 1
          },
          {
            label: '状态：',
            slotName: 'state',
            prop: 'state',
            span: 1
          },
          {
            label: '介绍：',
            slotName: 'description',
            prop: 'description',
            span: 2
          },
          {
            label: '会议室照片：',
            component: AccessoryUpload,
            prop: 'fileAttachList',
            bind: {
              title: '',
              showUpload: this.$route.query.type !== 'detail',
              fileSize: 100,
              limit: 1,
              accept: '.jpg,.jpeg,.png'
            },
            event: {
              updateFileData: val => {
                this.baseInfo.fileAttachList = val
              }
            },
            disabled: this.$route.query.type === 'detail',
            span: 2
          }
        ],
        listTypes: {
          sysCodeList: [],
          meetingroomTypeList: getDictionaryListFromType('meeting_room_type')
        }
      },
      baseRules: {
        orgId: [{ required: true, message: '请选择所属组织', trigger: 'change' }],
        visibleOrgId: [{ required: true, message: '请选择使用组织', trigger: 'change' }],
        name: [{ required: true, message: '请输入会议室名称', trigger: 'blur' }],
        adminUserIdList: [{ required: true, message: '请选择会议室管理员', trigger: 'change' }],
        supportNum: [{ required: true, message: '请输入人数', trigger: 'change' }]
      }
    }
  },
  mounted() {
    this.getListBySysCodeList()
    if (this.$route.query.id) {
      this.getDetail()
    }
  },
  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['meeting_manage'] }).then(res => {
        if (res.code === 200) {
          this.baseInfoFormOption.listTypes.sysCodeList = res.result
          if (Array.isArray(res.result) && res.result.length === 1) {
            this.baseInfo.orgId = res.result[0].orgId
          }
        }
      })
    },
    //拉取详情
    getDetail() {
      this.$commonGet('my-meeting', 'info', { id: this.$route.query.id })
        .then(res => {
          if (res.code === 200) {
            this.baseInfo = res.result || {}
            // const filterList = []
            // this.servicesList.forEach(item => {
            //   if (this.baseInfo.serviceType && this.baseInfo.serviceType.includes(item.value)) {
            //     filterList.push(item.value)
            //   }
            // })
            this.serviceTypeList = this.baseInfo.serviceType.split(',')
            this.baseInfo.type = res.result.type ? String(res.result.type) : ''
          }
        })
        .catch(console.log)
    },
    //返回
    cancel() {
      // this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push({
        path: '/meetingManage/meetingroomManage'
      })
    },
    //保存
    save() {
      this.$refs['baseInfoForm']
        .getFormInstance()
        .validate(res => {
          if (res) {
            this.baseInfo.serviceType = this.serviceTypeList.join(',')
            const orgItem = this.baseInfoFormOption.listTypes.sysCodeList.find(item => item.orgId === this.baseInfo.orgId)
            const apiName = this.$route.query.type === 'add' ? 'saveMR' : 'updateByIdMR'
            // const organidList = Array.from(new Set(JSON.parse(window.sessionStorage.getItem('userRole')).map(item => item.organid)))
            const formData = {
              ...JSON.parse(JSON.stringify(this.baseInfo)),
              orgName: orgItem ? orgItem.orgName : ''
            }
            if (this.baseInfo.approveFlag === 1 && (this.baseInfo.approverUserIdList === '' || this.baseInfo.approverUserIdList === null)) {
              this.$message.error('请选择会议室审批人')
            } else {
              this.$commonPost('my-meeting', apiName, formData)
                .then(res => {
                  if (res.code === 200) {
                    this.cancel()
                  }
                })
                .catch(console.log)
            }
          }
        })
        .catch(console.log)
    }
  }
}
</script>

<style scoped lang="scss">
.btnList {
  margin-bottom: 20px;
}
</style>
