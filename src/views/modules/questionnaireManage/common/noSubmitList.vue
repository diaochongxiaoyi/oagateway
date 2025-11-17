<template>
  <div>
    <el-dialog
      v-if="dialogVisible"
      title="未提交人员名单"
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :modal-append-to-body="true"
      :width="dialogWidth"
      @before-close="close"
    >
      <div class="container">
        <tr-search-form
          ref="searchForm"
          label-width="80px"
          :form-items="formOption.formItems"
          :data="formOption.formData"
          :list-types="formOption.listTypes"
          @reset="formResetClick"
          @search="formSearchClick"
        >
        </tr-search-form>
        <el-button type="primary" @click="handleExportBtnClick(id)">导出</el-button>
        <tr-table
          :table="tableOption.table"
          :data="tableOption.table.data"
          :columns="tableOption.columns"
          :page-size="tableOption.table.pageSize"
          :page-num="tableOption.table.pageNum"
          show-pagination
          :total="tableOption.table.total"
          :is-show-select="true"
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
        >
        </tr-table>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import filters from '@/utils/filters'
export default {
  name: 'submit-list',
  props: {
    // 双向绑定的值
    value: {
      type: [Number, Array, String],
      default: null
    },
    id: {
      type: Number,
      default: null
    },
    // 是否多选，默认为否
    multiple: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    // 数据对象中与value对应的字段名称
    valueField: {
      type: String,
      default: () => {
        return 'id'
      }
    },
    size: {
      type: String,
      default: () => {
        return 'mini'
      }
    },
    // input 宽度
    width: {
      type: String,
      default: '100%'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dialogWidth: {
      type: String,
      default: '900px'
    },
    clearable: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    content: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      selectedNode: [],
      backupSelectedNode: [],
      showContent: '',
      filterText: '',
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      defaultValue: '',
      dialogVisible: false,
      organizationList: [],
      labelList: [],
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [],
          firstColumn: { type: 'index', width: 100, label: '序号' },
          pageNum: 1,
          pageSize: 10
        },
        columns: [
          {
            label: '用户',
            minWidth: 200,
            align: 'center',
            prop: 'userName'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '用户',
            prop: 'userName',
            type: 'input'
          }
        ],
        listTypes: {
          surveyState: [
            { label: '1111', value: 0 },
            { label: '2222', value: 1 }
          ]
        }
      }
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val) {
          if (this.labelList.length === 0) {
            this.init()
          }
        } else {
          this.showContent = ''
          this.selectedNode = []
        }
      },
      immediate: true
    },
    filterText(val) {
      this.$refs.orgTree.filter(val)
    },
    dialogVisible(val) {
      if (val) {
        this.defaultValue = this.value
      }
    }
  },
  methods: {
    // 点击选择按钮时打开dialog
    loadData() {
      if (this.id) {
        const params = {
          pageNum: this.tableOption.table.pageNum,
          pageSize: this.tableOption.table.pageSize,
          surveyId: this.id,
          ...this.formOption.formData
        }
        this.$commonGet('survey', 'unanswered', params).then(res => {
          if (res.code == 200) {
            this.tableOption.table.data = res?.result?.rows ?? []
            this.tableOption.table.total = res?.result?.total ?? 0
          }
        })
      } else {
        this.$message.warning('未获取到问卷id')
      }
    },
    clearHandle() {
      this.showContent = ''
    },
    open() {
      this.dialogVisible = true
      this.loadData()
    },
    close() {
      this.dialogVisible = false
      this.clear()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData()
      this.countMaxHeight()
    },
    handleExportBtnClick(id) {
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        surveyId: this.id
      }
      this.$commonGet('survey', 'unansweredExport', params, {
        responseType: 'blob'
      }).then(res => {
        filters.downloadFn(res.data, '未提交人员' + '.xlsx')
      })
    },
    clear() {
      this.tableOption.table.data = []
      this.tableOption.table.total = 0
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.tableOption.table.pageSize = 10
    }
  }
}
</script>

<style lang="scss" scoped>
.el-dialog {
  height: 300px;
  overflow: auto;
}
.container {
  width: 100%;
}
.orgTree {
  width: 150px;
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  .filter-tree {
    overflow: auto;
    margin-top: 5px;
  }
  .left-tab {
    box-sizing: border-box;
    overflow: auto;
    height: 100%;
  }
}
.wrapper {
  width: 100%;
  /* height: 300px; */
}
.el-dialog__body {
  padding-top: 0px;
  padding-bottom: 0px;
}
.customTR {
  .el-col {
    padding: 10px;
  }
}
.select-container {
  margin-left: 20px;
  width: 90%;
}
</style>
