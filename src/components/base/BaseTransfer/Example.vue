<template>
  <div class="home">
    <base-transfer :left-props="leftPorps" :right-porps="rightPorps" :left-data="leftData" :right-data="rightData" />
  </div>
  <!-- :cell-style="cellStyleFunction" -->
</template>

<script>
import BaseTransfer from './BaseTransfer.vue'

export default {
  name: 'Example',
  components: {
    BaseTransfer
  },
  data() {
    return {
      leftPorps: { key: 'id', label: 'name', children: 'children' },
      rightPorps: { key: 'id', label: 'name', children: 'children' },
      leftData: [],
      rightData: []
    }
  },
  watch: {
    leftData: {
      handler(val) {
        // console.log('leftData', val)
      },
      deep: true
    },
    rightData: {
      handler(val) {
        // console.log('rightData', val)
      },
      deep: true
    }
  },
  mounted() {
    this.getRequest('/api/mepermison/list?&enabled=1&sysid=1').then(resp => {
      // console.log(resp)
      this.leftData = resp.data.result.all
    })
    this.getRequest('/api/mepermison/rolemeper?&id=1&sysid=1').then(resp => {
      // console.log(resp)
      this.rightData = resp.data.result
    })
  },
  methods: {}
}
</script>
<style lang="scss"></style>
