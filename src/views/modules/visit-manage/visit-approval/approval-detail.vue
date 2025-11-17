<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-24 09:23:52
-->
<template>
  <div>
    <base-visit :id="$route.query.id" ref="baseVisitRef" :type="'detail'"></base-visit>
    <base-approval v-if="$route.query.type === 'approve'" ref="baseApprovalRef" :type="'edit'"></base-approval>
    <div class="btnList" style="text-align: center">
      <el-button v-if="$route.query.type === 'approve'" type="primary" @click="submit()">提交</el-button>
      <el-button @click="cancel()">返回</el-button>
    </div>
  </div>
</template>

<script>
import BaseApproval from './components/BaseApproval.vue'
import BaseVisit from '../visit-application/base-visit.vue'
import dayjs from 'dayjs'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'approval-detail',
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
    },
    submit() {
      const baseInfo = this.$refs.baseVisitRef.baseInfo
      const approvalData = this.$refs.baseApprovalRef.auditData
      const params = {
        id: baseInfo.id,
        opinion: approvalData.approveContent,
        result: approvalData.approveOption
      }
      this.$commonGet('visitManage', 'process', params).then(res => {
        if (res.code === 200) {
          this.$message.success('提交成功')
          this.cancel()
        }
      })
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
