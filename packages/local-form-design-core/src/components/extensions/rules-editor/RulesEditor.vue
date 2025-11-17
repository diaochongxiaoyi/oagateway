<!--
 * @Descripttion: 校验规则可视化组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-01 13:12:58
-->
<template>
  <div>
    <el-form-item label="是否必填">
      <el-switch v-model="schema.componentProps.required" @change="handleRuleChange"></el-switch>
    </el-form-item>
    <template v-if="schema.componentProps.required && rules.length">
      <el-form-item label="校验信息">
        <el-input v-model="rules[0].message"></el-input>
      </el-form-item>
    </template>
  </div>
</template>

<script>
const defaultRequiredRule = {
  // 是否必填
  required: true,
  // 校验信息
  message: '必填项',
  // 校验时机
  trigger: ['change']
}
export default {
  name: 'RulesEditor',
  props: {
    schema: {
      type: Object,
      default: null,
      require: true
    }
  },
  data() {
    return {
      requiredRule: Object.assign({}, defaultRequiredRule)
    }
  },
  computed: {
    rules() {
      return this.schema.rules
    }
  },
  methods: {
    handleRuleChange(e) {
      if (e) {
        this.schema.rules = [Object.assign({}, defaultRequiredRule)]
      } else {
        this.schema.rules = []
      }
    }
  }
}
</script>

<style></style>
