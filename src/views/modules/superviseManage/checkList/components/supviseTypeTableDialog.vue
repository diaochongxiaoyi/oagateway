<template>
  <div>
    <el-dialog title="事项分类" :visible.sync="tableVisible" @closed="closeUpdateSuccess">
      <tr-table
        ref="fieldSaveModelTable"
        :table="inspectListNoticeTableOpt"
        :columns="inspectListNoticeTableOpt.columns"
        :data="inspectListNoticeTableOpt.data"
        :top-buttons="inspectListNoticeTableOpt.topButtons"
        :total="inspectListNoticeTableOpt.table.total"
        :row-button-size="inspectListNoticeTableOpt.table.rowButtonSize"
        :row-buttons="inspectListNoticeTableOpt.rowButtons"
      >
      </tr-table>
    </el-dialog>
    <el-dialog title="添加分类" :visible.sync="addNoticeDialogOption.addDialogVisible">
      <base-tr-block-form
        ref="itemType"
        :span-size="3"
        :list-types="addNoticeDialogOption.listTypes"
        :form-items="addNoticeDialogOption.addFormItems"
        :data="addNoticeDialogOption.addForm"
      >
      </base-tr-block-form>
      <div>
        <el-button @click="addNoticeDialogOption.addDialogVisible = false">取消</el-button>
        <el-button @click="saveInfo">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import baseTrBlockForm from '@/components/base/baseTrBlockForm/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import { getDictionaryListFromType } from '@/utils'
import * as dayjs from 'dayjs'
import filters from '@/utils/filters'

export default {
  name: 'SupviseNoticeTableDialog',
  components: { baseTrBlockForm, AccessoryUpload },
  props: {
    inspectListId: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      isEdit: false,
      parentInfo: null,
      tableVisible: false,
      addNoticeDialogOption: {
        showUserDialog: false,
        //用于判断公司组织选取组件是否可用
        userChoiceDisabled: false,
        addDialogtitle: '新建',
        addDialogVisible: false,
        addDialogWidth: '700px',
        //每行的组件数
        spanSize: 1,
        listTypes: {
          noticeTypeList: getDictionaryListFromType('inspect_list_notice_type'),
          approveTypeList: getDictionaryListFromType('inspect_approve_type')
        },
        addForm: {},
        addFormItems: [
          {
            label: '类型名称',
            prop: 'name',
            type: 'textarea',
            span: 3,
            bind: {
              rows: 3
            }
          }
        ]
      },
      inspectListNoticeTableOpt: {
        data: [],
        firstColumn: {
          keyField: 'id',
          type: 'index', // type 类型 index radio selection
          width: '80', // width 对应列的宽度 string
          label: '序号', // label 显示的标题 string
          fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
          align: 'center' // align 对齐方式 string  left/center/right
        },
        columns: [
          {
            label: '分类名称',
            prop: 'name',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '状态',
            prop: 'stateName',
            align: 'center',
            minWidth: '140'
          }
        ],
        topButtons: [
          {
            name: '添加分类',
            title: '添加分类',
            type: 'primary', // 按钮类型
            func: () => {
              this.addNoticeDialogOption.addForm = {}
              this.addNoticeDialogOption.addDialogVisible = true
              this.parentInfo = null
              this.isEdit = false
            }
          }
        ],
        table: {
          total: 0,
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 9
        },
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',
            disabled: row => {},
            func: (row, index, tableData) => {
              this.addNoticeDialogOption.addDialogVisible = true
              this.isEdit = true
              this.addNoticeDialogOption.addForm = row
            }
          },
          {
            name: '添加下级',
            title: '添加下级',
            disabled: row => {},
            func: (row, index, tableData) => {
              this.addNoticeDialogOption.addForm = {}
              this.addNoticeDialogOption.addDialogVisible = true
              this.parentInfo = row
              this.isEdit = false
            }
          },
          {
            name: '启用',
            title: '启用',
            show: row => {
              return row.state === 'disable'
            },
            func: (row, index, tableData) => {
              this.enAbleItem(row)
            }
          },
          {
            name: '停用',
            title: '停用',
            show: row => {
              return row.state === 'enable'
            },
            func: (row, index, tableData) => {
              this.disAbleItem(row)
            }
          },
          {
            name: '删除',
            title: '删除',
            disabled: row => {},
            func: (row, index, tableData) => {
              this.deleteItem(row)
            }
          }
        ]
      }
    }
  },
  watch: {
    tableVisible(val) {
      if (val) {
        this.getNoticeList()
      }
    }
  },
  methods: {
    enAbleItem(row) {
      this.$commonGet('superviseManage', 'enableInspectListCategory', { id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('启用成功')
          this.getNoticeList()
        }
      })
    },
    disAbleItem(row) {
      this.$commonGet('superviseManage', 'disableInspectListCategory', { id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('禁用成功')
          this.getNoticeList()
        }
      })
    },
    deleteItem(row) {
      this.$confirm('请确认是否删除!', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('superviseManage', 'deleteInspectListCategory', { id: row.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('删除成功')
            this.getNoticeList()
          }
        })
      })
    },
    saveInfo() {
      const params = {
        ...this.addNoticeDialogOption.addForm,
        inspectListId: this.inspectListId
      }
      if (this.parentInfo) {
        params.parentId = this.parentInfo.id
      }
      let _api = 'saveInspectListCategory'
      if (params.parentId) {
        _api = 'saveChildInspectListCategory'
      }
      if (this.isEdit) {
        _api = 'updateInspectListCategory'
      }

      this.$commonPost('superviseManage', _api, params).then(res => {
        if (res.code === 200) {
          this.$message.success('添加成功')
          this.addNoticeDialogOption.addDialogVisible = false
          this.getNoticeList()
        }
      })
    },
    getNoticeList() {
      const _params = {
        inspectListId: this.inspectListId
      }
      this.$commonGet('superviseManage', 'getInspectListCategoryTreeList', _params).then(res => {
        if (res.code === 200 && res.result) {
          this.inspectListNoticeTableOpt.data = res.result
        } else {
          this.inspectListNoticeTableOpt.data = []
        }
      })
    },
    show() {
      this.tableVisible = true
    },
    close() {
      this.tableVisible = false
    },
    closeUpdateSuccess() {
      this.$emit('updateSuccess')
    }
  }
}
</script>

<style scoped lang="scss"></style>
