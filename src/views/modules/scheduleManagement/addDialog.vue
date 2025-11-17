<template>
  <div>
    <el-dialog
      :append-to-body="true"
      :title="baseInfo.id ? '编辑日程' : '创建日程'"
      :visible.sync="dialogVisible"
      width="50%"
      :close-on-click-modal="false"
    >
      <h2 v-if="leadName" style="margin: 10px">{{ leadName }}</h2>
      <tr-block-form
        ref="baseInfoForm"
        style="padding-top: 0"
        label-width="auto"
        :data="baseInfo"
        :span-size="3"
        :form-items="formItems"
        :rules="rules"
      >
        <template slot="reminder">
          <div style="display: flex">
            <el-button type="primary" style="margin-right: 15px" @click="showReminder">提醒</el-button>
            <div style="width: 170px">
              <span style="font-size: 14px; color: #aaaaaa">第一次: {{ firstTime }}</span>
            </div>
            <div style="width: 170px">
              <span style="font-size: 14px; color: #aaaaaa">第二次: {{ secondTime }}</span>
            </div>
          </div>
        </template>
      </tr-block-form>
      <div class="footer">
        <el-button @click="selectCancle">取消</el-button>
        <el-button type="primary" @click="submityAudit">提交</el-button>
      </div>
    </el-dialog>
    <meeting-reminder ref="meetingReminderRef" :first-time="firstTime" :second-time="secondTime" @getTime="getTime"></meeting-reminder>
  </div>
</template>
<script>
import MeetingReminder from '../meeting-manage/my-meeting/components/MeetingReminder.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import dayjs from 'dayjs'
export default {
  name: 'add-dialog',
  components: {
    AccessoryUpload,
    GatewayUserChoice,
    MeetingReminder
  },
  props: {
    leadName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      rules: {
        topic: [{ required: true, message: '请输入主题', trigger: 'blur' }],
        departTime: [{ required: true, message: '请选择时间', trigger: 'change' }]
      },
      firstTime: '',
      secondTime: '',
      dialogVisible: false,
      formItems: [
        {
          label: '主题',
          prop: 'topic',
          type: 'input',
          bind: {
            placeholder: '请输入主题',
            maxlength: 50
          },
          span: 2.5
        },

        {
          label: '描述',
          prop: 'description',
          type: 'textarea',
          bind: {
            placeholder: '请输入描述',
            maxlength: 500
          },
          span: 2.5
        },

        {
          label: '时间',
          prop: 'departTime',
          type: 'datetimerange',
          begin: 'Begin',
          end: 'End',
          bind: {
            startPlaceholder: '请选择开始日期',
            endPlaceholder: '请选择结束日期',
            valueFormat: 'yyyy-MM-dd HH:mm',
            format: 'yyyy-MM-dd HH:mm'
          },
          span: 2.5
        },
        {
          label: '',
          slotName: 'leaderName'
        },
        {
          label: '地点',
          prop: 'address',
          type: 'input',
          bind: {
            placeholder: '请输入',
            maxlength: 50
          },
          span: 2.5
        },
        {
          label: '参与人员',
          prop: 'attendeesUserIdList',
          component: GatewayUserChoice,
          bind: {
            orgId: 1,
            multiple: true,
            backArray: true
          },
          span: 2.5
        },
        {
          label: '提醒',
          slotName: 'reminder',

          span: 2.5
        },
        {
          label: '附件',
          component: AccessoryUpload,
          prop: 'fileAttachList',
          bind: {
            title: '',
            limit: 10
          },
          //x
          event: {
            updateFileData: val => {
              this.baseInfo.fileAttachList = val
            }
          },
          span: 3
        }
      ],
      baseInfo: {
        title: '',
        startTime: '',
        endTime: '',
        address: '',
        description: '',
        topic: ''
      }
    }
  },
  methods: {
    submityAudit() {
      this.$refs['baseInfoForm'].$refs['tr-block-form']
        .validate()
        .then(() => {
          this.dialogVisible = false
          this.$emit('submitForm', this.baseInfo)
          // 提交表单逻辑
        })
        .catch(() => {
          console.log('校验失败')
        })
    },
    selectCancle() {
      this.dialogVisible = false
    },
    showDialog() {
      this.dialogVisible = true
    },
    editDialog(item) {
      this.getDetail(item)
      this.dialogVisible = true
    },
    resetForm() {
      // 重置表单字段
      this.baseInfo = {
        title: '',
        startTime: '',
        endTime: '',
        address: '',
        description: '',
        topic: '',
        attendeesUserIdList: [],
        remindTimeList: [],
        fileAttachList: []
      }
      this.firstTime = ''
      this.secondTime = ''

      // 如果有校验表单，清除校验状态
      this.$nextTick(() => {
        this.$refs.baseInfoForm?.$refs?.['tr-block-form']?.clearValidate?.()
      })
    },
    getDetail(item) {
      this.$commonGet('scheduleInfo', 'getOneById', { id: item }).then(res => {
        res.result.departTime = [res.result.startTime, res.result.endTime]
        this.baseInfo = res.result
        this.firstTime = res.result?.remindTimeList?.[0] || ''
        this.secondTime = res.result?.remindTimeList?.[1] || ''
      })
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
    showReminder() {
      this.$refs.meetingReminderRef.formData.firstTime = this.firstTime
      this.$refs.meetingReminderRef.formData.secondTime = this.secondTime
      this.$refs.meetingReminderRef.show()
    }
  }
}
</script>
<style scoped>
.footer {
  text-align: center;
}
</style>
