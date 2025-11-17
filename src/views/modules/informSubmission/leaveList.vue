<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-11-26 14:26:43
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">出差请假查询</span>
    </div>
    <div class="infromBox paddinglr30">
      <el-tabs v-model="activeName">
        <el-tab-pane label="报送给我的" name="first">
          <trip-to-me></trip-to-me>
        </el-tab-pane>
        <el-tab-pane label="我填报的" name="second">
          <trip-my-submit @linkToDuty="linkToDutyMy"></trip-my-submit>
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
import TripMySubmit from './mainPageTable/tripMySubmit.vue'
import tripToMe from './mainPageTable/tripToMe.vue'
export default {
  name: 'leave-list',
  components: {
    TripMySubmit,
    tripToMe
  },
  data() {
    return {
      activeName: this.$route.query.activeName || 'first'
    }
  },
  methods: {
    linkToDutyMy(val, type) {
      this.$router.push({
        path: '/informSubmission/tripMessage',
        query: {
          id: val.id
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
