<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-25 15:31:38
-->
<template>
  <div>
    <div v-if="!modelValue.length" style="padding-top: 12px; padding-bottom: 12px; text-align: center; font-size: 14px; color: #c0c4cc">
      <el-button @click="handleAdd">添加选项</el-button>
    </div>
    <div v-else>
      <options-col v-model="modelValue" :has-children="hasChildren" />
    </div>
  </div>
</template>

<script>
import OptionsCol from './OptionsCol.vue'
import { uuid } from '../../../../../tr-utils'
export default {
  name: 'OptionsEditor',
  components: { OptionsCol },
  props: {
    value: {
      type: Array,
      default: () => [],
      require: true
    },
    hasChildren: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(value) {
        this.$emit('input', value)
      }
    }
  },
  methods: {
    handleAdd() {
      const option = {
        label: '',
        value: uuid(8)
      }
      if (this.hasChildren) {
        option.children = []
      }
      this.modelValue.push(option)
    }
  }
}
</script>

<style></style>
