<template>
  <div>
    <el-input v-model="showContent" placeholder="请点击右侧按钮选择流程" readonly>
      <el-button slot="append" icon="el-icon-search" @click="showDialog"></el-button>
    </el-input>
    <el-dialog width="800px" :visible.sync="dailogVisible" title="选择流程" append-to-body @close="$emit('close-dialog')">
      <tr-search-form
        :list-types="{}"
        :form-items="searchFormOps.formItems"
        :data="query"
        @reset="_reset"
        @search="_doSearch"
      ></tr-search-form>
      <tr-table
        class="right-table"
        :table="tableOption.table"
        :top-buttons="tableOption.topButtons"
        :columns="tableOption.columns"
        :row-buttons="tableOption.rowButtons"
        :total="total"
        :page-size="query.pageSize"
        :page-num="query.pageNum"
        :data="list"
        show-pagination
        :row-click-radio="true"
        @current-change="_pageChange"
        @size-change="_sizeChange"
        @radio-change="handleRadioChange"
      >
      </tr-table>
      <div slot="footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="onConfirm">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import listMixins from '@/mixins/list'
// TODO: 需要对这个组件进行改造，来去支持v-model
export default {
  name: 'ChooseSelfProcessDialog',
  mixins: [listMixins],
  props: {
    value: {
      type: Object,
      default: () => {}
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 回显内容
      showContent: '',
      // 当前暂时版本的流程ID
      searchFormOps: {
        formItems: [
          {
            label: '流程名称',
            prop: 'processName',
            span: 2
          }
        ]
      },
      tableOption: {
        table: {
          rowButtonsConfig: {},
          firstColumn: {
            width: 60,
            type: 'radio'
          }
        },
        rowButtons: [],
        topButtons: [],
        columns: [
          {
            label: '流程ID',
            prop: 'processId',
            align: 'center',
            minWidth: 200
          },
          {
            label: '流程名称',
            prop: 'processName',
            align: 'center'
          },
          {
            label: '流程类型',
            prop: 'processTypeStr'
          }
        ]
      },
      listParams: {
        pageNum: 1,
        pageSize: 10,
        status: '',
        processName: '',
        processId: '',
        processVersion: '',
        createName: '',
        createTime: '',
        createTimeStart: '',
        createTimeEnd: '',
        processType: ''
      },
      listTypes: {
        // 状态
        statusList: []
      },
      dailogVisible: false,
      choosedRow: null
    }
  },
  watch: {
    value: {
      deep: true,
      handler(nVal) {
        if (nVal) {
          this.initShowContent()
        }
      }
    }
  },
  methods: {
    showDialog() {
      if (!this.disabled) {
        this.dailogVisible = true
        this.loadData()
      }
    },
    cancel() {
      this.dailogVisible = false
    },
    filterNode(value, data) {
      if (!value) return true
      return data.value.indexOf(value) !== -1
    },
    _load(params) {
      return this.$commonGet('workflow', 'pageAvailableBySysCode', params)
    },
    _initQuery() {
      Object.keys(this.listParams).forEach(ky => {
        this.listParams[ky] = ''
      })
      this.listParams.pageNum = 1
      this.listParams.pageSize = 10
      return this.listParams
    },
    // 拉取左侧树
    handleRadioChange(val) {
      this.choosedRow = val
    },
    onConfirm() {
      this.value.targetProcessId = this.choosedRow.processId
      this.value.targetProcessVersion = this.choosedRow.processVersion
      this.value.targetProcessMainId = this.choosedRow.id
      this.$emit('input', this.value)
      this.$emit('change', this.value)
      this.dailogVisible = false
    },
    // 更新input回显内容
    updateShowContent() {
      if (this.choosedRow) {
        const { processName, processVersion } = this.choosedRow
        this.showContent = `${processName} -- V${processVersion}`
      } else {
        this.showContent = ''
      }
    },
    // 初始化选择内容
    initShowContent() {
      this.showContent = ''
      if (this.value && this.value.targetProcessId) {
        this.$commonGet('workflow', 'getByProcessIdAndVersion', {
          pageSize: 9999,
          pageNum: 1,
          processId: this.value.targetProcessId,
          processVersion: this.value.targetProcessVersion
        })
          .then(resp => {
            if (resp && resp.result) {
              this.choosedRow = resp.result
            } else {
              this.choosedRow = null
            }
            this.updateShowContent()
          })
          .catch(console.log)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.tr-comm-list-tree-table {
  .content {
    width: 100%;
    display: flex;

    .left-tree--container {
      width: 300px;
      padding-top: 8px;
      .tree {
        max-height: 60vh;
        overflow-y: scroll;
      }
    }

    .right-table {
      flex: 1;
      overflow-x: hidden;
    }
  }
}
</style>
