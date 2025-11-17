<template>
  <div>
    <el-dialog title="批量审批" :visible.sync="tableVisible">
      <base-tr-block-form
        ref="itemType"
        :span-size="3"
        :list-types="addNoticeDialogOption.listTypes"
        :form-items="addNoticeDialogOption.addFormItems"
        :data="addNoticeDialogOption.addForm"
      >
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
        addForm: {},
        listTypes: {
          approveOptionList: [
            { label: '通过', value: 0 },
            { label: '驳回', value: 1 }
          ]
        },
        addFormItems: [
          {
            label: '审批决策',
            prop: 'approveOption',
            type: 'radio-group',
            span: 3,
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'approveOptionList',
            labelWidth: '70px'
          },
          {
            label: '审批意见',
            prop: 'approveContent',
            type: 'textarea',
            span: 3
          }
        ]
      }
    }
  },
  methods: {
    saveInfo() {
      this.$emit('submitInfo', this.addNoticeDialogOption.addForm)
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
