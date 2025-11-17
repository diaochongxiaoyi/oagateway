<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-02 13:33:14
-->
<template>
  <el-main class="main-content" style="padding: 0">
    <!-- tabs标签栏 -->
    <tabs-component />
    <!--  -->
    <div ref="viewContent" class="content">
      <el-scrollbar style="height: 100%">
        <div class="maincontent">
          <keep-alive :max="15">
            <router-view :key="$route.fullPath" />
          </keep-alive>
          <!-- <router-view v-if="!$route.meta.keepAlive" :key="$route.fullPath" /> -->
        </div>
      </el-scrollbar>
    </div>
  </el-main>
</template>

<script>
import tabsComponent from './tabs'
export default {
  name: 'app-main',
  components: {
    tabsComponent
  },
  mounted() {
    console.log(this.$route, 1)
  }
}
</script>

<style lang="scss">
.maincontent {
  height: calc(100vh - 48px - 32px);
  padding: 10px;
  overflow: auto;
  // position: relative;
  // margin: 0 0 15px;
  & > div {
    padding: 16px 16px 20px;
    box-sizing: border-box;
    background: #fff;
  }
}
</style>
