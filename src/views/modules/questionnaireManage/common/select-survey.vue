<template>
  <div style="text-align: left; height: 32px; overflow: hidden" :width="width">
    <el-input
      v-model="showContent"
      placeholder="请选择问卷"
      data-value="dhoni"
      :clearable="clearable"
      :disabled="disabled"
      :style="'width:' + width"
      :width="width"
      :size="size"
      readonly
      @clear="clearHandle"
      @click.native="!disabled && clickSelect()"
    >
      <i
        slot="suffix"
        style="font-size: 18px; line-height: 28px; float: right; margin-left: 0px"
        class="el-icon-s-operation"
        @click.stop="!disabled && clickSelect()"
      />
    </el-input>
    <el-dialog
      title="选择问卷"
      append-to-body
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :modal-append-to-body="true"
      :width="dialogWidth"
      @before-close="clickCancel"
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
        <tr-table
          ref="surveyTable"
          :table="tableOption.table"
          :data="tableOption.table.data"
          :columns="tableOption.columns"
          :page-size="tableOption.table.pageSize"
          :page-num="tableOption.table.pageNum"
          show-pagination
          :total="tableOption.table.total"
          :is-show-select="true"
          row-click-radio
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
          @radio-change="handleRadioChange"
        >
          <template #typeSlot="{ scope: scope }">
            <span>
              {{
                formOption.listTypes.surveyTypes.find(i => i.value == scope.row.type)
                  ? formOption.listTypes.surveyTypes.find(i => i.value == scope.row.type).label
                  : '-'
              }}
            </span>
          </template>
        </tr-table>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="clickCancel">取 消</el-button>
        <el-button size="mini" type="primary" @click="clickOk">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'select-survey',
  props: {
    // 双向绑定的值
    value: {
      type: [Number, Array, String],
      default: null
    },
    id: {
      type: Number,
      default: 1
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
      selectId: null,
      selectTitle: '',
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
          pageNum: 1,
          pageSize: 10,
          firstColumn: { type: 'radio', width: 80 }
        },
        columns: [
          {
            label: '问卷名称',
            minWidth: 200,
            align: 'center',
            prop: 'title'
          },
          {
            label: '问卷ID',
            minWidth: 200,
            align: 'center',
            prop: 'code'
          },
          {
            label: '问卷类型',
            minWidth: 150,
            align: 'center',
            prop: 'type',
            slotName: 'typeSlot'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '问卷名称',
            prop: 'title',
            type: 'input'
          },
          {
            label: '问卷ID',
            prop: 'code',
            type: 'input'
          },
          {
            label: '问卷类型',
            prop: 'type',
            type: 'select',
            listTypeName: 'surveyTypes'
          }
        ],
        listTypes: {
          surveyTypes: getDictionaryListFromType('survey_type')
        }
      }
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val) {
          this.showContent = val
          this.selectTitle = val
        } else {
          this.showContent = ''
          this.selectTitle = ''
        }
      },
      immediate: true
    },
    filterText(val) {
      this.$refs.orgTree.filter(val)
    },
    dialogVisible(val) {
      if (val) {
        if (this.id) {
          this.selectId = this.id
          this.selectTitle = this.value
        } else {
          this.selectId = null
          this.selectTitle = ''
        }
        this.$nextTick(() => {
          this.$refs.surveyTable.setCheckId(String(this.selectId))
        })
      }
    }
  },
  methods: {
    // 点击选择按钮时打开dialog
    loadData() {
      this.tableOption.table.data = []
      this.tableOption.table.total = 0
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        ...this.formOption.formData
      }
      this.$commonGet('survey', 'answered', params).then(res => {
        if (res.code == 200) {
          this.tableOption.table.data = res?.result?.rows ?? []
          this.tableOption.table.total = res?.result?.total ?? 0
        }
      })
    },
    clearHandle() {
      this.showContent = ''
    },
    clickSelect() {
      this.dialogVisible = true
      this.loadData()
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
    clear() {
      this.tableOption.table.data = []
      this.tableOption.table.total = 0
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.tableOption.table.pageSize = 10
    },
    clickCancel() {
      this.clear()
      this.dialogVisible = false
    },
    clickOk() {
      if (this.selectId) {
        this.$emit('submitSurveyId', this.selectId, this.selectTitle)
        this.dialogVisible = false
      } else {
        this.$message.warning('未选择问卷')
      }
    },
    handleRadioChange(row, radioCheckId) {
      this.selectId = Number(row.id)
      this.selectTitle = row.title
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
.el-dialog__wrapper {
  // z-index: 2030;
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
