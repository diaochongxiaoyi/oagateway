<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">领导日常权限设置</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="100px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <!-- <el-button v-for="item in btnData" :key="item.btnName" @click="oprate(item.btnCode)">{{ item.btnName }}</el-button> -->
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :top-buttons="tableOption.topButtons"
      :row-buttons="tableOption.rowButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :row-button-size="tableOption.table.rowButtonSize"
      :total="tableOption.table.total"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
    <el-dialog title="权限设置" :visible.sync="dialogVisible" width="50%">
      <el-form ref="formName" label-position="right" style="height: 200px" label-width="120px" :rules="rules" :model="form">
        <el-form-item label="所属组织" prop="ownerOrgId">
          <el-select v-model="form.ownerOrgId" placeholder="请选择" @change="handleOrgChange">
            <el-option v-for="item in formOption.listTypes.sysCodeList" :key="item.orgId" :label="item.orgName" :value="item.orgId">
            </el-option> </el-select
        ></el-form-item>
        <el-form-item label="领导姓名" prop="leaderUserId">
          <gateway-user-choice v-model="form.leaderUserId" :back-string="false" style="width: 80%" :org-id="organIdList" title="选择人员">
          </gateway-user-choice>
        </el-form-item>
        <el-form-item label="添加人" prop="manageUserIdList">
          <gateway-user-choice
            v-model="form.manageUserIdList"
            :back-string="false"
            style="width: 80%"
            :org-id="organIdList"
            title="选择人员"
            multiple
          >
          </gateway-user-choice>
        </el-form-item>
      </el-form>
      <div class="footer">
        <el-button @click="selectCancle">取消</el-button>
        <el-button type="primary" @click="submityAudit">提交</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'report-template',

  data() {
    return {
      rules: {
        ownerOrgId: [{ required: true, message: '请选择所属组织', trigger: 'change' }],
        leaderUserId: [{ required: true, message: '请选择领导姓名', trigger: 'change' }],
        manageUserIdList: [{ required: true, message: '请选择添加人', trigger: 'change' }]
      },
      organIdList: this.$store.state.user.buss_organ_id,
      dialogVisible: false,
      selectionList: [],
      form: {},
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {},
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 9,
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作',
            minWidth: 100 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '新增',
            title: '新增',
            type: 'primary', // 按钮类型
            func: () => {
              this.form = {
                ownerOrgId: '',
                leaderUserId: '',
                manageUserIdList: []
              }
              this.dialogVisible = true
            }
          }
        ],
        formItems: [],
        // 行操作按钮
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',

            func: (row, index, tableData) => {
              this.form = row
              this.dialogVisible = true
            }
          },

          {
            name: '删除',
            title: '删除',

            func: (row, index, tableData) => {
              this.deleteById(row.id)
            }
          }
        ],

        columns: [
          {
            label: '所属组织',
            align: 'center',
            prop: 'ownerOrgName'
          },

          {
            label: '领导姓名',
            align: 'center',
            prop: 'leaderUserName'
          },
          {
            label: '添加人',
            align: 'center',
            minWidth: 150,
            prop: 'manageUserNameList'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          columnsList: getDictionaryListFromType('banner_type'),
          sysCodeList: []
        },
        formItems: [
          {
            label: '领导姓名',
            prop: 'leaderUserName',
            type: 'input'
          },

          {
            label: '所属组织',
            prop: 'ownerOrgId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织',
              clearable: true
            }
          }
        ]
      },

      btnId: null
    }
  },
  created() {
    this.getListBySysCodeList()
  },
  mounted() {
    this.loadData()
    this.getOrganList()
  },
  methods: {
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          console.log(res)
          if (res.code === 200) {
            // this.orgList = res?.result?.organList ?? []
            this.organIdList = res?.result?.organIdList ?? [this.$store.state.user.buss_organ_id]
            this.organList = res?.result?.organList ?? []
          }
        })
      }
    },
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['schedule_manage'] }).then(res => {
        if (res.code === 200) {
          this.formOption.listTypes.sysCodeList = res.result
        }
      })
    },

    //删除分类
    deleteById(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('scheduleInfo', 'delFlagByIdRole', { id: val }).then(res => {
            if (res.code == 200) {
              console.log(res.result)
              this.$message.success('删除成功')
              this.loadData()
            } else {
              this.$message({
                type: 'info',
                message: '删除失败'
              })
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },

    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    handleOrgChange(val) {
      const org = this.formOption.listTypes.sysCodeList.find(item => item.orgId === val)
      this.form.ownerOrgName = org ? org.orgName : ''
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('scheduleInfo', 'pageQueryRole', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },

    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.createTime
      return params
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    selectCancle() {
      this.form = {
        ownerOrgId: '',
        leaderUserId: '',
        manageUserIdList: []
      }
      this.$refs.formName.resetFields()
      this.dialogVisible = false
    },
    submityAudit() {
      this.$refs.formName.validate().then(res => {
        if (res) {
          const api = this.form.id ? 'updateRole' : 'saveRole'
          //   this.form.leaderUserId = this.form.leaderUserId
          //   this.form.manageUserIdList = this.form.manageUserIdList
          this.$commonPost('scheduleInfo', api, this.form).then(res => {
            if (res.code == 200) {
              this.$message.success('保存成功')
              this.dialogVisible = false
              this.form = {
                ownerOrgId: '',
                leaderUserId: '',
                manageUserIdList: []
              }
              this.$refs.formName.resetFields()
              this.loadData()
            } else {
              this.$message({
                type: 'info',
                message: '保存失败'
              })
            }
          })
        }
      })
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },
    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
.click {
  color: #00afff;
  cursor: pointer;
}
</style>
