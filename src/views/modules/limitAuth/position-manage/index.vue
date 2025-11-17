<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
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
      ref="table"
      class="all"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :row-buttons="tableOption.rowButtons"
      :top-buttons="tableOption.topButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :total="tableOption.table.total"
      :is-show-select="true"
      :selection-length="selectionList.length"
      @selection-change="handleSelectionChange"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
    <el-dialog :title="title" :visible.sync="dialogVisit" width="600px" :close-on-click-modal="false">
      <el-form ref="formName" label-position="right" label-width="120px" :rules="rules" :model="form">
        <el-form-item label="职位级别名称" prop="name">
          <el-input v-model="form.name" style="width: 80%" maxlength="32"></el-input>
        </el-form-item>
        <el-form-item label="职位级别顺序">
          <el-input v-model="form.sort" oninput="value=value.replace(/[^0-9]/g,'')" style="width: 80%" maxlength="11"></el-input>
        </el-form-item>
        <el-form-item label="职位级别描述">
          <el-input v-model="form.remark" style="width: 80%" type="textarea" maxlength="256"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisit = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<config>
  {
      "title": "职位级别管理"
  }
  </config>
<script>
import CardTitle from '@/components/CardTitle'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'matters2',
  components: {
    CardTitle,
    AccessoryUpload
  },
  data() {
    return {
      fileList: [],
      title: '新建职位级别',
      isAdd: true,
      selectionList: [],
      form: {},
      dialogVisit: false,
      rules: {
        name: [{ required: true, message: '请输入职位级别名称', trigger: 'blur' }]
      },
      userid: null,
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        topButtons: [
          {
            name: '新增', // 按钮名称
            title: '新增组织信息', // 按钮提示
            type: 'primary', // 按钮类型
            func: row => {
              this.oprateAdd()
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            title: '编辑用户信息',
            func: row => {
              this.editForm(row)
            }
          },
          {
            name: '删除',
            func: row => {
              this._handleMessage(() => this.delUser(row), { msg: '是否确认删除该数据?' })
            }
          }
        ],
        columns: [
          {
            label: '职位级别名称',
            minWidth: 200,
            align: 'center',
            prop: 'name',
            render: (text, row) => {
              return (
                <span style="cursor:pointer" onClick={event => this.toDetail(row, 1)}>
                  {text}
                </span>
              )
            }
          },
          {
            label: '职位级别描述',
            align: 'center',
            prop: 'remark'
          },
          {
            label: '级别顺序',
            align: 'center',
            minWidth: 100,
            prop: 'sort'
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
            label: '职位级别名称',
            prop: 'name',
            type: 'input'
          },
          {
            label: '职位级别描述',
            prop: 'remark',
            type: 'input'
          }
        ]
      }
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    oprateAdd() {
      this.dialogVisit = true
      this.isAdd = true
      this.title = '新建职位级别'
      this.form = {}
    },
    editForm(val) {
      this.$commonGet('auth', 'rankQueryById', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.dialogVisit = true
          this.isAdd = false
          this.title = '编辑职位级别'
          this.form = res.result
        }
      })
    },
    delUser(val) {
      this.$commonPost('auth', 'rankDelete', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.loadData()
          this.$message.success('操作成功')
        }
      })
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    submitForm() {
      this.$refs['formName'].validate(valid => {
        if (valid) {
          if (this.isAdd) {
            this.form.code = Date.now()
          }
          const api = this.isAdd ? 'rankSave' : 'rankUpdateById'
          this.$commonPost('auth', api, this.form).then(res => {
            if (res.code === 200) {
              this.dialogVisit = false
              this.loadData()
              this.$message.success('操作成功')
              this.form = {}
            }
          })
        }
      })
    },
    loadData(val) {
      const formData = this.formOption.formData
      this.$commonGet('auth', 'rankPageQuery', formData).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result?.records ?? []
          this.tableOption.table.total = res.result?.total ?? 0
        }
      })
    },
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    toDetail(val, type) {
      this.$router.push({
        path: '/oaEmailManage/detail',
        query: {
          id: val.id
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
.online {
  color: #1890ff;
}
.arrow {
  cursor: pointer;
}

.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 260px);
}
.new {
  color: red;
  font-size: 10px;
  font-weight: 400;
  vertical-align: top;
}
</style>
