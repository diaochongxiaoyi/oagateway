<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-02 15:08:08
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-10-17 10:32:36
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/view/index.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <tr-page-wrapper class="view-wrapper" title="详情">
    <div class="view-row" style="display: flex">
      <div class="view-col base-col">
        <card-title title="基本信息" />
        <div v-if="showUpperButtons" class="upper-buttons">
          <el-button type="primary" plain @click="showUpperDialog">批示</el-button>
          <el-button :type="baseInfo.isAttention ? 'primary' : ''" :plain="!baseInfo.isAttention" @click="handleFocus">重点关注</el-button>
        </div>
        <tr-block-view :data="baseInfo" :span-size="showUpper ? 1 : 4" :items="formItems">
          <template #zrr>
            <gateway-user-choice
              v-if="showChargePerson && baseInfo.isPermission"
              v-model="chargeUserId"
              multiple
              placeholder="请选择责任人"
              @selectData="handleChargePerson"
            />
            <p v-else>{{ baseInfo.responsibleUserName }}</p>
          </template>
          <template #commonFileList>
            <accessory-preview title="" :file-list.sync="baseInfo.commonFileList"></accessory-preview>
          </template>
        </tr-block-view>
      </div>
      <div v-if="showUpper" class="view-col upper-col">
        <card-title title="上级批示" />
        <upper-approve ref="upperApprove" :item-id="itemId" />
      </div>
    </div>
    <div class="view-row">
      <div class="view-col">
        <card-title title="事项进度" />
        <progress-table
          v-if="baseInfo.hasNodes == '0'"
          :is-edit="showChargePerson"
          :info="baseInfo.mainNode.progressList"
          :item-id="itemId"
          @refresh="loadData"
        />
        <div v-else style="width: 100%">
          <template v-for="(node, index) in baseInfo.childNode.nodeList">
            <card-title :key="index + '101'" :title="`${node.nodeName} —— ${node.dateStr}`" />
            <progress-table
              :ref="`childNode${index}`"
              :key="index + '202'"
              style="margin-bottom: 16px"
              :is-edit="showChargePerson"
              :item-id="itemId"
              :item-node-id="node.itemNodeId"
              :info="node.progressList"
              @refresh="loadData"
            />
          </template>
        </div>
      </div>
    </div>
    <div v-if="showNodeApproveTable" class="view-row">
      <div class="view-col">
        <card-title title="节点审批记录" />
        <approve-table :data-list="baseInfo.nodeUpdateApprovalFileList" />
      </div>
    </div>
    <div v-if="showFinish" class="view-row">
      <div class="view-col">
        <card-title title="结项情况" />
        <finish-status :info="baseInfo" />
      </div>
    </div>
    <div v-if="showEndApproveTable" class="view-row">
      <div class="view-col">
        <card-title title="结项审批记录" />
        <approve-table :data-list="baseInfo.endProjectApprovalList" />
      </div>
    </div>
    <div v-if="showApprove" class="view-row">
      <div class="view-col">
        <card-title title="上级审批" />
        <approve-form @submit="handleApprove" />
      </div>
    </div>
    <div class="footer-buttons">
      <!-- <el-button @click="_back">返回</el-button> -->
      <el-button v-if="showChargePerson" :disabled="baseInfo.approvalType != '-1'" type="primary" plain @click="showFinishDialog">
        结项
      </el-button>
      <el-button v-if="showChargePerson" :disabled="baseInfo.approvalType != '-1'" type="primary" @click="handleSubmit">
        提交进度情况
      </el-button>
    </div>

    <upper-dialog ref="upperDialog" @submit="handleUpper" />
    <finish-dialog ref="finishDialog" @submit="handleFinish" />
  </tr-page-wrapper>
</template>
<config>
{
"title": "督查督办详情"
}
</config>
<script>
import CardTitle from './CardTitle.vue'
import UpperApprove from './UpperApprove.vue'
import ProgressTable from './ProgressTable.vue'
import FinishStatus from './FinishStatus.vue'
import ApproveTable from './ApproveTable.vue'
import ApproveForm from './ApproveForm.vue'
import FinishDialog from './FinishDialog.vue'
import UpperDialog from './UpperDialog.vue'
import AccessoryPreview from '@/components/AccessoryPreview.vue'
export default {
  name: 'index',
  components: {
    AccessoryPreview,
    CardTitle,
    UpperApprove,
    ProgressTable,
    FinishStatus,
    ApproveTable,
    ApproveForm,
    FinishDialog,
    UpperDialog
  },
  data() {
    return {
      itemId: '',
      showChargePerson: false, // 展示责任人选择框
      showUpper: false, // 展示批示
      showUpperButtons: false, // 展示批示操作按钮
      showFinish: false, // 展示结项
      showApprove: false, // 展示审批
      showNodeApproveTable: false, // 展示节点审批记录
      showEndApproveTable: false, // 展示结项审批记录
      chargeUserId: '', // 责任人id
      baseInfo: {
        hasNodes: '0',
        mainNode: { progressList: [] },
        nodeUpdateApprovalFileList: [],
        endProjectApprovalList: []
      },
      orgIdList: [],
      formItems: [
        { label: '事项名称', prop: 'itemName', span: '2' },
        { label: '牵头部门', prop: 'responsibleOrgName', span: '2' },
        { label: '协作部门', prop: 'collaboratingOrgName', span: '2' },
        { label: '责任人', prop: 'zrr', span: '2', slotName: 'zrr' },
        { label: '事项类型', prop: 'itemTypeName', span: '2' },
        { label: '事项创建人', prop: 'createByName', span: '2' },
        { label: '预计开始时间', prop: 'startDateStr', span: '2' },
        { label: '实际开始时间', prop: 'actualStartDate', span: '2' },
        { label: '完成时间', prop: 'endDateStr', span: '2' },
        { label: '事项状态', prop: 'statusName', span: '2' },
        { label: '工作措施', prop: 'workMeasure', show: () => this.baseInfo.itemType == '1', span: '2' },
        { label: '会议名称', prop: 'meetingName', show: () => this.baseInfo.itemType == '2', span: '2' },
        { label: '决策要求', prop: 'requirement', show: () => this.baseInfo.itemType == '2', span: '2' },
        { label: '附件', slotName: 'commonFileList', span: '2' }
      ]
    }
  },
  created() {},
  mounted() {
    const { id, showUpper = false, showUpperButton = false, showChargePerson = false } = this.$route.query
    this.itemId = id
    this.showUpper = JSON.parse(showUpper)
    this.showUpperButtons = JSON.parse(showUpperButton)
    this.showChargePerson = JSON.parse(showChargePerson) // 是否可编辑
    this.loadData()
  },
  methods: {
    // 责任部门组织id
    handleChargePerson(e) {
      debugger
      const { id } = this.$route.query
      const _list = e.map(function (item, index, arr) {
        return { userId: item.id, userName: item.name }
      })
      const params = {
        itemId: id,
        userList: _list
      }
      this.$commonPost('partySupervise', 'determinePerson', { ...params }).then(res => {
        if (res.success) {
          this.$message.success(res.message || '选择成功')
          this.handleBack()
        }
      })
    },
    showUpperDialog() {
      const dialog = this.$refs.upperDialog
      dialog.openDialog()
    },
    handleUpper(data) {
      const params = { ...data, itemId: this.itemId }
      this.$commonPost('partySupervise', 'saveInstructions', params).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.$refs.upperApprove.loadData()
        }
      })
    },
    showFinishDialog() {
      const dialog = this.$refs.finishDialog
      dialog.openDialog()
    },
    handleFinish(data) {
      const params = { ...data, itemId: this.itemId }
      this.$commonPost('partySupervise', 'finish', params).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.handleBack()
        }
      })
    },
    handleSubmit() {
      this.$commonPost('partySupervise', 'submit', { id: this.itemId }).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.handleBack()
        }
      })
    },
    handleApprove(data) {
      const params = { ...data }
      this.$commonPost('partySupervise', 'approve', {
        ...params,
        itemId: this.itemId,
        approvalType: this.baseInfo.approvalType
      }).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.handleBack()
        }
      })
    },
    handleFocus() {
      this.$commonPost('partySupervise', 'Focus', { itemId: this.itemId }).then(res => {
        if (res.success) {
          this.$message.success(res.message || '操作成功')
          this.loadData()
        }
      })
    },
    handleBack() {
      this._back()
    },
    loadData() {
      const { id, showChargePerson = false, showApprove = false, toDo = false } = this.$route.query
      const method = JSON.parse(toDo) ? 'getApprovalInfoById' : JSON.parse(showChargePerson) ? 'getMaintainInfoById' : 'getInfoById'
      this.$commonGet('partySupervise', method, { id }).then(res => {
        if (res.success) {
          this.baseInfo = { ...this.baseInfo, ...res.result }
          if (!this.baseInfo.mainNode) {
            this.baseInfo.mainNode = {
              progressList: []
            }
          }
          this.chargeUserId =
            res.result?.responsibleUserList?.length > 0 ? res.result?.responsibleUserList.map(item => item.userId).join(',') : ''
          this.orgIdList = [...(res?.result?.responsibleOrgIds || []), ...(res?.result?.collaboratingOrgIds || [])]
          this.showApprove = JSON.parse(showApprove) && (res.result.approvalType == '0' || res.result.approvalType == '1')
          this.showNodeApproveTable = res.result?.nodeUpdateApprovalFileList?.length > 0
          this.showFinish = JSON.parse(showApprove) || res.result.status > 1
          this.showEndApproveTable = res.result?.endProjectApprovalList?.length > 0
        }
      })
    }
  }
}
</script>

<style lang="scss">
.view-wrapper {
  .content {
    width: 100%;
  }
}
</style>

<style lang="scss" scoped>
.view-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  background-color: #f2f2f2;
}
.view-row {
  width: 100%;
  margin-top: 8px;
  margin-bottom: 16px;

  .view-col {
    border-radius: 10px;
    background-color: #fff;
    padding: 12px;
  }
  .base-col {
    flex: 1;
    position: relative;
    .upper-buttons {
      position: absolute;
      top: 16px;
      right: 16px;
    }
    .desc {
      margin: 8px 0;
      color: #333;
    }
  }
  .upper-col {
    margin-left: 16px;
    width: 500px;
  }
}
.footer-buttons {
  text-align: center;
}
</style>
