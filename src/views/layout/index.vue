<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2023-10-08 08:55:38
-->
<template>
  <div>
    <template v-if="isHideMenu">
      <router-view :key="$route.fullPath" />
    </template>
    <template v-else>
      <div :class="['app-wrapper', showAside ? '' : 'hide-sidebar']">
        <el-container>
          <!-- 头部 -->
          <el-header v-show="!isInQiankun" style="padding: 0; height: 48px">
            <header-component />
          </el-header>
          <el-container style="height: calc(100vh - 48px); width: 100%">
            <!-- 菜单栏 -->
            <aside-component style="top: 48px" class="sidebar-container" :is-collapse="!showAside" />
            <div class="main-container" style="width: 100%; overflow: hidden">
              <!-- 页面内容 -->
              <app-main />
            </div>
          </el-container>
        </el-container>
      </div>
    </template>
    <el-dialog title="文件预览" :visible="showFilePreview" width="100%" :fullscreen="true" top="0" @close="closeFilePreview()">
      <div style="height: calc(100vh - 150px)">
        <wps-office v-if="fileUrl !== ''" :url="fileUrl"></wps-office>
      </div>
      <span slot="footer" class="dialog-footer" />
    </el-dialog>
    <archive-config :visible="showArchiveEvent" :process-info="processInfo" :type="dictCode" />
  </div>
</template>
<script>
import wpsOffice from '@/components/wps/WpsOffice'
import headerComponent from './header'
import asideComponent from './menu'
import appMain from './app-main'
import { mapGetters } from 'vuex'
import archiveConfig from '../../components/ArchiveConfig/ArchiveConfig.vue'
export default {
  name: 'index',
  components: { headerComponent, asideComponent, appMain, wpsOffice, archiveConfig },
  data() {
    return {}
  },
  computed: {
    ...mapGetters(['showAside', 'showFilePreview', 'fileUrl', 'showArchiveEvent', 'processInfo', 'dictCode']),
    isInQiankun() {
      return window.__POWERED_BY_QIANKUN__
    },
    isHideMenu() {
      return this.$route.meta?.hideMenu
    }
  },
  mounted() {
    this.$store.commit('SET_PREVIEW_VISIBLE', false)
    this.$store.commit('SET_ARCHIVE_VISIBLE', false)
  },
  methods: {
    closeFilePreview() {
      this.$store.commit('SET_PREVIEW_VISIBLE', false)
    }
  }
}
</script>

<style lang="scss" scoped>
.app-wrapper {
  position: relative;
  height: 100%;
  width: 100%;
  // &.mobile.openSidebar {
  //   position: fixed;
  //   top: 0;
  // }
  .app-main-content {
    margin-left: 10px;
  }
}
</style>
