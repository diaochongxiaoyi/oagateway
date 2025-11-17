<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 15:00:45
-->
<template>
  <el-link :href="href" type="primary" :target="target">{{ text }}</el-link>
</template>

<script>
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [globalMixins],
  data() {
    return {}
  },
  computed: {
    href() {
      return this.schema.componentProps.href ?? ''
    },
    target() {
      return this.schema.componentProps.target
    },
    text() {
      return this.schema.componentProps.text
    }
  }
}
</script>

<style></style>
