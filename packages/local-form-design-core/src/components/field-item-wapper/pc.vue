<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-18 10:50:46
-->
<template>
  <el-form-item
    :label-width="_labelWidth"
    :prop="schema.fieldCode"
    :rules="compatFieldRules"
    :class="[isDesignerMode ? 'tfd-form-item-designer' : '']"
    :style="{ 'margin-bottom': isDesignerMode ? '0px !important' : '' }"
  >
    <template #label>
      <div class="my-label-wrapper">
        <span :style="_labelCustomStyle">{{ _label }}</span>
        <el-tooltip v-if="_labelFiedlDesc" :content="_labelFiedlDesc" placement="top">
          <i class="el-icon-question"></i>
        </el-tooltip>
      </div>
    </template>
    <component
      :is="_findComponent(schema, platform)"
      ref="componentInstance"
      :key="schema.id"
      v-model="formData[schema.fieldCode]"
      :schema="schema"
      :disabled="isDisabledFiled"
      @hook:mounted="_handleAddComponentInstance"
    ></component>
  </el-form-item>
</template>

<script>
import labelMixins from '../field/label-mixins'
import fieldItemMixins from './field-item-mixins'
export default {
  name: 'pc',
  mixins: [fieldItemMixins, labelMixins]
}
</script>

<style lang="scss">
.tfd-form-item-designer {
  padding: 12px 0;
}

.my-label-wrapper {
  display: inline-block;
}
</style>
