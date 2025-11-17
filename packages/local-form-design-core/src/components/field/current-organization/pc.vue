<!--
 * @Descripttion: 当前用户
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-09 14:54:06
-->
<template>
  <el-input v-model="modelValue" v-bind="schema.componentProps" readonly :disabled="fieldDisabled"></el-input>
</template>

<script>
import globalMixins from '../field-global-mixins'
import { getUserOrgDept, organizationPageList } from '../../../apis/base'
export default {
  name: 'pc',
  mixins: [globalMixins],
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

    if (this.isBuilderView) {
      this.initValueWatch()
    }
  },
  methods: {
    initValueWatch() {
      this.$watch(
        'value',
        function (nVal, oVal) {
          console.log('organization 32= ', nVal)
          if (nVal) {
            organizationPageList([nVal]).then(res => {
              this.modelValue = res.result.records[0]?.sdisplaynameL2
              console.log('current-org = ', this.modelValue, 'res = ', res)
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
