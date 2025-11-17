<template>
  <m-form-instance-choice
    v-model="modelValue"
    :rules="schema.rules"
    :disabled="fieldDisabled"
    v-bind="schema.componentProps"
    @result="handleResult"
  >
    <template #label>
      <slot name="label"></slot>
    </template>
  </m-form-instance-choice>
</template>

<script>
import labelMixins from '../label-mixins'
import globalMixins from '../field-global-mixins'
import mobileRulesRquiredMixins from '../mobile-rules-required-mixins'
import MFormInstanceChoice from './components/MFormInstanceChoice.vue'
export default {
  name: 'mobile',
  components: { MFormInstanceChoice },
  mixins: [globalMixins, labelMixins, mobileRulesRquiredMixins],
  inject: ['pageSchema', 'designer'],
  props: {
    schema: {
      type: Object,
      require: true,
      default: () => {}
    },
    // 外面传入进行回显
    value: {
      type: [String],
      default: '',
      require: true
    },
    fieldDisabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      modelValue: ''
    }
  },
  computed: {
    // 是否为预览状态
    isBuilderMode() {
      return this.designer?.state?.mode === 'builder'
    }
  },
  watch: {
    value: {
      handler(nVal) {
        this.modelValue = nVal
      },
      immediate: true
    }
  },
  methods: {
    // handleChoose() {
    //   const { sysId, relatedCode: formCode } = this.schema.componentProps
    //   // 如果是预览状态就可以选择实例表单 而且 要能编辑的
    //   if (this.isBuilderMode && !this.disabled) {
    handleResult(data) {
      this.$emit('input', data.name)
    }
  }
}
</script>

<style></style>
