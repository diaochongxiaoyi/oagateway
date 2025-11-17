<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-17 18:29:47
-->
<template>
  <div>
    <summary-approval ref="summaryApprovalRef" :type="'approval'"></summary-approval>
  </div>
</template>
<config>
  {
      "title": "纪要审批",
      "keepAlive": true
  }
</config>
<script>
import SummaryApproval from '../meeting-summary/index.vue'

export default {
  name: 'index',
  components: { SummaryApproval },
  data() {
    return {}
  },
  mounted() {},
  methods: {}
}
</script>

<style scoped lang="scss"></style>
