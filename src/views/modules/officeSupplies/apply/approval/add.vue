<template>
  <tr-page-layout :title="title" :close="_back">
    <tr-collapse title="标题">
      <tr-form
        ref="approval-form"
        v-model="approval"
        :columns="3"
        label-position="right"
        layout="horizontal"
        :models="approvalModels"
        :text-mode="false"
      >
      </tr-form>
    </tr-collapse>
    <template #operate>
      <el-button @click="_back">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </tr-page-layout>
</template>
<config>
{
    "title": "新建申请审批",
    "activeMenu": "/apply/approval/list"
}
</config>
<script>
import { sync } from '@jxcc/tr-utils'
import { trRequestGet, trRequestPost, trRequestCacheGet } from '@jxcc/tr-plugin-request'
import { approvalSave, approvalUpdateById, approvalGetOneById } from './apis'
export default {
  name: 'add',
  data() {
    return {
      title: '',
      isEdit: false,
      approvalModels: [
        {
          id: 'applicantName',
          prop: 'applicantName',
          label: '申请人',
          column: 1,
          component: 'tr-input',
          required: true,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 64,
            minlength: 0
          }
        },
        {
          id: 'applicantDeptName',
          prop: 'applicantDeptName',
          label: '申请部门',
          column: 1,
          component: 'tr-input',
          required: true,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 120,
            minlength: 0
          }
        }
      ],
      approval: {}
    }
  },

  computed: {},
  created() {
    const id = this.$route.query.id
    if (id) {
      this.getDetail(id)
      this.title = '编辑申请审批'
      this.isEdit = true
    } else {
      this.title = '新建申请审批'
      this.isEdit = false
    }
    this._updateTabName(this.title)
  },
  methods: {
    getDetail(id) {
      approvalGetOneById({ id }).then(res => {
        this.approval = res.result
      })
    },
    async handleSave(status) {
      const approvalValid = await this.$refs['approval-form'].validate()
      if (!approvalValid) return
      const params = this.approval
      if (this.approval.id) {
        // 更新
        const [err, res] = await sync(approvalUpdateById(params))
        if (!err) {
          this.$message.success('更新成功')
          this._saveToList('/apply/approval/list')
        }
      } else {
        // 保存
        const [err, res] = await sync(approvalSave(params))
        if (!err) {
          this.$message.success('新建成功')
          this._saveToList('/apply/approval/list')
        }
      }
    }
  }
}
</script>
