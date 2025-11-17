<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-06 15:20:06
-->
<template>
  <van-field :label-width="_labelWidth" :rules="mobileFinalRules" :required="mobileRequired">
    <template #input>
      <a :href="href" type="primary" :target="target">{{ text }}</a>
    </template>
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [labelMixins, globalMixins, mobileRulesRquiredMixins],
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    }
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
