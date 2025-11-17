<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-26 09:07:23
-->
<template>
  <van-field
    v-model="modelValue"
    :label-width="_labelWidth"
    v-bind="schema.componentProps"
    :disabled="fieldDisabled"
    :rules="mobileFinalRules"
    :required="mobileRequired"
  >
    <template #label>
      <slot name="label"></slot>
    </template>
    <template #input>
      <div>
        <number-format
          v-model="modelValue"
          v-bind="numberProps"
          :disabled="fieldDisabled"
          custom-class="van-field__control"
        ></number-format>
      </div>
    </template>
  </van-field>
</template>

<script>
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import NumberFormat from '../../extensions/number-format/NumberFormat.vue'
import { rmbUpperCase } from '@jxcc/tr-utils'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'
export default {
  name: 'mobile',
  components: { NumberFormat },
  mixins: [globalMixins, labelMixins, mobileRulesRquiredMixins],
  props: {
    value: {
      type: [String, Number],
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
    },
    numberProps() {
      const componentProps = Object.assign({}, this.schema.componentProps)
      if (componentProps.controlThousands) {
        componentProps.separator = ','
      } else {
        componentProps.separator = ''
      }
      return componentProps
    }
  },
  methods: {
    handleInput(nVal) {
      this.modelValueUpperCase = rmbUpperCase(Number(nVal))
    }
  }
}
</script>

<style></style>
