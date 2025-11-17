<template>
  <div class="table-page" style="padding: 0">
    <div>
      <div class="top-title">
        <span class="span-title">个人常用意见</span>
      </div>
      <tr-table
        ref="baseTable"
        class="padding20"
        table-name="onlyTempOpen_tradeSystem_doneListTable"
        :columns="tableColumn"
        :data="list"
        :total="total"
        :row-buttons="rowButtons"
        :top-buttons="topButtons"
        :show-selection="false"
      />
    </div>

    <el-dialog :title="title" :visible.sync="dialogVisible" width="550px" :before-close="handleClose">
      <el-form ref="dynamicValidateForm" :model="form" label-width="90px" class="demo-dynamic">
        <el-form-item prop="remarkContent" label="意见内容" :rules="[{ required: true, message: '请输入常用意见', trigger: 'blur' }]">
          <el-input
            v-model="form.remarkContent"
            :autosize="{ minRows: 8 }"
            type="textarea"
            placeholder="请输入内容"
            maxlength="500"
            show-word-limit
          >
          </el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<config>
      {
          "title": "个人常用意见"
      }
      </config>
<script>
import listMixins from '@/mixins/list'
export default {
  name: 'personal-settings',
  mixins: [listMixins],
  data() {
    return {
      formItemList: [],
      form: {
        remarkContent: ''
      },
      thisId: null,
      moduleName: 'personal',
      title: '添加个人常用意见',
      dialogVisible: false,
      topButtons: [
        {
          name: '添加常用意见',
          title: '添加常用意见',
          type: 'primary',
          func: () => {
            this.handleAddBtnClick()
          }
        }
      ],
      rowButtons: [
        {
          name: '编辑',
          title: '编辑',
          mfunction: 'handleEdit',
          func: (row, index, tableData) => {
            this.handleEdit(row)
          }
        },
        {
          name: '置顶',
          title: '置顶',
          mfunction: 'handleTop',
          disabled: (row, index, tableData) => {
            return row._index === 0
          },
          func: (row, index, tableData) => {
            this.handleTop(row.id)
          }
        },
        {
          name: '删除',
          title: '删除',
          mfunction: 'handleDel',

          func: row => {
            this.$confirm('确认要删除该条数据源么？', '确认', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              titleType: 'error'
            })
              .then(res => {
                this.handleDel(row.id)
              })
              .catch(err => {
                this.$message.info('已取消删除操作')
              })
          }
        }
      ],
      tableColumn: [
        {
          label: '常用意见',
          prop: 'remarkContent'
        }
      ]
    }
  },
  watch: {
    dialogVisible: {
      handler(val) {
        if (!val) {
          this.form = {}
        }
      }
    }
  },
  created() {
    this.loadData()
  },
  activated() {
    this.loadData()
  },
  methods: {
    _load(params) {
      return this.$commonGet(this.moduleName, 'pageQuery', params)
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 100
      }
    },
    handleClose() {
      this.dialogVisible = false
    },
    handleEdit(val) {
      this.dialogVisible = true
      this.title = '编辑个人意见'
      this.thisId = val.id
      this.$set(this.form, 'remarkContent', val.remarkContent)
    },
    handleTop(val) {
      this.$commonPost(this.moduleName, 'top', { id: val })
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$message.success('置顶成功！')
            this.loadData()
          }
        })
        .catch(console.log)
    },
    handleDel(id) {
      if (!id) {
        this.$message.warning('系统错误：未传入id！')
        return
      }
      this.$commonDelete(this.moduleName, 'delete', { id })
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$message.success('刪除成功！')
            this.loadData()
          }
        })
        .catch(console.log)
    },
    submit() {
      this.$refs['dynamicValidateForm'].validate(valid => {
        if (valid) {
          const api = this.title === '编辑个人意见' ? 'update' : 'save'
          this.form.id = this.thisId
          this.$commonPost(this.moduleName, api, this.form).then(res => {
            if (res && res.code === 200) {
              this.$message.success('操作成功！')
              this.dialogVisible = false
              this.form = {}
              this.loadData()
            }
          })
        }
      })
    },
    handleAddBtnClick() {
      this.title = '新增个人意见'
      this.dialogVisible = true
      this.thisId = null
    }, // 按钮触发事件
    handlesFactory(methodName, row) {
      this[methodName](row)
    }
  }
}
</script>
<style scoped lang="scss">
.page-warrp {
  height: 500px;
}
</style>
