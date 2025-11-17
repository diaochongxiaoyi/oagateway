<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 16:09:15
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-10-17 09:28:39
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/FinishDialog.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <el-dialog v-if="visible" :title="pageTitle" width="60%" :visible.sync="visible" :destroy-on-close="true" :close-on-click-modal="false">
    <tr-block-form
      ref="baseInfo"
      label-width="120px"
      :data="baseInfo"
      :form-items="formItems"
      :rules="basicRules"
      :list-types="listTypes"
      :span-size="1"
    >
      <template #commonFileList>
        <accessory-upload v-model="baseInfo.commonFileList" title=""></accessory-upload>
      </template>
    </tr-block-form>
    <div style="text-align: center">
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="back">取消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import AccessoryUpload from '@/components/AccessoryUpload.vue'

export default {
  name: 'finish-dialog',
  components: { AccessoryUpload },
  data() {
    return {
      pageTitle: '事项结项',
      visible: false,
      baseInfo: {
        finishSituation: '',
        finishSituationDesc: '',
        commonFileList: []
      },
      listTypes: {
        finishSituation: [
          {
            label: '事项已完成',
            value: '0'
          },
          {
            label: '事项未完成',
            value: '1'
          }
        ]
      },
      basicRules: {
        finishSituationDesc: [{ required: true, message: '请输入完成情况描述', trigger: 'blur' }],
        finishSituation: [{ required: true, message: '请选择完成情况', trigger: 'blur' }]
      },
      formItems: [
        {
          label: '完成情况',
          prop: 'finishSituation',
          type: 'select',
          listTypeName: 'finishSituation'
        },
        {
          label: '完成情况描述',
          prop: 'finishSituationDesc'
        },
        {
          label: '附件',
          prop: 'commonFileList',
          slotName: 'commonFileList'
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
      this.$emit('submit', {
        ...this.baseInfo
      })
      // 关闭对话框
      this.back()
    },
    openDialog(data = {}) {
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
