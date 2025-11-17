<template>
  <tr-page-layout :close="_back">
    <tr-collapse title="标题">
      <tr-form
        ref="approval-form"
        v-model="approval"
        :columns="3"
        label-position="right"
        layout="horizontal"
        :models="approvalModels"
        :text-mode="true"
      >
      </tr-form>
    </tr-collapse>
    <template #operate>
      <el-button @click="_back">返回</el-button>
    </template>
  </tr-page-layout>
</template>
<config>
    {
    "title": "申请审批查看",
    "activeMenu": "/apply/approval/list"
    }
</config>
<script>
import { approvalGetOneById } from './apis'
export default {
  name: 'detail',
  data() {
    return {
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
  created() {
    const id = this.$route.query.id
    if (id) {
      this.getDetail(id)
    }
  },
  methods: {
    getDetail(id) {
      approvalGetOneById({ id }).then(res => {
        this.approval = res.result
      })
    }
  }
}
</script>
