<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-25 10:37:43
-->
<template>
  <div>
    <base-visit :id="$route.query.id" ref="baseVisitRef" :type="$route.query.type"></base-visit>
  </div>
</template>

<script>
import BaseVisit from './base-visit.vue'

export default {
  name: 'add-visit',
  components: { BaseVisit },
  props: {},
  data() {
    return {}
  },
  mounted() {},
  methods: {}
}
</script>

<style scoped lang="scss"></style>
