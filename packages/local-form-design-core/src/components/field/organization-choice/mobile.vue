<!--
 * @Descripttion: 组织选择移动端
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-10 10:37:52
-->
<template>
  <organization-choice-mobile
    v-bind="schema.componentProps"
    v-model="modelValue"
    :label-width="_labelWidth"
    :disabled="fieldDisabled"
    :rules="mobileFinalRules"
    :required="mobileRequired"
    ><template #label>
      <slot name="label"></slot>
    </template>
  </organization-choice-mobile>
</template>

<script>
import OrganizationChoiceMobile from '../../extensions/organization-choice-mobile/OrganizationChoiceMobile.vue'
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'

export default {
  name: 'mobile',
  components: { OrganizationChoiceMobile },
  mixins: [globalMixins, labelMixins, mobileRulesRquiredMixins],
  props: {
    value: {
      type: [String, Array, Number],
      default: '',
      require: true
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(newVal) {
        this.$emit('input', newVal)
      }
    }
  }
}
</script>

<style></style>
