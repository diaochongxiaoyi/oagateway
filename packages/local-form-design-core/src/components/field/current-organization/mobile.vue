<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-09 15:53:31
-->
<template>
  <van-field
    v-model="modelValue"
    :label-width="_labelWidth"
    v-bind="schema.componentProps"
    readonly
    :disabled="fieldDisabled"
    :rules="mobileFinalRules"
    :required="mobileRequired"
  >
    <template #label>
      <slot name="label"></slot>
    </template>
  </van-field>
</template>

<script>
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import { getUserOrgDept, organizationPageList } from '../../../apis/base'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  mixins: [globalMixins, labelMixins, mobileRulesRquiredMixins],
  props: {
    value: {
      type: [String, Number],
      default: null,
      require: true
    }
  },
  data() {
    return { modelValue: null }
  },
  async mounted() {
    if (this.isBuilderAdd) {
      const resp = await getUserOrgDept()
      this.modelValue = resp.result.deptName
      this.$emit('input', resp.result.deptId)
      this.initValueWatch()
    }
    if (this.isBuilderEdit && !this.value) {
      const resp = await getUserOrgDept()
      if (!this.value) {
        this.modelValue = resp.result.deptName
        this.$emit('input', resp.result.deptId)
      }
      this.initValueWatch()
    }
  },
  methods: {
    initValueWatch() {
      this.$watch(
        'value',
        function (nVal, oVal) {
          if (nVal && nVal != oVal) {
            organizationPageList([nVal]).then(res => {
              this.modelValue = res.result.records[0]?.sdisplaynameL2
            })
          }
        },
        { immediate: true }
      )
    }
  }
}
</script>

<style></style>
