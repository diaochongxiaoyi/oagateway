<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-17 08:53:00
-->
<template>
  <div>
    <base-meeting ref="baseMeetingRef" :type="'detail'" :title="'会议审批 < 会议详情'"></base-meeting>
    <base-approval
      v-if="$route.query.type !== 'null'"
      ref="baseApprovalRef"
      :meeting-id="$route.query.id"
      @approvedata="getApprovedata"
    ></base-approval>
    <div class="btnList" style="text-align: center">
      <el-button @click="cancel()">返回</el-button>
      <el-button v-if="$route.query.type !== 'null'" type="primary" @click="submit()">提交</el-button>
    </div>
  </div>
</template>
<config>
  {
      "title": "会议详情",
      "keepAlive": true
  }
</config>
<script>
import BaseApproval from './base-approval.vue'
import baseMeeting from '../my-meeting/base-meeting.vue'
import dayjs from 'dayjs'

export default {
  name: 'approval-detail',
  components: { BaseApproval, baseMeeting },
  data() {
    return {
      approvedata: {}
    }
  },
  mounted() {
    if (this.$route.query.id) {
      this.getDetail()
    }
  },
  methods: {
    getDetail() {
      this.$commonGet('my-meeting', 'getOneById', { id: this.$route.query.id })
        .then(res => {
          if (res.code === 200) {
            const baseMeeting = this.$refs.baseMeetingRef
            baseMeeting.baseInfo = res.result
            baseMeeting.baseInfo.formType = res.result.formType === 0 || res.result.formType === 1 ? String(res.result.formType) : ''
            baseMeeting.baseInfo.type = res.result.type ? res.result.type : ''
            if (res.result.startTime) {
              baseMeeting.meetingTime.push(res.result.startTime)
              baseMeeting.meetingTime.push(res.result.endTime)
              // baseMeeting.baseInfo.timeText =
              //   dayjs(res.result.startTime).format('YYYY-MM-DD HH:mm') + ' 至 ' + dayjs(res.result.endTime).format('HH:mm')
            }
            baseMeeting.baseInfo.type = String(baseMeeting.baseInfo.type)
            baseMeeting.serviceTypeList = baseMeeting.baseInfo.serviceType.split(',')
            baseMeeting.firstTime =
              res.result.remindTimeList && res.result.remindTimeList[0] && dayjs(res.result.remindTimeList[0]).format('YYYY-MM-DD HH:mm')
            baseMeeting.secondTime =
              res.result.remindTimeList && res.result.remindTimeList[1] && dayjs(res.result.remindTimeList[1]).format('YYYY-MM-DD HH:mm')
          }
        })
        .catch(console.log)
    },
    cancel() {
      // this.$store.dispatch('tabs/delTab', this.$route)
      // this.$router.push({
      //   path: '/meetingManage/meetingApproval'
      // })
      this.$router.go(-1)
    },
    getApprovedata(obj) {
      this.approvedata = obj
      this.approvedata.id = this.$route.query.approvalId
    },
    submit() {
      const formData = JSON.parse(JSON.stringify(this.approvedata))
      this.$commonPost('my-meeting', 'audit', formData)
        .then(res => {
          if (res.code === 200) {
            this.cancel()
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
