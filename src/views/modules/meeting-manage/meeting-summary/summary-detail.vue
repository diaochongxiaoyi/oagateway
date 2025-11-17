<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-17 09:41:40
-->
<template>
  <div>
    <base-summary ref="baseSummaryRef"></base-summary>
    <base-approval ref="baseApprovalRef" :need-approval="false" :meeting-id="$route.query.id" :type="'approval'"></base-approval>
    <div class="btnList" style="text-align: center">
      <el-button @click="cancel()">取消</el-button>
    </div>
  </div>
</template>
<config>
  {
      "title": "纪要详情",
      "keepAlive": true
  }
</config>
<script>
import BaseApproval from '../meeting-approval/base-approval.vue'
import BaseSummary from './base-summary.vue'

export default {
  name: 'summary-detail',
  components: { BaseSummary, BaseApproval },
  props: {},
  data() {
    return {}
  },
  mounted() {},
  methods: {
    cancel() {
      // this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push({
        path: this.$route.query.meetingtype ? '/meetingManage/summaryApproval' : '/meetingManage/meetingSummary'
      })
    }
  }
}
</script>

<style scoped lang="scss"></style>
