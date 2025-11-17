<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-10-23 22:39:48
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
      <el-divider>表格操作</el-divider>
      <el-form-item label="操作">
        <el-button-group>
          <el-button type="primary" round icon="el-icon-plus" @click="handleAddTr">添加行</el-button>
          <el-button type="primary" round icon="el-icon-plus" @click="handleAddTd">添加列</el-button>
        </el-button-group>
      </el-form-item>
      <el-divider>表格样式</el-divider>
      <el-form-item label="边框">
        <el-switch v-model="currentSchema.componentProps.border"></el-switch>
      </el-form-item>
      <el-form-item label="边框类型">
        <el-radio-group v-model="currentSchema.componentProps.borderType">
          <el-radio-button label="solid">实线</el-radio-button>
          <el-radio-button label="dotted">点线</el-radio-button>
          <el-radio-button label="dashed">虚线</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="边框颜色">
        <el-color-picker v-model="currentSchema.componentProps.borderColor"></el-color-picker>
      </el-form-item>
      <el-form-item label="边框高度">
        <input-size v-model="currentSchema.componentProps.borderHeight" />
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import InputSize from '../../extensions/input-size/InputSize.vue'
export default {
  name: 'ConfigPanel',
  components: {
    InputSize
  },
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
    // 添加行
    handleAddTr() {
      const trArray = this.currentSchema.children
      const trIndex0 = trArray[0]
      const trTemp = {
        type: 'tr',
        children: Array.from(trIndex0.children).map(it => {
          return {
            type: 'td',
            componentProps: {
              colspan: 1,
              rowspan: 1,
              isMerged: false
            },
            children: []
          }
        }),
        id: ''
      }
      trArray.push(trTemp)
    },
    // 添加列
    handleAddTd() {
      const trArray = this.currentSchema.children
      trArray.forEach(tdArray => {
        tdArray.children.push({
          type: 'td',
          componentProps: {
            colspan: 1,
            rowspan: 1,
            isMerged: false
          },
          children: []
        })
      })
      const tdArray = this.currentSchema.header
      tdArray.push({
        type: 'th',
        componentProps: {
          width: ''
        }
      })
    }
  }
}
</script>

<style></style>
