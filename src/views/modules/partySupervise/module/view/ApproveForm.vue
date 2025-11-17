<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-04 08:04:32
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-20 09:47:21
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/ApproveForm.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <div>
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
  </div>
</template>

<script>
export default {
  name: 'approve-form',
  components: {},
  data() {
    return {
      baseInfo: {
        approvalName: '',
        approvalResult: '',
        opinionDetails: ''
      },
      listTypes: {
        approvalResult: [
          {
            label: '通过',
            value: '0'
          },
          {
            label: '驳回',
            value: '1'
          }
        ]
      },
      basicRules: {
        approvalResult: [{ required: true, message: '请选择审批意见', trigger: 'blur' }],
        opinionDetails: [{ required: true, message: '请填写意见详情', trigger: 'blur' }]
      },
      formItems: [
        {
          label: '审批人',
          prop: 'approvalName',
          disabled: true
        },
        {
          label: '审批意见',
          prop: 'approvalResult',
          type: 'select',
          listTypeName: 'approvalResult'
        },
        {
          label: '意见详情',
          prop: 'opinionDetails',
          type: 'textarea',
          bind: {
            rows: 5
          }
        }
      ]
    }
  },
  created() {},
  mounted() {
    this.baseInfo.approvalName = this.$store.state.user.sysuser.name
  },
  methods: {
    async handleSubmit() {
      await this.$multiFormValidatePlus([this.$refs['baseInfo']])
      // 关闭对话框后，执行提交操作
      this.$emit('submit', { ...this.baseInfo })
      // 关闭对话框
      this.back()
    }
  }
}
</script>

<style lang="scss" scoped></style>
