<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-15 15:59:55
-->
<template>
  <div>
    <el-input readonly :disabled="disabled" :value="modelValue" v-bind="componentProps" @click.native="handleChoose"></el-input>
    <choose-form-instance-dialog ref="chooseFormInstanceDialogRef" @result="handleResult"></choose-form-instance-dialog>
  </div>
</template>

<script>
import ChooseFormInstanceDialog from './components/ChooseFormInstanceDialog.vue'
export default {
  name: 'pc',
  components: { ChooseFormInstanceDialog },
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
    disabled: {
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
    handleChoose() {
      const { sysId, relatedCode: formCode } = this.schema.componentProps
      // 如果是预览状态就可以选择实例表单 而且 要能编辑的
      if (this.isBuilderMode && !this.disabled) {
        this.$refs.chooseFormInstanceDialogRef.show(this.value, {
          sysId,
          formCode
        })
      }
    },
    handleResult(data) {
      this.$emit('input', data.name)
    }
  }
}
</script>

<style></style>
