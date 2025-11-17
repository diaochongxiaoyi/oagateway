<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-11-05 08:57:17
-->
<template>
  <other-page></other-page>
</template>
<script>
import OtherPage from '../all-news.vue'
export default {
  name: 'list',
  components: {
    OtherPage
  },
  data() {
    return {
      leftMenuShow: this.$parent.leftMenuShow
    }
  }
}
</script>

<style lang="scss" scoped></style>
