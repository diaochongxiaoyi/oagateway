<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-30 15:50:15
-->
<template>
  <div style="padding: 12px">
    <el-form :model="currentSchema" label-width="100px">
      <el-form-item label="标签名">
        <el-input v-model="currentSchema.name" disabled></el-input>
      </el-form-item>
      <el-form-item label="唯一标识">
        <el-input v-model="currentSchema.id" disabled></el-input>
      </el-form-item>
      <el-form-item label="排列方式">
        <el-radio-group v-model="currentSchema.componentProps.colNum" @input="handleColNumInput">
          <el-radio-button label="2">1行2列</el-radio-button>
          <el-radio-button label="3">1行3列</el-radio-button>
          <el-radio-button label="4">1行4列</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="栅格列间距">
        <el-input-number v-model="currentSchema.componentProps.gutter" :min="0"></el-input-number>
      </el-form-item>
      <el-form-item label="列编辑">
        <div v-for="(col, index) in currentSchema.children" :key="index" style="margin-bottom: 4px">
          <el-input-number v-model="col.componentProps.span" :min="0"></el-input-number>
          <i class="el-icon-delete" style="margin-left: 6px; cursor: pointer" @click="handleDelCol(index)"></i>
        </div>
        <el-button type="text" @click="handleAddCol">添加</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  name: 'ConfigPanel',
  inject: ['designer'],
  data() {
    return {}
  },
  computed: {
    currentSchema() {
      const checkedNode = this.designer.state.checkedNode
      return checkedNode
    }
  },
  methods: {
    // 新增列操作
    handleAddCol() {
      const colNum = this.currentSchema.componentProps.colNum
      this.currentSchema.children.push({
        type: 'col',
        children: [],
        componentProps: {
          span: 24 / colNum
        },
        id: ''
      })
    },
    // 删除列操作
    handleDelCol(index) {
      this.currentSchema.children.splice(index, 1)
    },
    // 排列方式
    handleColNumInput(e) {
      this.currentSchema.children.forEach(it => {
        it.componentProps.span = 24 / e
      })
    }
  }
}
</script>

<style></style>
