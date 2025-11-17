<template>
  <div>
    <div class="top-title">
      <span class="span-title">会议纪要 > 纪要详情</span>
    </div>
    <tr-block-form
      ref="baseInfoForm"
      label-width="auto"
      :data="baseInfo"
      :span-size="2"
      :form-items="baseInfoFormOption.formItems"
      :rules="baseRules"
    >
      <template #attendeesUserIdList>
        <gateway-user-choice v-model="baseInfo.attendeesUserIdList" multiple :disabled="true"></gateway-user-choice>
      </template>
      <template #sharerUserIdList>
        <gateway-user-choice v-model="baseInfo.sharerUserIdList" multiple :disabled="true"></gateway-user-choice>
      </template>
    </tr-block-form>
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
import dayjs from 'dayjs'
import gatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import { getDictionaryListFromType } from '@/utils'
import { getOrganId } from '@/utils/index.js'

export default {
  name: 'base-summary',
  components: { CardTitle, AccessoryUpload, gatewayUserChoice },
  props: {
    type: {
      type: String,
      default: 'summary'
    }
  },
  data() {
    return {
      baseInfo: {
        meetingName: '',
        formType: '',
        meetingTime: '',
        roomName: '',
        attendNum: null,
        hostUserName: '',
        attendeesUserIdList: '',
        sharerUserIdList: '',
        content: '',
        fileAttachList: []
      },
      baseInfoFormOption: {
        formItems: [
          {
            label: '会议名称：',
            prop: 'meetingName',
            type: 'input',
            disabled: true,
            span: 1
          },
          {
            label: '会议形式：',
            disabled: true,
            prop: 'formType',
            type: 'select',
            listTypeName: 'formatList',
            labelKey: 'label',
            valueKey: 'value',
            span: 1
          },
          {
            label: '会议时间：',
            type: 'input',
            disabled: true,
            prop: 'meetingTime',
            span: 1
          },
          {
            label: '会议室：',
            type: 'select',
            listTypeName: 'meetingroomList',
            labelKey: 'name',
            valueKey: 'id',
            disabled: true,
            prop: 'roomName',
            span: 1
          },
          {
            label: '会议人数：',
            type: 'input',
            disabled: true,
            prop: 'attendNum',
            span: 1
          },
          {
            label: '主持人：',
            type: 'input',
            disabled: true,
            prop: 'hostUserName',
            span: 1
          },
          {
            label: '参会人员：',
            disabled: true,
            prop: 'attendeesUserIdList',
            slotName: 'attendeesUserIdList',
            span: 1
          },
          {
            label: '纪要共享人：',
            disabled: true,
            prop: 'sharerUserIdList',
            slotName: 'sharerUserIdList',
            span: 1
          },
          {
            label: '纪要内容：',
            type: 'input',
            disabled: true,
            prop: 'content',
            bind: {
              type: 'area',
              rows: 5
            },
            span: 1
          },
          {
            label: '会议附件：',
            component: AccessoryUpload,
            prop: 'fileAttachList',
            disabled: true,
            bind: {
              title: '',
              showUpload: false,
              fileSize: 100
            },
            span: 1
          }
        ],
        listTypes: {
          formatList: getDictionaryListFromType('meeting_form_type'),
          meetingroomList: []
        }
      },
      baseRules: {
        meetingName: [{ required: true }],
        formType: [{ required: true }],
        meetingTime: [{ required: true }],
        roomName: [{ required: true }],
        attendNum: [{ required: true }]
      }
    }
  },
  mounted() {
    if (this.$route.query.id) {
      this.getAllRoom()
    }
  },
  methods: {
    async getAllRoom() {
      try {
        const orgIdList = await getOrganId('Button', '/meetingManage')
        const uniqueOrgIdList = Array.from(new Set(orgIdList))
        this.$commonPost('my-meeting', 'all', uniqueOrgIdList)
          .then(res => {
            if (res.code === 200) {
              this.baseInfoFormOption.listTypes.meetingroomList = res.result || {}
              this.getDetail()
            }
          })
          .catch(console.log)
      } catch (error) {
        console.error('Error getting orgIdList:', error)
      }
    },

    //获取字典
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => o.value === value)
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    //拉取详情
    getDetail() {
      // const apiName = this.type === 'summary' ? 'getOneByIdMS' : 'getOneByIdMSA'
      this.$commonGet('my-meeting', 'getOneByIdMS', { id: this.$route.query.id })
        .then(res => {
          if (res.code === 200) {
            // if (this.type === 'summary') {
            this.baseInfo.meetingName = res.result.meetingInfoVo.name
            this.baseInfo.formType = this.getDictName('meeting_form_type', String(res.result.meetingInfoVo.formType))
            this.baseInfo.meetingTime = res.result.meetingInfoVo.startTime + ' 至 ' + res.result.meetingInfoVo.endTime
            this.baseInfoFormOption.listTypes.meetingroomList.forEach(item => {
              if (item.id === Number(res.result.meetingInfoVo.roomId)) {
                this.baseInfo.roomName = item.name
              }
            })
            this.baseInfo.attendNum = res.result.meetingInfoVo.attendNum
            this.baseInfo.hostUserName = res.result.meetingInfoVo.hostUserName
            this.baseInfo.attendeesUserIdList = res.result.meetingInfoVo.attendeesUserIdList
            this.baseInfo.sharerUserIdList = res.result.sharerUserIdList
            this.baseInfo.content = res.result.content
            this.baseInfo.fileAttachList = res.result.fileAttachList
            // } else {
            //   this.baseInfo.meetingName = res.result
            //   this.baseInfoFormOption.listTypes.meetingroomList.forEach(item => {
            //     if (item.id === Number(res.result.roomId)) {
            //       this.baseInfo.roomName = item.name
            //     }
            //   })
            // }
          }
        })
        .catch(console.log)
    }
    // cancel() {},
    // save() {},
    // submit() {
    //   this.$refs['baseInfoForm'].getFormInstance().validate(res => {
    //     if (res) {
    //       //
    //     }
    //   })
    // }
  }
}
</script>

<style scoped lang="scss">
.btnList {
  margin-bottom: 20px;
}
</style>
