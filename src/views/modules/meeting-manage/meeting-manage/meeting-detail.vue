<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-17 09:41:40
-->
<template>
  <div>
    <div class="btnList" style="text-align: left; padding: 15px 0 15px 30px; border-bottom: 10px solid #f1f1f1">
      <el-button @click="cancel()">取消</el-button>
      <el-button v-if="editFlag" @click="editFlag = false">调整</el-button>
      <el-button v-else @click="change()">确认调整</el-button>
      <el-button @click="returnToIndex()">返回</el-button>
    </div>
    <base-meeting
      ref="baseMeetingRef"
      :edit-flag="editFlag"
      :type="'detail'"
      :title="editFlag === false ? '我的会议 < 编辑信息' : '我的会议 < 会议详情'"
    ></base-meeting>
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

export default {
  name: 'meeting-detail',
  components: { BaseMeeting },
  data() {
    return {
      editFlag: true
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
      this.$confirm('<p><strong>请确认是否取消会议</strong></p><p>点击确认会议将会取消,预定人将收到消息提示!</p>', '取消提示', {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonGet('my-meeting', 'cancel', { id: this.$route.query.id })
            .then(res => {
              if (res.code === 200) {
                this.$message.success('取消成功')
                this.returnToIndex()
              }
            })
            .catch(console.log)
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消取消会议'
          })
        })
    },
    change() {
      this.$refs.baseMeetingRef.adminSubmit()
    },
    returnToIndex() {
      // this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push({
        path: '/meetingManage/meetingManage'
      })
    }
  }
}
</script>

<style scoped lang="scss"></style>
