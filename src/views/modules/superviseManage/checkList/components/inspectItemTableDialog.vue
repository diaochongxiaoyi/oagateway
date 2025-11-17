<template>
  <div>
    <el-dialog title="事项分类" :visible.sync="tableVisible">
      <base-tr-block-form
        ref="itemType"
        :span-size="3"
        :list-types="addNoticeDialogOption.listTypes"
        :form-items="addNoticeDialogOption.addFormItems"
        :data="addNoticeDialogOption.addForm"
      >
        <template #dutyLeader>
          <tr-user-choice
            v-model="addNoticeDialogOption.addForm.dutyLeader"
            :organization-select-root-node="true"
            :hide-code-column="true"
            class="approve-form__user-container"
            :multiple="true"
            btn-text="重新选择人员"
          ></tr-user-choice>
        </template>
        <template #dutyUnit>
          <gateway-organ-choice v-model="addNoticeDialogOption.addForm.dutyUnit" multiple></gateway-organ-choice>
        </template>
        <template #checkUnit>
          <gateway-organ-choice v-model="addNoticeDialogOption.addForm.checkUnit" multiple></gateway-organ-choice>
        </template>
        <template #taskMeasuresList>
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
        </template>
      </base-tr-block-form>
      <div>
        <el-button @click="tableVisible = false">取消</el-button>
        <el-button @click="saveInfo">保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import baseTrBlockForm from '@/components/base/baseTrBlockForm/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import { getDictionaryListFromType } from '@/utils'
import gatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
import datePicker from 'element-ui'

export default {
  name: 'SupviseNoticeTableDialog',
  components: { baseTrBlockForm, AccessoryUpload, gatewayOrganChoice, datePicker },
  props: {
    fieldList: {
      type: String,
      default: ''
    },
    inspectListId: {
      type: String,
      default: ''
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
          feedbackTypeList: getDictionaryListFromType('feedback_type'),
          bigCategoryList: [],
          smallCategoryList: []
        },
        addForm: {
          bigCategoryId: ''
        },
        addFormItems: [],
        addFormOrgItems: [
          {
            label: '事项大类',
            prop: 'bigCategoryId',
            fieldCode: 'big_category',
            listTypeName: 'bigCategoryList',
            labelKey: 'name',
            valueKey: 'id',
            type: 'select',
            span: 3,
            event: {
              change: (row, item) => {
                this.smallCategoryChange(row)
              }
            }
          },
          {
            label: '事项小类',
            prop: 'smallCategoryId',
            fieldCode: 'small_category',
            type: 'select',
            labelKey: 'name',
            valueKey: 'id',
            listTypeName: 'smallCategoryList',
            span: 3
          },
          {
            label: '事项内容',
            fieldCode: 'content',
            prop: 'content',
            type: 'textarea',
            span: 3,
            bind: {
              rows: 3
            }
          },
          {
            label: '牵头领导',
            fieldCode: 'duty_leader',
            prop: 'dutyLeader',
            slotName: 'dutyLeader',
            span: 3
          },
          {
            label: '反馈机制',
            fieldCode: 'feedback_type',
            prop: 'feedbackType',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'feedbackTypeList',
            span: 3
          },
          {
            label: '目标任务和具体措施',
            fieldCode: 'task_measures',
            prop: 'task_measures',
            slotName: 'taskMeasuresList',
            span: 3
          },
          {
            label: '备注',
            fieldCode: 'remark',
            prop: 'remark',
            type: 'input',
            span: 3
          },
          {
            label: '事项来源',
            fieldCode: 'source',
            prop: 'source',
            type: 'input',
            span: 3
          },
          {
            label: '预计完成时间',
            fieldCode: 'deadline_time',
            prop: 'deadlineTime',
            type: 'date',
            span: 3,
            bind: {
              valueFormat: 'yyyy-MM-dd'
            }
          },
          {
            label: '牵头落实部室（单位）',
            fieldCode: 'duty_unit',
            prop: 'dutyUnit',
            slotName: 'dutyUnit',
            span: 3
          },
          {
            label: '牵头验证部门',
            fieldCode: 'check_unit',
            prop: 'checkUnit',
            slotName: 'checkUnit',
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
            label: '责任落实单位',
            prop: 'dutyOrgId',
            align: 'center',
            minWidth: '140',
            canEdit: true,
            configEdit: {
              component: gatewayOrganChoice
            }
          },
          {
            label: '目标任务与具体举措',
            prop: 'solution',
            align: 'center',
            minWidth: '140',
            canEdit: true
          },
          {
            label: '预计完成时间',
            prop: 'deadlineTime',
            align: 'center',
            minWidth: '140',
            canEdit: true,
            configEdit: {
              type: 'date',
              bind: {
                valueFormat: 'yyyy-MM-dd'
              }
            }
          }
        ],
        topButtons: [
          {
            name: '添加分类',
            title: '添加分类',
            type: 'primary', // 按钮类型
            func: () => {
              const obj = {
                dutyOrgId: '',
                solution: '',
                planTime: ''
              }
              this.inspectListNoticeTableOpt.data.push(obj)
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
            name: '删除',
            title: '删除',
            disabled: row => {},
            func: (row, index) => {
              this.deleteItem(row, index)
            }
          }
        ]
      }
    }
  },
  watch: {
    fieldList(val) {
      if (val) {
        this.filterFields(val)
      }
    }
  },
  methods: {
    bigCategoryChange() {
      const params = {
        inspectListId: this.inspectListId,
        parentId: 0
      }
      this.$commonGet('superviseManage', 'selectInspectListCategory', params).then(res => {
        if (res.code === 200) {
          this.addNoticeDialogOption.listTypes.bigCategoryList = res.result
        }
      })
    },
    smallCategoryChange(row) {
      const params = {
        inspectListId: this.inspectListId,
        parentId: row
      }
      this.$commonGet('superviseManage', 'selectInspectListCategory', params).then(res => {
        if (res.code === 200) {
          this.addNoticeDialogOption.listTypes.smallCategoryList = res.result
        }
      })
    },
    filterFields(val) {
      // 需要匹配的目标字段集合
      const targetFields = val?.split(',')

      // 源数据数组（这里假设你的数组存储在组件的 this.fields 中，可根据实际情况修改）
      const sourceArray = this.addNoticeDialogOption.addFormOrgItems

      // 筛选出 fieldCode 存在于目标字段集合中的项
      this.addNoticeDialogOption.addFormItems = sourceArray.filter(item => {
        return targetFields.includes(item.fieldCode)
      })
      if (val.includes('big_category')) {
        this.bigCategoryChange()
      }
    },
    deleteItem(row, index) {
      this.inspectListNoticeTableOpt.data = this.inspectListNoticeTableOpt.data.splice(index, 1)
    },
    // setDutyUnit(val) {
    //   debugger
    //   this.addNoticeDialogOption.addForm.dutyUnit = val.map(item => item.id)
    // },
    // setCheckUnit(val) {
    //   this.addNoticeDialogOption.addForm.checkUnit = val.map(item => item.id)
    // },
    saveInfo() {
      debugger
      const params = {
        ...this.addNoticeDialogOption.addForm,
        inspectListId: this.inspectListId,
        taskMeasuresList: this.inspectListNoticeTableOpt.data
      }

      if (params.dutyLeader) {
        params.dutyLeader = params.dutyLeader.join(',')
      }

      this.$commonPost('superviseManage', 'saveInspectItem', params).then(res => {
        if (res.code === 200) {
          this.$message.success('添加成功')
          this.close()
          this.$emit('submitSuccess')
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
