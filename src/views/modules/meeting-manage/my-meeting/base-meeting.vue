<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ title }}</span>
    </div>
    <tr-block-form
      ref="tr-block-form"
      label-width="auto"
      :data="baseInfo"
      :span-size="2"
      :form-items="baseInfoFormOption.formItems"
      :list-types="baseInfoFormOption.listTypes"
      :rules="baseRules"
    >
      <template #reserveUserId>
        <el-input v-model="baseInfo.reserveUserName" :disabled="true">
          <template v-if="title === '会议室预订 < 会议详情'" slot="suffix">
            <i class="el-icon-s-check" style="cursor: pointer" @click="sendUserMsg"></i>
          </template>
        </el-input>
      </template>
      <template #hostUserId>
        <gateway-user-choice v-model="baseInfo.hostUserId" :disabled="type === 'detail'"></gateway-user-choice>
      </template>
      <template #timeText>
        <el-input
          v-model="baseInfo.timeText"
          readonly
          placeholder="请选择会议时间"
          :disabled="type === 'detail' && editFlag"
          @focus="selectTime"
        >
          <i v-if="meetingTime.length > 0" slot="suffix" class="el-input__icon el-icon-close" @click="cleanTime"></i>
        </el-input>
      </template>
      <template #attendeesUserIdList>
        <gateway-user-choice v-model="baseInfo.attendeesUserIdList" multiple :disabled="type === 'detail'"></gateway-user-choice>
      </template>
      <template #serviceType>
        <el-checkbox-group v-model="serviceTypeList">
          <el-checkbox
            v-for="(service, index) in servicesList"
            :key="index"
            :disabled="disabledMethods(service)"
            :value="service.value"
            :label="service.value"
            >{{ service.label }}</el-checkbox
          >
        </el-checkbox-group>
      </template>
      <template #thirdMeetingNumber>
        <el-input v-model="baseInfo.thirdMeetingNumber" :disabled="true"></el-input>
      </template>
      <template #remindTimeList>
        <div style="display: flex">
          <el-button v-if="type === 'add'" type="primary" style="margin-right: 15px" @click="setting">设置</el-button>
          <div style="width: 170px">
            <span style="font-size: 14px; color: #aaaaaa">第一次: {{ firstTime }}</span>
          </div>
          <div style="width: 170px">
            <span style="font-size: 14px; color: #aaaaaa">第二次: {{ secondTime }}</span>
          </div>
        </div>
      </template>
      <template #description>
        <el-input v-model="description" type="textarea" :rows="2" :disabled="true"></el-input>
      </template>
      <template #content>
        <el-input v-model="baseInfo.content" type="textarea" :rows="5" placeholder="请输入内容" :disabled="type === 'detail'"></el-input>
      </template>
    </tr-block-form>
    <div v-if="type === 'add'" class="btnList" style="text-align: center">
      <el-button @click="cancel()">取消</el-button>
      <el-button type="primary" @click="save()">保存</el-button>
      <el-button type="primary" @click="submit()">提交</el-button>
    </div>
    <user-msg-dialog ref="userMsgRef" :userid="userid"></user-msg-dialog>
    <select-time-dialog ref="selectTimeRef" :meeting-time="meetingTime" @getMeetingTime="getMeetingTime"></select-time-dialog>
    <meeting-reminder ref="meetingReminderRef" :first-time="firstTime" :second-time="secondTime" @getTime="getTime"></meeting-reminder>
  </div>
</template>
<config>
  {
      "title": "我的会议",
      "keepAlive": true
  }
</config>
<script>
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'
import CardTitle from '@/components/CardTitle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import dayjs from 'dayjs'
import gatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import MeetingReminder from './components/MeetingReminder.vue'
import SelectTimeDialog from './components/SelectTimeDialog.vue'
import UserMsgDialog from '../../innerEmail/opreate/userMsgDialog.vue'
import { getDictionaryListFromType } from '@/utils'
import { getOrganId } from '@/utils/index.js'

export default {
  name: 'base-meeting',
  components: { BaseAmount, CardTitle, AccessoryUpload, gatewayUserChoice, MeetingReminder, SelectTimeDialog, UserMsgDialog },
  props: {
    title: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'add'
    },
    personal: {
      type: Boolean,
      default: false
    },
    editFlag: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      pickerOptions: {
        disabledDate(Begin) {
          return Begin.getTime() < Date.now() - 8.64e7
        }
      },
      serviceTypeList: [],
      serviceTypeListAll: [],
      servicesList: getDictionaryListFromType('meeting_service_type'),
      firstTime: '',
      secondTime: '',
      description: '',
      userid: this.$store.state.user.sysuser.id,
      meetingTime: [],
      baseInfo: {
        timeText: '',
        startTime: '',
        endTime: '',
        formType: '',
        type: '',
        reserveUserId: '',
        reserveUserName: '',
        hostUserId: '',
        attendeesUserIdList: '',
        content: '',
        serviceType: '',
        thirdMeetingNumber: '', //自动生成
        remindTimeList: [],
        fileAttachList: []
      },
      baseInfoFormOption: {
        formItems: [
          {
            label: '会议名称：',
            prop: 'name',
            type: 'input',
            bind: {
              placeholder: '请输入50字以内'
            },
            span: 1,
            disabled: this.type === 'detail'
          },
          {
            label: '会议形式：',
            prop: 'formType',
            type: 'select',
            listTypeName: 'formatList',
            labelKey: 'label',
            valueKey: 'value',
            disabled: this.type === 'detail',
            show: !this.personal,
            bind: {
              placeholder: '请选择会议形式'
            },
            span: 1,
            event: {
              change: e => {
                this.changeFormat(e)
                if (e === '1') this.baseRules.roomId[0].required = true
                else this.baseRules.roomId[0].required = false
              }
            }
          },
          {
            label: '预定人：',
            prop: 'reserveUserId',
            slotName: 'reserveUserId',
            span: 1
          },
          {
            label: '会议时间：',
            prop: 'timeText',
            slotName: 'timeText',
            span: 1
          },
          {
            label: '会议室：',
            prop: 'roomId',
            type: 'select',
            listTypeName: 'meetingroomList',
            labelKey: 'name',
            valueKey: 'id',
            disabled: () => {
              return this.type === 'detail' && this.editFlag === true
            },
            bind: {
              placeholder: '请选择会议室'
            },
            event: {
              change: e => {
                this.getRoomDetail(e)
              }
            },
            span: 1
          },
          {
            label: '会议人数：',
            prop: 'attendNum',
            component: BaseAmount,
            disabled: this.type === 'detail',
            bind: {
              placeholder: '请输入人数',
              decimal: 0,

              max: 99999
            },
            span: 1
          },
          {
            label: '主持人：',
            slotName: 'hostUserId',
            prop: 'hostUserId',
            show: !this.personal,
            span: 1
          },
          {
            label: '参会人员：',
            slotName: 'attendeesUserIdList',
            prop: 'attendeesUserIdList',
            show: !this.personal,
            span: 1
          },
          {
            label: '会议类型：',
            prop: 'type',
            type: 'select',
            listTypeName: 'meetingTypeList',
            labelKey: 'label',
            valueKey: 'value',
            disabled: this.type === 'detail',
            bind: {
              placeholder: '请选择会议类型'
            },
            span: 1
          },
          {
            label: '会议服务：',
            slotName: 'serviceType',
            prop: 'serviceType',
            span: 1
          },
          {
            label: '会议号：',
            slotName: 'thirdMeetingNumber',
            prop: 'thirdMeetingNumber',
            show: () => {
              return this.baseInfo.formType === '0' && !this.personal
            },
            span: 1
          },
          {
            label: '会议提醒：',
            slotName: 'remindTimeList',
            prop: 'remindTimeList',
            show: !this.personal,
            span: 1
          },
          {
            label: '会议室描述：',
            slotName: 'description',
            prop: 'description',
            span: 2
          },
          {
            label: '会议内容：',
            slotName: 'content',
            prop: 'content',
            show: !this.personal,
            span: 2
          },
          {
            label: '会议附件：',
            component: AccessoryUpload,
            prop: 'fileAttachList',
            show: !this.personal,
            bind: {
              title: '',
              showUpload: this.type === 'add',
              fileSize: 100
            },
            event: {
              updateFileData: val => {
                this.baseInfo.fileAttachList = val
              }
            },
            span: 4
          }
        ],
        listTypes: {
          formatList: getDictionaryListFromType('meeting_form_type'),
          meetingroomList: [],
          meetingTypeList: getDictionaryListFromType('meeting_type')
        }
      },
      baseRules: {
        name: [{ required: true, message: '请输入会议标题' }],
        formType: [{ required: true, message: '请选择会议形式' }],
        timeText: [{ required: true, message: '请输入会议时间', trigger: 'blur' }],
        roomId: [{ required: false, message: '请选择会议室' }]
      }
    }
  },
  watch: {
    'baseInfo.roomId': {
      handler(val) {
        if (val) {
          this.getRoomDetail(val)
        }
      },
      immediate: true,
      deep: true
    },
    meetingTime: {
      handler(newValue) {
        if (newValue.length === 2) {
          const startTime = dayjs(newValue[0]).format('YYYY-MM-DD HH:mm')
          const endTime = dayjs(newValue[1]).format('HH:mm')
          const timeText = `${startTime} 至 ${endTime}`
          this.$set(this.baseInfo, 'timeText', timeText)
        } else {
          this.baseInfo.timeText = ''
          this.timeText = ''
        }
      },
      deep: true,
      immediate: true
    }
  },
  activated() {
    this.getAllRoom()
  },
  mounted() {
    //获取所有会议室
    this.getAllRoom()
    // if (this.$route.query.id) {
    //   this.getDetail()
    // }
    if (this.$route.query.type === 'add') {
      this.baseInfo.reserveUserId = this.$store.state.user.sysuser.id
      this.baseInfo.reserveUserName = this.$store.state.user.sysuser.name
    }
    if (this.$route.query.timeList) {
      this.meetingTime = this.$route.query.timeList
      // this.baseInfo.timeText = dayjs(this.meetingTime[0]).format('YYYY-MM-DD HH:mm') + ' 至 ' + dayjs(this.meetingTime[1]).format('HH:mm')
      this.baseInfo.roomId = Number(this.$route.query.roomId)
    }
  },
  methods: {
    cleanTime() {
      this.meetingTime = []
    },
    //获取所有会议室
    async getAllRoom() {
      try {
        const orgIdList = await getOrganId('Button', '/meetingManage')
        const uniqueOrgIdList = Array.from(new Set(orgIdList))
        this.$commonPost('my-meeting', 'all', uniqueOrgIdList)
          .then(res => {
            if (res.code === 200) {
              this.baseInfoFormOption.listTypes.meetingroomList = res.result || {}
              if (this.$route.query.timeList) {
                this.getRoomDetail(this.$route.query.roomId)
              }
              if (this.baseInfo.roomId) {
                this.getRoomDetail(this.baseInfo.roomId)
              }
            }
          })
          .catch(console.log)
      } catch (error) {
        console.error('Error getting orgIdList:', error)
      }
    },

    disabledMethods(service) {
      const desabledFlag = this.serviceTypeListAll.includes(service.value)
      return this.type === 'detail' || !desabledFlag
    },
    //获取会议室详情
    getRoomDetail(value) {
      this.baseInfoFormOption.listTypes.meetingroomList.forEach(item => {
        if (item.id === Number(value)) {
          this.description = item.description
          this.serviceTypeListAll = item.serviceType.split(',')
          this.serviceTypeList = this.$route.query.type === 'add' ? item.serviceType.split(',') : this.baseInfo.serviceType.split(',')
        }
      })
    },
    sendUserMsg() {
      //给预定人发信息
      this.$refs.userMsgRef.showDialog()
    },
    //会议提醒
    setting() {
      this.$refs.meetingReminderRef.formData.firstTime = this.firstTime
      this.$refs.meetingReminderRef.formData.secondTime = this.secondTime
      this.$refs.meetingReminderRef.show()
    },
    //会议提醒时间
    getTime(obj) {
      this.baseInfo.remindTimeList = []
      this.firstTime = ''
      this.secondTime = ''
      if (obj.firstTime !== '' && obj.firstTime !== null) {
        this.firstTime = dayjs(obj.firstTime).format('YYYY-MM-DD HH:mm')
        this.baseInfo.remindTimeList.push(this.firstTime)
      }
      if (obj.secondTime !== '' && obj.secondTime !== null) {
        this.secondTime = dayjs(obj.secondTime).format('YYYY-MM-DD HH:mm')
        this.baseInfo.remindTimeList.push(this.secondTime)
      }
    },
    selectTime() {
      this.$refs.selectTimeRef.show()
    },
    getMeetingTime(obj) {
      if (obj === null) {
        this.meetingTime = []
        // this.baseInfo.timeText = ''
      } else {
        this.meetingTime = [obj.startTime, obj.endTime]
        // this.baseInfo.timeText = dayjs(obj.startTime).format('YYYY-MM-DD HH:mm') + ' 至 ' + dayjs(obj.endTime).format('HH:mm')
      }
      this.$nextTick(() => {
        console.log('会议时间已更新:', this.meetingTime)
      })
    },
    //切换会议类型
    changeFormat(value) {},
    cancel() {
      if (this.$route.query.timeList) {
        this.$router.push({
          path: '/meetingManage/meetingReservation'
        })
      } else {
        this.$router.push({
          path: '/meetingManage/myMeeting'
        })
      }
    },
    //发布
    async submit() {
      // if (this.baseInfo.name === '') {
      //   this.$message.error('请输入会议名称')
      // } else if (this.baseInfo.formType === '') {
      //   this.$message.error('请选择会议形式')
      // } else if (this.baseInfo.attendNum === null) {
      //   this.$message.error('请输入会议人数')
      // } else {
      const valid = await this.$refs['tr-block-form'].$refs['tr-block-form'].validate().catch(error => {
        console.log('error= ', error)
      })
      if (valid) {
        this.baseInfo.serviceType = this.serviceTypeList.join(',')
        this.baseInfo.startTime = this.meetingTime[0]
        this.baseInfo.endTime = this.meetingTime[1]
        if (this.baseInfo.roomId === '') {
          this.baseInfo.roomId = null
          this.baseInfo.roomName = ''
          this.baseInfo.roomCode = ''
          this.baseInfo.roomVo = {}
        }
        const formData = JSON.parse(JSON.stringify(this.baseInfo))
        this.$commonPost('my-meeting', 'submit', formData)
          .then(res => {
            if (res.code === 200) {
              this.cancel()
            }
          })
          .catch(console.log)
      }

      // }
    },
    //保存/修改
    save() {
      if (this.baseInfo.name === '') {
        this.$message.error('请输入会议名称')
      } else {
        this.baseInfo.serviceType = this.serviceTypeList.join(',')
        this.baseInfo.startTime = this.meetingTime[0] ?? ''
        this.baseInfo.endTime = this.meetingTime[1] ?? ''
        const apiName = this.title === '我的会议 < 编辑信息' ? 'updateById' : 'save'
        if (this.baseInfo.roomId === '') {
          this.baseInfo.roomId = null
          this.baseInfo.roomCode = ''
          this.baseInfo.roomVo = {}
          this.baseInfo.roomName = ''
        }
        const formData = JSON.parse(JSON.stringify(this.baseInfo))
        this.$commonPost('my-meeting', apiName, formData)
          .then(res => {
            if (res.code === 200) {
              if (this.editFlag === false) {
                this.$router.push({
                  path: '/meetingManage/meetingManage'
                })
              }
              this.cancel()
            }
          })
          .catch(console.log)
      }
    },
    //保存/修改
    adminSubmit() {
      this.$confirm('<p><strong>请确认是否调整会议</strong></p><p>点击确认会议将会调整,预定人将收到消息提示</p>', '会议调整提示', {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(res => {
          this.baseInfo.serviceType = this.serviceTypeList.join(',')
          this.baseInfo.startTime = this.meetingTime[0] ?? ''
          this.baseInfo.endTime = this.meetingTime[1] ?? ''
          if (this.baseInfo.roomId === '') {
            this.baseInfo.roomId = null
            this.baseInfo.roomCode = ''
            this.baseInfo.roomName = ''
            this.baseInfo.roomVo = {}
          }
          const formData = JSON.parse(JSON.stringify(this.baseInfo))
          this.$commonPost('my-meeting', 'adminSubmit', formData)
            .then(res => {
              if (res.code === 200) {
                if (this.editFlag === false) {
                  this.$router.push({
                    path: '/meetingManage/meetingManage'
                  })
                }
                this.cancel()
              }
            })
            .catch(console.log)
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消调整'
          })
        })
    }
  }
}
</script>

<style scoped lang="scss">
.btnList {
  margin-bottom: 20px;
}
</style>
