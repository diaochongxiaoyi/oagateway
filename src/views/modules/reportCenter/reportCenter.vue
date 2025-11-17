<template>
  <div class="grid-box">
    <div class="header">
      <navigation-base :config="navBaseConfig.config" :type="navBaseConfig.type" :menu-list="navBaseConfig.menuList"></navigation-base>
    </div>
    <div class="box">
      <div class="boxItem db" @click="() => pushRouter('db')">数据源管理</div>
      <div class="boxItem mb" @click="() => pushRouter('mb')">报表模板</div>
      <div class="boxItem gl" @click="() => pushRouter('gl')">报表管理</div>
    </div>
  </div>
</template>

<script>
import NavigationBase from '@/views/modules/navigationManage/modules/navigation-base.vue'

export default {
  name: 'report-center',
  components: { NavigationBase },
  data() {
    return {
      navBaseConfig: JSON.parse(localStorage.getItem('navConfig')) || {}
    }
  },
  methods: {
    pushRouter(str) {
      if (str === 'db') {
        window.open('http://newevntestbaseplatform.jxcc.com/report-tool/report-datasource/report-datasource-list')
      } else if (str === 'mb') {
        window.open('http://newevntestbaseplatform.jxcc.com/report-tool/report-template-manage/report-template-list')
      } else if (str === 'gl') {
        window.open('http://newevntestbaseplatform.jxcc.com/report-tool/report-manage/report-list')
      }
    }
  }
}
</script>

<style scoped lang="scss">
.grid-box {
  display: grid;
  width: 100%;
  grid-gap: 10px 20px;
  grid-template-columns: auto;
  grid-template-rows: auto auto;
}
.box {
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: calc(100vh - 300px);
  .boxItem {
    width: 300px;
    height: 150px;
    border-radius: 50px;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 1px solid;
    cursor: pointer;
    font-size: 22px;
    font-weight: 900;
    &.db {
      color: #0094ff;
      border-color: #0094ff;
      &:hover {
        background: #0094ff;
        color: white;
      }
    }
    &.mb {
      color: #67c23a;
      border-color: #67c23a;
      &:hover {
        background: #67c23a;
        color: white;
      }
    }
    &.gl {
      color: #e6a23c;
      border-color: #e6a23c;
      &:hover {
        background: #e6a23c;
        color: white;
      }
    }
  }
}
</style>
