<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-06-12 16:47:30
-->
<template>
  <el-form-item label="固定字符:">
    <el-input
      v-model="modelValue"
      :disabled="disabled"
      maxlength="20"
      show-word-limit
      class="content"
      placeholder="固定字符"
      @input="handleInput"
    ></el-input>
  </el-form-item>
</template>

<script>
export default {
  name: 'FixedCharacter',
  props: {
    value: {
      type: String,
      default: ''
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
  watch: {
    value: {
      handler(nVal) {
        this.modelValue = nVal
      },
      immediate: true
    }
  },
  methods: {
    handleInput(value) {
      this.$emit('input', value)
      this.$emit('change', value)
    }
  }
}
</script>

<style lang="scss"></style>
