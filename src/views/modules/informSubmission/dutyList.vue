<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-11-26 14:26:43
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">值班信息查询</span>
    </div>
    <div class="infromBox paddinglr30">
      <el-tabs v-model="activeName">
        <el-tab-pane label="报送给我的" name="first">
          <duty-to-me @linkToDuty="linkToDuty"></duty-to-me>
        </el-tab-pane>
        <el-tab-pane label="我填报的" name="second">
          <duty-my-submit @linkToDuty="linkToDutyMy"></duty-my-submit>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>
<config>
      {
          "title": "信息报送",
      }
    </config>
<script>
import DutyMySubmit from './mainPageTable/dutyMySubmit.vue'
import DutyToMe from './mainPageTable/dutyToMe.vue'
export default {
  name: 'leave-list',
  components: {
    DutyMySubmit,
    DutyToMe
  },
  data() {
    return {
      activeName: this.$route.query.activeName || 'first'
    }
  },
  methods: {
    linkToDutyMy(val, type) {
      this.$router.push({
        path: '/informSubmission/dutyMessage',
        query: {
          id: val.id,
          type: type,
          activeName: this.activeName
        }
      })
    },
    linkToDuty(val) {
      this.$router.push({
        path: '/informSubmission/dutyMessage',
        query: {
          id: val.id,
          type: 'view',
          activeName: this.activeName
        }
      })
    }
  }
}
</script>
<style scoped>
::v-deep .tr-search-form {
  margin-top: 0 !important;
}
</style>
