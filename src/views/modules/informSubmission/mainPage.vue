<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-05-20 08:38:36
-->
<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:38:35
-->
<template>
  <div>
    <div class="infromBox">
      <div class="title">信息填报</div>
      <div class="submitLink">
        <div class="bottomBox" @click="$parent.changeRoute('tripMessage', null)">
          <div class="left">
            <el-image style="width: 100%; height: 100%" :src="require('@/icons/pocket.png')" />
          </div>
          <div class="subTitle">出差请假报备</div>
          <div class="subMessage">领导出差、请假报备</div>
        </div>
        <div class="bottomBox" @click="$parent.changeRoute('dutyMessage', null, 'new')">
          <div class="left">
            <el-image style="width: 100%; height: 100%" :src="require('@/icons/pocket.png')" />
          </div>
          <div class="subTitle">值班信息报送</div>
          <div class="subMessage">节假日值班信息报送</div>
        </div>
      </div>
    </div>
    <div class="infromBox">
      <div class="title">信息查看</div>
      <el-tabs v-model="activeName">
        <el-tab-pane label="出差请假报备" name="first">
          <trip-to-me></trip-to-me>
          <trip-my-submit @linkTo="linkTo(arguments)"></trip-my-submit>
        </el-tab-pane>
        <el-tab-pane label="值班信息报送" name="second">
          <duty-to-me @linkToDuty="linkToDuty(arguments)"></duty-to-me>
          <duty-my-submit @linkToDuty="linkToDuty(arguments)"></duty-my-submit>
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
import TripMySubmit from './mainPageTable/tripMySubmit.vue'
import tripToMe from './mainPageTable/tripToMe.vue'
// import NavigationBase from '../navigationManage/modules/navigation-base'
export default {
  name: 'inform-submission',
  components: {
    // NavigationBase,
    tripToMe,
    TripMySubmit,
    DutyToMe,
    DutyMySubmit
  },
  props: {
    tab: {
      require: true,
      default: 'first',
      type: String
    }
  },
  data() {
    return {
      activeName: this.tab || 'first',
      navBaseConfig: {}
    }
  },
  computed: {},
  methods: {
    linkTo(val) {
      // console.log('linkTo', url, val)
      this.$parent.changeRoute(val[0], val[1])
    },
    linkToDuty(val) {
      console.log('linkTo', val)
      this.$parent.changeRoute(val[0], val[1], val[2])
    }
  }
}
</script>

<style lang="scss" scoped>
.infromBox {
  padding: 0px 20px;
  border-radius: 5px;
  border: 1px solid #f2f2f2;
  background-color: rgba(242, 242, 242, 0.24);
  .title {
    padding: 20px 0;
    background-color: rgba(255, 255, 255, 0);
    box-sizing: border-box;
    font-family: '微软雅黑 Bold', '微软雅黑 Regular', '微软雅黑', sans-serif;
    font-size: 18px;
    font-weight: 700;
    color: #333333;
    text-align: left;
    line-height: normal;
  }
  .submitLink {
    display: flex;
    gap: 30px;
    margin-left: 40px;
    margin-bottom: 20px;
    .bottomBox {
      display: grid;
      grid-template-columns: 100px auto;
      grid-template-rows: auto auto;
      width: 280px;
      height: 96px;
      padding: 2px 2px 2px 2px;
      border-radius: 10px;
      border: 1px solid #f1f1f1;
      background-color: #ffffff;
      box-sizing: border-box;
      &:hover {
        cursor: pointer;
      }
      .left {
        width: 50px;
        height: 50px;
        margin: 23px;
        grid-row-start: 1;
        grid-row-end: 3;
      }
      .subTitle {
        grid-row: 2\3;
        grid-column: 1\2;
        font-size: 16px;
        font-weight: 700;
        display: flex;
        align-items: end;
        padding-bottom: 12px;
      }
      .subMessage {
        grid-row: 2\3;
        grid-column: 2\3;
      }
    }
  }
}
</style>
