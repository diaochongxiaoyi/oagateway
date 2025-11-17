<template>
  <div class="grayContainer">
    <div class="themeSettings-toolbar">
      <span>主题一键置灰</span>
      <el-button type="primary" @click="saveGrayInfo">保存</el-button>
    </div>
    <div class="themeSettings-content">
      <div class="contentLeft">
        <div class="headTitle">全站黑白</div>
        <div class="subTitle">
          开启后，生效时间内所有主题均为黑白颜色 <br />
          目前支持设置一次，过期后需重新设置
        </div>
        <div v-if="grayStateWord" class="grayState">{{ grayStateWord }}</div>
        <div class="isOpenSwitch">
          <el-switch v-model="state" active-text="启用" inactive-text="关闭" active-value="1" inactive-value="0" @change="changeSwitch">
          </el-switch>
        </div>
        <div v-if="state === '1'" class="timeBox">
          <span>时间:</span>
          <el-date-picker
            v-model="timeValue"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            clearable
          >
          </el-date-picker>
        </div>
      </div>
      <div>
        <img :src="imgUrl" alt="" />
      </div>
    </div>
  </div>
</template>
<config>
{
"title": "一键置灰"
}
</config>
<script>
import dayjs from 'dayjs'

export default {
  name: 'index',
  data() {
    return {
      state: '0',
      timeValue: [dayjs().add('1', 'day').format('YYYY-MM-DD HH:mm:ss'), dayjs().add('2', 'day').format('YYYY-MM-DD HH:mm:ss')],
      imgUrl: require('@/assets/images/theme-banner.png'),
      grayStateWord: null
    }
  },
  mounted() {
    this.$store.dispatch('pageSetting/savePageSetting').then(res => {
      this.getGrayInfo()
      this.setGrayStateWord()
    })
  },
  methods: {
    setGrayStateWord() {
      if (this.$store.state.pageSetting.takeEffect) {
        this.grayStateWord = '生效中'
      } else {
        if (this.$store.state.pageSetting.state === '1' && !this.$store.state.pageSetting.takeEffect) {
          if (dayjs(this.$store.state.pageSetting.startTime).valueOf() > dayjs().valueOf()) {
            const lefttime = dayjs(this.$store.state.pageSetting.startTime).valueOf() - dayjs().valueOf()
            const leftday = Math.floor(lefttime / (1000 * 60 * 60 * 24)) //计算天数
            const lefthour = Math.floor((lefttime / (1000 * 60 * 60)) % 24) //计算小时数
            const leftmin = Math.floor((lefttime / (1000 * 60)) % 60) //计算分钟数
            this.grayStateWord = '生效剩余' + leftday + '天' + lefthour + '小时' + leftmin + '分钟'
          }
          if (dayjs(this.$store.state.pageSetting.endTime).valueOf() < dayjs().valueOf()) {
            this.grayStateWord = '已过期'
          }
        }
      }
    },
    changeSwitch(value) {
      this.$message.success('已修改，记得保存哦！')
      if (value === '0') {
        this.grayStateWord = null
      }
    },
    saveGrayInfo() {
      const _params = {
        state: this.state
      }
      if (this.state === '1') {
        if (this.timeValue.length === 0) {
          this.$message.error('请输入启用生效的时间')
          return
        }
      }
      if (this.state === '1' && this.timeValue.length > 0) {
        _params.startTime = dayjs(this.timeValue[0]).format('YYYY-MM-DD HH:mm:ss')
        _params.endTime = dayjs(this.timeValue[1]).format('YYYY-MM-DD HH:mm:ss')
      }
      if (this.state === '0') {
        _params.startTime = null
        _params.endTime = null
      }
      this.$commonPost('pageSetting', 'saveOneGrayInfo', _params).then(res => {
        if (res.code === 200) {
          this.$message.success('一键置灰设置功能成功')
          this.$store.dispatch('pageSetting/savePageSetting')
          setTimeout(() => {
            this.setGrayStateWord()
          }, 500)
        }
      })
    },
    getGrayInfo() {
      this.$commonGet('pageSetting', 'getOneGrayInfo').then(res => {
        if (res.code === 200 && res.result) {
          this.state = res.result.state
          if (res.result.startTime) {
            this.timeValue[0] = res.result.startTime
          }
          if (res.result.endTime) {
            this.timeValue[1] = res.result.endTime
          }
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.grayContainer {
  .themeSettings-toolbar {
    display: flex;
    height: 60px;
    align-items: center;
    justify-content: space-between;
    background-color: #f8f8f8;
    margin-bottom: 10px;
  }
  .themeSettings-content {
    display: flex;
    justify-content: flex-start;
    align-items: flex-start;
    .contentLeft {
      margin-right: 50px;
    }
    .headTitle {
      margin-bottom: 20px;
      font-size: 14px;
      color: #333;
    }
    .subTitle {
      color: #999;
      font-size: 12px;
      margin-bottom: 30px;
    }
    .grayState {
      margin-bottom: 20px;
      border: 1px solid #0094ff;
      display: inline-block;
      padding: 5px;
      border-radius: 5px;
      color: #666;
    }
    .isOpenSwitch {
      margin-bottom: 30px;
    }
    .timeBox {
      display: flex;
      align-items: center;
      > span {
        font-size: 12px;
        color: #999;
        display: inline-block;
        margin-right: 10px;
      }
    }
  }
}
</style>
