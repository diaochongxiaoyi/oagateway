<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 14:07:08
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-13 15:20:53
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/components/NodeDialog.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <el-dialog v-if="visible" :title="pageTitle" width="50%" :visible.sync="visible" :destroy-on-close="true" :close-on-click-modal="false">
    <tr-block-form
      ref="baseInfo"
      label-width="120px"
      :data="baseInfo"
      :form-items="formItems"
      :rules="basicRules"
      :list-types="listTypes"
      :span-size="1"
    />
    <div style="text-align: center">
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="back">取消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import lib from '@/utils/lib'
export default {
  name: 'NodeDialog',
  components: {},
  data() {
    return {
      pageTitle: '新增节点',
      visible: false,

      baseInfo: {
        nodeName: '',
        startDate: '',
        endDate: ''
      },
      listTypes: {},
      basicRules: {
        nodeName: [{ required: true, message: '请输入节点标题', trigger: 'blur' }],
        startDate: [{ required: true, message: '请选择开始时间', trigger: 'blur' }],
        endDate: [{ required: true, message: '请选择完成时间', trigger: 'blur' }]
      },
      formItems: [
        {
          label: '节点标题',
          prop: 'nodeName',
          bind: {
            maxlength: 80
          }
        },
        {
          label: '开始时间',
          prop: 'startDate',
          type: 'date',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: {}
          }
        },
        {
          label: '完成时间',
          prop: 'endDate',
          type: 'date',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: {}
          }
        }
      ]
    }
  },
  created() {},
  mounted() {},
  methods: {
    async handleSubmit() {
      await this.$multiFormValidatePlus([this.$refs['baseInfo']])
      // 关闭对话框后，执行提交操作
      this.$emit('submit', { tempId: lib.str.randomStr(), ...this.baseInfo })
      // 关闭对话框
      this.back()
    },
    openDialog(data = {}) {
      const { tempId } = data
      console.log(data, 9999)
      if (tempId) {
        this.pageTitle = '编辑节点'
        // 获取修改数据
        this.baseInfo = data
      }
      this.visible = true
    },
    back() {
      this.visible = false
      this.baseInfo = {}
    }
  }
}
</script>

<style lang="scss" scoped></style>
