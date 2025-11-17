<template>
  <div>
    <tr-search-form
      ref="searchForm"
      label-width="120px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <tr-table
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      :row-buttons="tableOption.rowButtons"
      :top-buttons="tableOption.topButtons"
      show-pagination
      :total="tableOption.table.total"
      row-click-radio
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
    <el-dialog title="修改用户信息" :visible.sync="wxUserInfoForm.groupFormShow" width="800px">
      <el-form ref="groupForm" :model="wxUserInfoForm.groupForm" :rules="wxUserInfoForm.groupFormRule" label-width="120px">
        <el-form-item label="企业微信用户ID" prop="wechatNo">
          <el-input v-model="wxUserInfoForm.groupForm.wechatNo"></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="state">
          <el-radio-group v-model="wxUserInfoForm.groupForm.state">
            <el-radio label="enable">启用</el-radio>
            <el-radio label="disable">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="wxUserInfoForm.groupFormShow = false">取 消</el-button>
        <el-button type="primary" @click="confirmAddProject">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<config>
{
"title": "企业微信用户"
}
</config>
<script>
export default {
  name: 'index',
  data() {
    return {
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        columns: [
          {
            label: '用户ID',
            align: 'center',
            prop: 'userId'
          },
          {
            label: '用户姓名',
            align: 'center',
            prop: 'userName'
          },
          {
            label: '用户编号（工号）',
            align: 'center',
            prop: 'userNo'
          },
          {
            label: '企业微信用户ID',
            align: 'center',
            prop: 'wechatNo'
          },
          {
            label: '状态',
            align: 'center',
            prop: 'state',
            render: text => {
              return <span>{text === 'enable' ? '启用' : '禁用'}</span>
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              debugger
              this.wxUserInfoForm.groupFormShow = true
              this.wxUserInfoForm.groupForm = row
            }
          }
        ],
        topButtons: [
          {
            name: '同步',
            title: '同步',
            type: 'primary', // 按钮类型
            func: () => {
              this.syncWxUserInfo()
            }
          }
        ]
      },
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10
        },
        formItems: [
          {
            label: '用户id',
            prop: 'userId',
            type: 'input'
          },
          {
            label: '用户姓名',
            prop: 'userName',
            type: 'input'
          },
          {
            label: '用户编号',
            prop: 'userNo',
            type: 'input'
          }
        ]
      },
      wxUserInfoForm: {
        groupFormShow: false,
        groupForm: {
          wechatNo: '',
          state: ''
        },
        groupFormRule: {
          userGroupName: [{ required: true, message: '请输入分组名称', trigger: 'change' }]
        },
        addGroupId: '',
        selectItem: [],
        currentUserList: []
      }
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    confirmAddProject() {
      this.wxUserInfoForm.groupFormShow = false
      this.$commonPost('common', 'updateWxUserInfo', this.wxUserInfoForm.groupForm).then(res => {
        if (res.code === 200) {
          this.$message.success('更新成功')
          this.loadData()
        }
      })
    },
    syncWxUserInfo() {
      this.$commonGet('common', 'syncWxUserInfo').then(res => {
        if (res.code === 200) {
          this.$message.success('同步成功')
        }
      })
    },
    updateWxUserInfo() {
      const form = {}
      this.$commonGet('common', 'updateWxUserInfo', form).then(res => {})
    },
    loadData(val) {
      const formData = this.formOption.formData
      formData.pageNum = this.tableOption.table.pageNum
      formData.pageSize = this.tableOption.table.pageSize
      this.$commonGet('common', 'getWxUserInfo', formData).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result?.rows ?? []
          this.tableOption.table.total = res.result?.total ?? 0
        }
      })
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
    }
  }
}
</script>

<style scoped lang="scss"></style>
