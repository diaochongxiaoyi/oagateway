<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-02 14:10:42
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-09-26 15:24:09
 * @FilePath: /party-construction-front-pc /src/views/modules/partySupervise/components/YearListAdd.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <el-dialog v-if="visible" :title="pageTitle" width="60%" :visible.sync="visible" :destroy-on-close="true" :close-on-click-modal="false">
    <tr-block-form :data="baseInfo" :span-size="1" :form-items="formItems" />
    <div class="footer-buttons">
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="back">取消</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  name: 'YearListAdd',
  components: {},
  data() {
    return {
      pageTitle: '新增年度清单',
      visible: false,

      baseInfo: {
        inventoryName: '',
        year: ''
      },
      formItems: [
        { label: '所属单位', prop: 'orgName', span: 1, bind: { readonly: true } },
        {
          label: '清单名称',
          prop: 'inventoryName',
          span: '2',
          bind: {
            maxlength: 80
          }
        },
        {
          label: '年度',
          prop: 'year',
          type: 'year',
          bind: {
            valueFormat: 'yyyy'
          }
        }
      ]
    }
  },
  created() {},
  mounted() {},
  methods: {
    openDialog(_data = {}) {
      const data = JSON.parse(JSON.stringify(_data))
      const { sysuserorg } = this.$store.state.user
      const orgId = sysuserorg[0].buss_organ_id
      const orgName = sysuserorg[0].orgName
      const { id } = data
      this.baseInfo.id = id || ''
      if (id) {
        this.baseInfo.inventoryName = data.inventoryName
        this.baseInfo.year = data.year
        this.baseInfo.id = ''
      }
      this.baseInfo.orgId = orgId
      this.baseInfo.orgName = orgName
      this.visible = true
    },
    back() {
      this.baseInfo = {}
      this.visible = false
      this.$emit('close', false)
    },
    handleSubmit() {
      const method = this.baseInfo.id ? 'updateYear' : 'addYear'
      const params = {
        ...this.baseInfo
      }
      this.$commonPost('partySupervise', method, { ...params }).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.baseInfo = {}
          this.visible = false
          this.$emit('close', false)
          this.$emit('refresh')
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.footer-buttons {
  text-align: center;
}
</style>
