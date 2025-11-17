<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 09:00:01
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-03 09:02:38
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/CardTitle.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <div class="card-title">
    <div class="tag"></div>
    <p class="title">{{ title }}</p>
  </div>
</template>
<script>
export default {
  name: 'card-title',
  components: {},
  props: {
    title: {
      type: String,
      default: '',
      required: true
    }
  },
  data() {
    return {}
  },
  created() {},
  mounted() {},
  methods: {}
}
</script>

<style lang="scss" scoped>
@import '@/assets/css/variables.scss';
.card-title {
  display: flex;
  align-items: center;
  margin-bottom: 8px;

  .tag {
    background-color: #66b1ff;
    width: 6px;
    height: 16px;
    margin-right: 12px;
  }
  .title {
    color: #333;
    font-weight: bold;
  }
}
</style>
