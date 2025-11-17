<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-02 14:57:52
<<<<<<< HEAD
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2025-06-10 17:28:31
=======
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-10-17 10:18:24
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/add.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ pageTitle }}</span>
    </div>
    <tr-block-form
      ref="baseInfo"
      label-width="210px"
      :data="formData"
      :form-items="formItems"
      :rules="formRules"
      :list-types="listTypes"
      :span-size="1"
    >
      <template #responsibleOrgIds>
        <gateway-organ-choice v-model="formData.responsibleOrgIds" @selectData="handleResponsibleOrgIds"></gateway-organ-choice>
      </template>
      <template #collaboratingOrgIds>
        <gateway-organ-choice v-model="formData.collaboratingOrgIds" @selectData="handleCollaboratingOrgIds"></gateway-organ-choice>
      </template>
      <template #commonFileList>
        <accessory-upload title="" :file-list.sync="formData.commonFileList" @updateFileData="updateFileData" />
      </template>
      <template #nodeTable>
        <node-table ref="nodeList" :item-id="formData.id" />
      </template>
    </tr-block-form>
    <div style="text-align: center">
      <el-button type="primary" @click="handleSubmit">提交</el-button>
      <el-button @click="_back">取消</el-button>
    </div>
  </div>
</template>
<config>
{
"title": "新增事项"
}
</config>
<script>
import NodeTable from './components/NodeTable.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'add-supervise',
  components: { NodeTable, AccessoryUpload },
  data() {
    return {
      pageTitle: '新增事项',
      formData: {
        id: '',
        commonFileList: []
      },
      listTypes: {
        workType: [
          { label: '年度计划事项', value: '0' },
          { label: '动态事项', value: '1' }
        ],
        nodeType: [
          { label: '是', value: '1' },
          { label: '否', value: '0' }
        ]
      },
      formRules: {
        itemName: [{ required: true, message: '请输入事项名称', trigger: 'blur' }],
        responsibleOrgIds: [{ required: true, message: '选择责任部门', trigger: 'change' }],
        itemType: [{ required: true, message: '请选择事项类型', trigger: 'change' }],
        startDate: [{ required: true, message: '请选择预计开始时间', trigger: 'blur' }],
        endDate: [{ required: true, message: '请选择完成时间', trigger: 'blur' }],
        hasNodes: [{ required: true, message: '请选择是否设置节点', trigger: 'change' }]
      },
      // 工会组织信息
      formItems: [
        {
          label: '事项名称',
          prop: 'itemName',
          bind: {
            maxLength: 80
          }
        },
        {
          label: '责任部门',
          prop: 'responsibleOrgIds',
          slotName: 'responsibleOrgIds'
        },
        {
          label: '协作部门',
          prop: 'collaboratingOrgIds',
          slotName: 'collaboratingOrgIds'
        },
        {
          label: '事项类型',
          prop: 'itemType',
          type: 'select',
          listTypeName: 'workType',
          labelKey: 'label',
          valueKey: 'value'
        },
        {
          label: '预计开始时间',
          prop: 'startDate',
          type: 'date',
          bind: {
            placeholder: '--年--月--日',
            format: 'yyyy年MM月dd日',
            valueFormat: 'yyyy-MM-dd'
          }
        },
        {
          label: '完成时间',
          prop: 'endDate',
          type: 'date',
          bind: {
            placeholder: '--年--月--日',
            format: 'yyyy年MM月dd日',
            valueFormat: 'yyyy-MM-dd'
          }
        },
        {
          label: '工作措施',
          prop: 'workMeasure',
          type: 'textarea',
          bind: {
            rows: 4,
            maxLength: 255
          },
          show: () => this.formData.itemType == '1'
        },
        {
          label: '会议名称',
          prop: 'meetingName',
          show: () => this.formData.itemType == '2'
        },
        {
          label: '决策要求',
          prop: 'requirement',
          type: 'textarea',
          bind: {
            rows: 4
          },
          show: () => this.formData.itemType == '2'
        },
        {
          label: '附件',
          slotName: 'commonFileList'
        },
        {
          label: '是否设置节点',
          prop: 'hasNodes',
          type: 'select',
          listTypeName: 'nodeType',
          labelKey: 'label',
          valueKey: 'value'
        },
        {
          label: '',
          slotName: 'nodeTable',
          show: () => this.formData.hasNodes == '1'
        }
      ]
    }
  },
  created() {},
  mounted() {
    const { id } = this.$route.query
    if (id) {
      this.pageTitle = '编辑事项'
      this.formData.id = id
      this.loadData()
    }
  },
  methods: {
    updateFileData(e) {
      this.formData.commonFileList = e
    },
    loadData() {
      const { id, inventoryId } = this.$route.query
      this.$commonGet('partySupervise', 'getItemsById', { id }).then(res => {
        if (res.success) {
          console.log(res)
          this.formData = {
            ...res.result,
            responsibleOrgIds: res.result.responsibleOrgIds,
            collaboratingOrgIds: res.result.collaboratingOrgIds
          }
          setTimeout(() => {
            this.$refs.nodeList.loadData(res.result.nodeList)
          }, 100)
        }
      })
    },
    // 责任部门组织id
    handleResponsibleOrgIds(e) {
      const { id } = e
      this.formData.responsibleOrgIds = id
    },
    // 协作部门组织id
    handleCollaboratingOrgIds(e) {
      const { id } = e
      this.formData.collaboratingOrgIds = id
    },
    async handleSubmit() {
      await this.$multiFormValidatePlus([this.$refs['baseInfo']])
      const { id, inventoryId } = this.$route.query
      const method = id ? 'updateItems' : 'addItems'
      const nodeList = this.$refs.nodeList?.list || []
      const params = { ...this.formData, nodeList, inventoryId }
      this.$commonPost('partySupervise', method, { ...params }).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.formData = {
            id: '',
            commonFileList: []
          }
          this._saveBack()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped></style>
