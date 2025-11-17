<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-24 09:23:52
-->
<template>
  <div>
    <base-visit :id="$route.query.id" ref="baseVisitRef" :type="'detail'"></base-visit>
    <base-approval :id="$route.query.id" ref="baseApprovalRef" :type="'detail'"></base-approval>
    <div class="btnList" style="text-align: center">
      <el-button @click="cancel()">返回</el-button>
    </div>
  </div>
</template>

<script>
import BaseApproval from '../visit-approval/components/BaseApproval.vue'
import BaseVisit from './base-visit.vue'
import dayjs from 'dayjs'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'visit-detail',
  components: { BaseVisit, BaseApproval },
  props: {},
  data() {
    return {}
  },
  created() {},
  mounted() {},
  methods: {
    cancel() {
      this.$router.go(-1)
      // this.$store.dispatch('tabs/delTab', this.$route)
      // this.$router.push({
      //   query: {
      //     type: this.$route.query.returnId ? 'add' : '',
      //     id: this.$route.query.returnId ? this.$route.query.returnId : ''
      //   },
      //   path: this.$route.query.returnId ? '/meetingManage/addSummary' : '/meetingManage/myMeeting'
      // })
    }
  }
}
</script>

<style scoped lang="scss">
.btnList {
  margin-top: 20px;
  margin-bottom: 20px;
}
</style>
