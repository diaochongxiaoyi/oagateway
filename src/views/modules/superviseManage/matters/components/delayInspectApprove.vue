<template>
  <div>
    <el-dialog title="提示审批" :visible.sync="tableVisible">
      <base-tr-block-form
        ref="itemType"
        :span-size="3"
        :list-types="addNoticeDialogOption.listTypes"
        :form-items="addNoticeDialogOption.addFormItems"
        :data="addNoticeDialogOption.addForm"
      >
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
          approveTypeList: [
            {
              label: '线上审批',
              value: 1
            },
            {
              label: '线下审批',
              value: 2
            }
          ]
        },
        addForm: {},
        addFormItems: [
          {
            label: '延期时间',
            prop: 'extensionTime',
            type: 'date',
            span: 3
          },
          {
            label: '延期说明',
            prop: 'explain',
            type: 'textarea',
            span: 3
          },
          {
            label: '审批模式',
            prop: 'approveType',
            type: 'radio-group',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'approveTypeList',
            span: 3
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
      }
    }
  },
  methods: {
    setFile2(file) {
      this.addNoticeDialogOption.addForm.approveFileAttachList = file
    },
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
