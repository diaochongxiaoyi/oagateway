<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-16 17:30:07
-->
<template>
  <div>
    <base-meeting
      ref="baseMeetingRef"
      :type="'add'"
      :title="$route.query.type === 'edit' ? '我的会议 < 编辑信息' : '我的会议 < 新建信息'"
    ></base-meeting>
  </div>
</template>
<config>
  {
      "title": "我的会议",
      "keepAlive": true
  }
</config>
<script>
import BaseMeeting from './base-meeting.vue'
import dayjs from 'dayjs'

export default {
  name: 'add-meeting',
  components: { BaseMeeting },
  data() {
    return {}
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
    }
  }
}
</script>

<style scoped lang="scss"></style>
