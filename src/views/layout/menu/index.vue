<!--
 * @Descripttion: 左侧菜单栏
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-01-31 15:56:38
-->
<template>
  <div>
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu :default-active="activeMenu" :unique-opened="true" :collapse="isCollapse" :collapse-transition="false" mode="vertical">
        <menu-group v-for="route in permissionRoute" :key="route.id" :item="route" />
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import menuGroup from './menu-group'

export default {
  name: 'index',
  components: { menuGroup },
  props: {
    isCollapse: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    ...mapGetters(['permissionRoute']),
    activeMenu() {
      // console.log('permissionRoute', this.permissionRoute)
      const route = this.$route
      const { meta, path } = route
      // 如果设置路径，侧栏将突出显示您设置的路径
      if (meta.activeMenu) {
        return meta.activeMenu
      }
      return path
    }
  }
}
</script>

<style lang="scss"></style>
