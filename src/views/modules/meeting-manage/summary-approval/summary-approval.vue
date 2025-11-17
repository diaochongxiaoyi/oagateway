<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-17 09:41:40
-->
<template>
  <div>
    <base-summary ref="baseSummaryRef" :type="'approval'"></base-summary>
    <base-approval
      ref="baseApprovalRef"
      :need-approval="true"
      :meeting-id="$route.query.id"
      :type="'approval'"
      @approvedata="getApprovedata"
    ></base-approval>
    <div class="btnList" style="text-align: center">
      <el-button @click="cancel()">返回</el-button>
      <el-button type="primary" @click="submit()">提交</el-button>
    </div>
  </div>
</template>
<config>
  {
      "title": "纪要审批",
      "keepAlive": true
  }
</config>
<script>
import BaseApproval from '../meeting-approval/base-approval.vue'
import BaseSummary from '../meeting-summary/base-summary.vue'

export default {
  name: 'summary-detail',
  components: { BaseSummary, BaseApproval },
  props: {},
  data() {
    return {
      approvedata: {}
    }
  },
  mounted() {},
  methods: {
    cancel() {
      // this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push({
        path: '/meetingManage/summaryApproval'
      })
    },
    getApprovedata(obj) {
      this.approvedata = obj
      this.approvedata.id = this.$route.query.approvalId
    },
    submit() {
      const formData = JSON.parse(JSON.stringify(this.approvedata))
      this.$commonPost('my-meeting', 'auditMSA', formData)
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
  margin-top: 20px;
}
</style>
