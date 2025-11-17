<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-04-12 10:37:48
-->
<template>
  <span v-if="!isEditing" @click="edit">
    {{ value }}
    <i class="el-icon-edit-outline" style="color: #409eff; font-size: 16px"></i>
  </span>
  <input v-else v-model="editableName" maxlength="120" class="input" @blur="finishEdit" />
</template>
<script>
export default {
  name: 'ProcessInstanceTitle',
  props: {
    value: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isEditing: false,
      editableName: this.value
    }
  },

  methods: {
    edit() {
      this.isEditing = true
      this.editableName = this.value
    },
    finishEdit() {
      this.isEditing = false
      if (this.editableName !== this.value) {
        // 手动输入后则不再采用标题规则
        this.$emit('set-ignore', true)
      }
      this.$emit('update', this.editableName)
      this.$emit('input', this.editableName)
    }
  }
}
</script>
<style lang="scss" scoped>
.input {
  border-bottom: 1px solid black;
  min-width: 400px;
}
</style>
