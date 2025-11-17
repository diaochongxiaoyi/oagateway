<!--
 * @Descripttion: 表单设计器 左侧容器
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-20 14:40:28
-->
<template>
  <div class="fd-left-panel">
    <div class="fd-left-panel__container">
      <comp-panel />
    </div>
  </div>
</template>

<script>
import CompPanel from './components/CompPanel.vue'
export default {
  name: 'LeftPanel',
  components: {
    CompPanel
  }
}
</script>

<style lang="scss" scoped>
.fd-left-panel {
  width: 240px;
  background-color: #fff;
  overflow-x: hidden;
  overflow-y: auto;
  transition: all 0.3s;
  height: 100%;
  border-right: 1px solid #eaeaea;

  .fd-left-panel__container {
    min-width: 240px;
    height: 100%;
  }

  &.hide {
    width: 0;
  }
}
</style>
