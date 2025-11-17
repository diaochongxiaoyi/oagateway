<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-12-19 13:14:01
-->
<template>
  <div style="height: 100%">
    <left-menu
      :style="{ position: 'static', width: '100% !important', backgroundColor: config.customize.menuColor }"
      :is-collapse="!config.customize.showAside"
      :menu-list="config.menuList"
      :background-color="config.customize.menuColor"
      :text-color="config.customize.textColor"
      :active-text-color="config.customize.activeTextColor"
    />
  </div>
</template>

<script>
import leftMenu from '@/views/modules/navigationManage/modules/leftMenu'
export default {
  name: 'index',
  components: {
    leftMenu
  },
  props: {
    // 卡片的属性
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      type: '0',
      menuList: [],
      title: ''
    }
  },
  methods: {}
}
</script>

<style lang="scss" scoped></style>
