<template>
  <div>
    <el-dialog title="创建督办清单类型" :visible.sync="tableVisible">
      <tr-table
        ref="fieldSaveModelTable"
        :table="inspectListNoticeTableOpt"
        :columns="inspectListNoticeTableOpt.columns"
        :data="inspectListNoticeTableOpt.data"
        :top-buttons="inspectListNoticeTableOpt.topButtons"
        :total="inspectListNoticeTableOpt.table.total"
        :row-button-size="inspectListNoticeTableOpt.table.rowButtonSize"
        :page-size="inspectListNoticeTableOpt.table.pageSize"
        :page-num="inspectListNoticeTableOpt.table.pageNum"
        :row-buttons="inspectListNoticeTableOpt.rowButtons"
      >
      </tr-table>
    </el-dialog>
    <el-dialog title="创建督办清单类型" :visible.sync="addNoticeDialogOption.addDialogVisible">
      <base-tr-block-form
        ref="itemType"
        :span-size="3"
        :list-types="addNoticeDialogOption.listTypes"
        :form-items="addNoticeDialogOption.addFormItems"
        :data="addNoticeDialogOption.addForm"
      >
        <template #fileAttachList>
          <accessory-upload v-model="addNoticeDialogOption.addForm.fileAttachList" title="" @updateFileData="setFile"></accessory-upload>
        </template>
        <template #approveUserIdList>
          <tr-user-choice
            v-model="addNoticeDialogOption.addForm.approveUserIdList"
            :organization-select-root-node="true"
            :hide-code-column="true"
            class="approve-form__user-container"
            :multiple="true"
            btn-text="重新选择人员"
          ></tr-user-choice>
        </template>
        <template #approveFileAttachList>
          <accessory-upload
            v-model="addNoticeDialogOption.addForm.approveFileAttachList"
            title=""
            @updateFileData="setFile2"
          ></accessory-upload>
        </template>
      </base-tr-block-form>
      <div>
        <el-button>取消</el-button>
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
        addForm: {
          approveUserIdList: [],
          approveFileAttachList: []
        },
        addFormItems: [
          {
            label: '类型名称',
            prop: 'type',
            type: 'radio-group',
            span: 3,
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'noticeTypeList'
          },
          {
            label: '附件',
            prop: 'fileAttachList',
            slotName: 'fileAttachList',
            span: 3
          },
          {
            label: '审批模式',
            prop: 'approveType',
            type: 'radio-group',
            span: 3,
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'approveTypeList'
          },
          {
            label: '审批人',
            prop: 'approveUserIdList',
            slotName: 'approveUserIdList',
            span: 3
          },
          {
            label: '审批附件',
            prop: 'approveFileAttachList',
            slotName: 'approveFileAttachList',
            span: 3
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
            label: '类型',
            prop: 'typeName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '督办报告',
            prop: 'name',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '状态',
            prop: 'stateName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '上传人',
            prop: 'createByName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '上传时间',
            prop: 'createTime',
            align: 'center',
            minWidth: '140'
          }
        ],
        topButtons: [
          {
            name: '新增',
            title: '新增',
            type: 'primary', // 按钮类型
            func: () => {
              this.addNoticeDialogOption.addDialogVisible = true
            }
          },
          {
            name: '一键下载',
            title: '一键下载',
            type: 'primary', // 按钮类型
            func: () => {
              this.oneKeyDownload()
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
            name: '下载',
            title: '下载',
            disabled: row => {},
            func: (row, index, tableData) => {
              this.downloadFile(row)
            }
          },
          {
            name: '审批记录',
            title: '审批记录',
            disabled: row => {},
            func: (row, index, tableData) => {}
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
    deleteItem(row) {
      this.$confirm('请确认是否删除!', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('superviseManage', 'deleteInspectListNotice', { id: row.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('删除成功')
            this.getNoticeList()
          }
        })
      })
    },
    oneKeyDownload() {
      const param = {
        inspectListId: this.inspectListId
      }
      this.$commonGet('superviseManage', 'onKeyDownload', param).then(res => {
        if (res.code === 200) {
          debugger
          const downList = res.result
          const title = '督办报告'
          if (!downList) return
          // downList.forEach(item => this.downloadFile(item))
          this.$commonPost('common', 'downloadBatch', downList, {
            responseType: 'blob'
          }).then(res => {
            console.log(res)
            if (res && res.type === 'application/json') {
              return
            } else {
              const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH-mm-ss')
              const downTitle = `${this.title} ${timestamp}.zip`
              console.log('downTitle', downTitle)
              filters.downloadFn(res.data, `${title} ${timestamp}.zip`)
            }
          })
        }
      })
    },
    downloadFile(item) {
      this.$emit('downloadFile', item)
      // 是否为外部附件
      const isExt = item.isExt || false
      const apiModule = 'common'
      const param = { file: item.fileUri, ext: isExt }
      this.$commonGet(apiModule, 'downloadFile', param, { responseType: 'blob', timeout: 0, isToken: true }).then(res => {
        // 如果是json格式的数据，不下载
        if (res && res.type === 'application/json') {
          return
        } else {
          let fileName = item.fileName || item.name
          const { fileType } = item
          const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
          fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
          filters.downloadFn(res.data, fileName)
        }
      })
    },
    setFile(file) {
      this.addNoticeDialogOption.addForm.fileAttachList = file
    },
    setFile2(file) {
      this.addNoticeDialogOption.addForm.approveFileAttachList = file
    },
    saveInfo() {
      const params = {
        ...this.addNoticeDialogOption.addForm,
        inspectListId: this.inspectListId
      }
      this.$commonPost('superviseManage', 'saveInspectListNotice', params).then(res => {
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
      this.$commonGet('superviseManage', 'getInspectListNotice', _params).then(res => {
        if (res.code === 200) {
          this.inspectListNoticeTableOpt.data = res.result?.rows
          this.inspectListNoticeTableOpt.data = res.result?.rows
        }
        if (res.code === 200 && res.result) {
          this.inspectListNoticeTableOpt.data = res.result.rows
          this.inspectListNoticeTableOpt.table.total = res.result.total
        } else {
          this.inspectListNoticeTableOpt.data = []
          this.inspectListNoticeTableOpt.table.total = 0
        }
      })
    },
    show() {
      this.tableVisible = true
    },
    close() {
      this.tableVisible = false
    }
  }
}
</script>

<style scoped lang="scss"></style>
