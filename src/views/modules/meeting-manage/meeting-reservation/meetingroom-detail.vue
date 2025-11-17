<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-16 20:33:32
-->
<template>
  <div>
    <base-meeting ref="baseMeetingRef" :type="'detail'" :title="'会议室预订 < 会议详情'" :personal="$route.query.personal"></base-meeting>
    <div class="btnList" style="text-align: center">
      <div class="btnList" style="text-align: center">
        <el-button @click="cancel()">返回</el-button>
        <el-button v-if="type === 0" type="primary" :disabled="state !== 'in_progress'" @click="handleIntoMeeting">一键入会</el-button>
      </div>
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
import BaseMeeting from '../my-meeting/base-meeting.vue'
import dayjs from 'dayjs'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'meetingroom-detail',
  components: { BaseMeeting },
  data() {
    return {
      type: 0,
      state: '',
      getIntoMeetingParams: {
        id: '', //视频会议id
        nickname: this.$store.state.user.sysuser.name,
        suid: '',
        token: this.$store.state.token
      },
      dict: getDictionaryListFromType('oa_config')
    }
  },
  created() {},
  mounted() {
    if (this.$route.query.id) {
      this.getDetail()
    }
    // this.getMeetingDetail()
  },
  methods: {
    getDetail() {
      this.$commonGet('my-meeting', 'getOneById', { id: this.$route.query.id })
        .then(res => {
          if (res.code === 200) {
            const baseMeeting = this.$refs.baseMeetingRef
            this.state = res.result.state
            this.getIntoMeetingParams.id = res.result.thirdMeetingNumber
            baseMeeting.baseInfo = res.result
            this.type = String(res.result.formType)
            this.type == 0 && this.getUserInfo()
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
    // 获取入会所属数据
    getUserInfo() {
      this.$commonPost('my-meeting', 'getHjUserInfo', {}).then(res => {
        if (res.code === 200 && res.success) {
          this.getIntoMeetingParams = { ...this.getIntoMeetingParams, ...res.result }
        }
      })
    },
    // 获取会议详情
    getMeetingDetail() {
      const params = { id: this.$route.query.id }
      this.$commonPost('my-meeting', 'getMeetingById', params).then(res => {
        if (res.code === 200 && res.success) {
          this.getIntoMeetingParams.id = res.result.hjThirdConfId
        }
      })
    },
    handleIntoMeeting() {
      const temp = this.getIntoMeetingParams
      // const tempUrl =
      //   window.location.origin === 'http://newtestoagateway.jxcc.com/'
      //     ? 'http://10.99.189.131:1880/portal/static/pages/srhuijianpro.html'
      //     : 'http://10.99.181.245:1880/portal/static/pages/srhuijianpro.html'
      let tempUrl = ''
      this.dict.forEach(item => {
        if (item.value === 'huijian_url') {
          tempUrl = item.label
        }
      })
      const url = `${tempUrl}/portal/static/pages/srhuijianpro.html?id=${temp.id}&t=2&access_token=${temp.token}&nickname=${temp.nickname}&suid=${temp.suid}&domain=${tempUrl}`
      console.log(url)
      window.open(url)
    },
    cancel() {
      // this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push({
        path: '/meetingManage/meetingReservation'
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
