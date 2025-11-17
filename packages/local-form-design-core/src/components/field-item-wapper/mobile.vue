<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-18 10:50:55
-->
<template>
  <component
    :is="_findComponent(schema, platform)"
    ref="componentInstance"
    v-bind="schema.componentProps"
    v-model="formData[schema.fieldCode]"
    :compat-field-rules="compatFieldRules"
    :label-width="_labelWidth"
    :schema="schema"
    :disabled="isDisabledFiled"
    @hook:mounted="_handleAddComponentInstance"
  >
    <template #label>
      <span :style="_labelCustomStyle">{{ _label }}</span>
    </template>
  </component>
</template>

<script>
import labelMixins from '../field/label-mixins'
import fieldItemMixins from './field-item-mixins'
export default {
  name: 'mobile',
  mixins: [labelMixins, fieldItemMixins]
}
</script>

<style></style>
