<template>
  <div style="padding: 0">
    <div class="top-title">
      <span class="span-title">功能分类管理</span>
    </div>
    <div class="padding20">
      <tr-table
        ref="netDesignTable"
        :table="classTableOps"
        :columns="classTableOps.columns"
        :data="classTableOps.data"
        :page-num="classTableOps.pageNum"
        :top-buttons="classTableOps.topButtons"
        :max-height="classTableOps.maxHeight"
        :page-size="classTableOps.pageSize"
        :total="classTableOps.total"
        :row-buttons="classTableOps.rowButtons"
        show-pagination
        @size-change="handlePageSizeChange"
        @current-change="handlePageNumChange"
        @selection-change="selectionItem"
        @row-click="handleRowClick"
      >
      </tr-table>
    </div>
    <el-dialog title="新增/编辑分类" :visible.sync="categoryVisible" width="600px" :close-on-click-modal="false" @closed="closeDialog">
      <el-form ref="formName" label-position="right" label-width="120px" :rules="rules" :model="form">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" style="width: 80%" maxlength="32"></el-input>
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input v-model="form.sort" oninput="value=value.replace(/[^0-9]/g,'')" style="width: 80%" maxlength="8"></el-input>
        </el-form-item>

        <el-form-item label="是否启用" prop="state"
          ><el-radio v-model="form.state" label="enable">启用</el-radio>
          <el-radio v-model="form.state" label="disable">停用</el-radio>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="categoryVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<config>
{
"title":"功能分类管理"
}
</config>

<script>
export default {
  name: 'classification-manage',
  data() {
    return {
      organIdList: this.$store.state.user.buss_organ_id,
      orgList: null,
      searchFormOps: {
        data: {},
        listTypes: {
          needApprovalFlagList: [
            {
              label: '是',
              value: 1
            },
            {
              label: '否',
              value: 0
            }
          ],
          sysCodeList: []
        }
      },
      classTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '分类排序',
            prop: 'sort',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '功能分类名称',
            prop: 'name',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '是否启用',
            prop: 'state',
            align: 'center',
            minWidth: '140',
            render: (text, row) => {
              return text === 'enable' ? <span>{<el-checkbox checked />}</span> : <span>{<el-checkbox checked disabled />}</span>
            }
          },
          {
            label: '下属功能',
            prop: 'functionNumber',
            align: 'center',
            minWidth: '140'
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.categoryVisible = true
              this.form = {
                id: row.id,
                name: row.name,
                sort: row.sort,
                state: row.state
              }
            }
          },
          {
            name: '删除',
            func: row => {
              this.deleteCategoryItem(row)
            }
          }
        ],
        data: [],
        topButtons: [
          {
            name: '新建',
            title: '新建',
            type: 'primary',
            func: () => {
              this.categoryVisible = true
              this.form = {
                state: '',
                sort: '',
                name: ''
                // 其他默认值
              }
              this.$refs['formName'].clearValidate()
            }
          }
          // {
          //   name: '批量删除',
          //   title: '删除',
          //   type: 'primary',
          //   func: row => {
          //     this.deleteCategoryItem()
          //   }
          // }
        ],
        // firstColumn: {
        //   type: 'selection',
        //   width: '80',
        //   label: '',
        //   fixed: true
        // },
        rowButtonsConfig: {
          width: 120
        }
      },
      currentOrgId: this.$store.state.user.buss_organ_id,
      categoryVisible: false,
      form: {
        state: '',
        sort: '',
        name: ''
      },
      rules: {
        name: [{ required: true, message: '请输入分类名称', trigger: 'change' }],
        sort: [{ required: true, message: '请输入排序', trigger: ['blur', 'change'] }],
        state: [{ required: true, message: '请选择是否启用', trigger: ['blur', 'change'] }]
      },
      selectItem: []
    }
  },
  mounted() {
    // this.getListBySysCodeList()

    this.getList(true)
  },
  methods: {
    handleRowClick() {},
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['notice_center'] }).then(res => {
        if (res.code === 200) {
          this.searchFormOps.listTypes.sysCodeList = res.result
        }
      })
    },
    deleteCategoryItem(row) {
      const param = {}
      param.id = row.id
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonPost('appFunction', 'deleteAppFunctionClass', param).then(res => {
          this.$message.success('删除成功')
          this.getList(true)
        })
      })
    },
    closeDialog() {
      this.form = {
        groupCategoryFlag: 0,
        categoryIcon: null
      }
    },
    submitForm() {
      const param = {
        ...this.form
      }
      this.$refs['formName'].validate(res => {
        if (res) {
          let _api = 'saveAppFunctionClass'
          if (this.form.id) {
            _api = 'updateAppFunctionClass'
          }
          this.$commonPost('appFunction', _api, param).then(res => {
            if (res.code === 200) {
              this.$message.success('新增/修改成功')
              this.categoryVisible = false
              this.getList()
            }
          })
        }
      })
    },
    handleOrgChange(val) {
      const org = this.searchFormOps.listTypes.sysCodeList.find(item => item.orgId === val)
      this.form.ownerOrgName = org ? org.orgName : ''
    },
    handleResetClick() {
      this.searchFormOps.data = {}
      this.classTableOps.pageNum = 1
      this.getList(true)
    },
    handleSearchClick() {
      this.getList()
    },
    handlePageSizeChange(curPageSize) {
      this.classTableOps.pageSize = curPageSize
      this.classTableOps.pageNum = 1
      this.getList()
    },
    setDept(val) {},
    getList(refresh) {
      let params = this.getQueryParams(refresh)
      params = {
        ...params
      }
      this.$commonGet('appFunction', 'getAppFunctionList', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.classTableOps.data = res.result.rows
            this.classTableOps.total = res.result.total
          } else {
            this.classTableOps.data = []
            this.classTableOps.total = 0
          }
        }
      })
    },
    handlePageNumChange(curPageNum) {
      this.classTableOps.pageNum = curPageNum
      this.getList()
    },
    selectionItem(data) {
      this.selectItem = data
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.classTableOps
      // const { categoryName, needApprovalFlag, ownerOrgId } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize
      }
    }
  }
}
</script>

<style scoped lang="scss">
.top-title {
  height: 66px;
  width: 100%;
  align-items: center;
  display: flex;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 10px solid #f1f1f1;
  span {
    padding-left: 25px;
  }
}
</style>
