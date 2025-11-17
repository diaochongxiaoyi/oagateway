<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-23 20:07:45
-->
<template>
  <div :style="cssVars">
    <div class=".split-pane"></div>
  </div>
</template>

<script>
export default {
  name: 'SplitPane',
  props: {
    color: {
      type: String,
      default: 'palegoldenrod'
    }
  },
  data() {
    return {}
  },
  computed: {
    cssVars() {
      return {
        '--bgColor': this.color
      }
    }
  }
}
</script>

<style scoped lang="scss">
.split-pane {
  width: 10px;
  height: 100%;
  background: var(--bgColor);
}
</style>
