<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 16:06:14
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-10-17 09:49:01
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/ProgressAddDialog.vue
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
    >
      <template #commonFileList>
        <accessory-upload v-model="baseInfo.commonFileList" title="" @updateFileData="updateFileData"></accessory-upload>
      </template>
    </tr-block-form>
    <div style="text-align: center">
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="back">取消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import lib from '@/utils/lib'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'progress-add-dialog',
  components: { AccessoryUpload },
  data() {
    return {
      pageTitle: '进度情况填报',
      visible: false,

      baseInfo: {
        progressDetail: '',
        commonFileList: []
      },
      listTypes: {},
      basicRules: {
        progressDetail: [{ required: true, message: '请输入进度情况', trigger: 'blur' }]
      },
      formItems: [
        {
          label: '进度情况',
          prop: 'progressDetail',
          type: 'textarea',
          bind: {
            rows: 6,
            maxLength: 255
          }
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
    updateFileData(e) {
      this.baseInfo.commonFileList = e
    },
    async handleSubmit() {
      await this.$multiFormValidatePlus([this.$refs['baseInfo']])
      // 关闭对话框后，执行提交操作
      this.$emit('submit', {
        tempId: lib.str.randomStr(),
        ...this.baseInfo
      })
      // 关闭对话框
      this.back()
    },
    openDialog(data = {}) {
      // 获取修改数据
      this.baseInfo = {
        ...data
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
