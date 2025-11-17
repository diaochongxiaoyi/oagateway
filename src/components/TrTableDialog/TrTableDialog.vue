<template>
  <div v-if="dialogVisible" class="tr-table-dialog">
    <el-dialog :title="title" :visible.sync="dialogVisible" :width="width" :before-close="handleClose">
      <tr-search-form
        :rules="formRules"
        :label-width="formLabelWidth"
        :form-items="formItems"
        :data="formData"
        :list-types="formListTypes"
        @reset="reset"
        @search="() => loadData(true)"
      />
      <tr-table
        ref="trTable"
        v-bind="{ table: tableDefault, ...$attrs }"
        :data="list"
        :total="total"
        show-pagination
        :top-show="false"
        :page-size="pageSize"
        :page-num="pageNum"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        @radio-change="handleRadioChange"
        @selection-change="handleSelectionChange"
      />
      <slot name="footer">
        <div class="footerBox">
          <el-button @click="cancel">取 消</el-button>
          <el-button v-if="showConfirm" type="primary" @click="confirm">确 定</el-button>
        </div>
      </slot>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'TrTableDialog',
  props: {
    // dialog title
    title: {
      type: String,
      default: '选择'
    },
    // dialog 宽
    width: {
      type: String,
      default: '60%'
    },
    showConfirm: {
      type: Boolean,
      default: true
    },
    errorMsg: {
      type: String,
      default: '请选择'
    },
    // 外部参数处理方法
    loadFunc: {
      required: true,
      type: Function,
      default: () => {
        throw Error('请添加 loadFunc')
      }
    },
    // ====form 配置======//
    formRules: {
      type: Object,
      default: () => {}
    },
    // label宽度
    formLabelWidth: {
      type: String,
      default: '100px'
    },
    // formItem配置
    formItems: {
      required: true,
      type: Array,
      default: () => []
    },
    // form绑定数据
    formData: {
      required: true,
      type: Object,
      default: () => {}
    },
    // 下拉数据源
    formListTypes: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      checkData: null,
      selectionData: [],
      dialogVisible: false,
      list: [],
      pageNum: 1,
      pageSize: 10,
      total: 0,
      // 默认的table 配置
      tableDefault: {
        firstColumn: {
          width: '60',
          type: 'radio'
        }
      },
      //
      type: ''
    }
  },
  methods: {
    // 获取单选数据
    getCheckData() {
      return this.checkData
    },
    // 获取多选数据
    getSelectionData() {
      return this.selectionData
    },
    show(type, refresh) {
      this.type = type
      this.dialogVisible = true
      if (!this.list.length) {
        this.loadData()
      } else {
        this.loadData('refresh')
      }
    },
    setSelection() {
      this.$nextTick(() => {
        if (this.$refs.trTable && this.selectionData.length) {
          this.selectionData.forEach(row => {
            console.log(this.$refs.trTable, row, 111)
            this.$refs.trTable.getTableInstance().toggleRowSelection(row, true)
          })
        }
      })
    },
    handleClose() {
      this.dialogVisible = false
    },
    // 加载数据
    loadData(refresh) {
      // 返回三个参数 pageNum pageSize formData
      if (refresh) {
        this.pageNum = 1
      }
      const load = this.loadFunc(this.pageNum, this.pageSize, this.formData)
      if (load && load.then) {
        load.then(
          response => {
            this.list = response.rows
            this.total = response.total
            this.$nextTick(() => {
              this.setSelection()
            })
          },
          () => {
            // 重置数据
            this.list = []
            this.total = 0
          }
        )
      } else {
        this.list = load.rows
        this.total = load.total
      }
    },
    // 点击重置
    reset() {
      this.pageNum = 1
      this.pageSize = 10
      this.$emit('rest')
    },
    handleCurrentChange(e) {
      this.pageNum = e
      this.loadData()
    },
    handleSizeChange(e) {
      this.pageNum = 1
      this.pageSize = e
      this.loadData()
    },
    handleRadioChange(row, radioCheckId) {
      this.checkData = row
    },
    handleSelectionChange(e) {
      this.selectionData = e
    },
    cancel() {
      this.$emit('dialogCancel')
      this.dialogVisible = false
      // TODO 关闭是否清楚数据？
    },
    // 确认点击
    confirm() {
      if (this.$attrs.table) {
        if (this.$attrs.table.firstColumn.type === 'selection') {
          this.checkSelectionResult()
        }
        if (this.$attrs.table.firstColumn.type === 'radio') {
          this.checkRadioResult()
        }
      } else {
        this.checkRadioResult()
      }
    },
    // 检查单选结果
    checkRadioResult() {
      if (!this.checkData) {
        this.$message.error(`${this.errorMsg}`)
        return
      }
      this.$emit('result', this.checkData, this.type)
      this.cancel()
    },
    // 检查多选结果
    checkSelectionResult() {
      if (!this.selectionData.length) {
        this.$message.error(`${this.errorMsg}`)
        return
      }
      this.$emit('result', this.selectionData, this.type)
      this.cancel()
    }
  }
}
</script>
<style scoped lang="scss">
.footerBox {
  margin-top: 10px;
  text-align: right;
}
</style>
