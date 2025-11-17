<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-01 10:46:08
-->
<template>
  <div v-bind="componentProps">
    <iframe v-if="schema.componentProps.url" :src="schema.componentProps.url" style="width: 100%; height: 100%"></iframe>
  </div>
</template>

<script>
import globalMixins from '../field-global-mixins'
export default {
  name: 'pc',
  mixins: [globalMixins]
}
</script>

<style></style>
