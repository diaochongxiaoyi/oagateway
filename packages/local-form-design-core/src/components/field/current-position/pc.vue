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
import { getUserOrgDept, positionListByIds } from '../../../apis/base'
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
      this.modelValue = resp.result.positionName
      this.$emit('input', resp.result.positionId)
      this.initValueWatch()
    }
    if (this.isBuilderEdit && !this.value) {
      const resp = await getUserOrgDept()
      if (!this.value) {
        this.modelValue = resp.result.positionName
        this.$emit('input', resp.result.positionId)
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
          console.log('position 32= ', nVal)
          if (nVal) {
            positionListByIds([nVal]).then(res => {
              this.modelValue = res.result[0].positionName
              console.log('current-position = ', this.modelValue, 'res = ', res)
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
