<template>
  <card-title-new :title="title">
    <div>
      <div class="top">
        <div class="itemContent">
          <base-tr-block-form ref="itemType" :span-size="3" :form-items="formItems" :data="formData" />
        </div>
      </div>
      <tr-card-title title="审批内容" :collapse="true">
        <base-tr-block-form ref="itemType" :span-size="3" :form-items="inspectInfo" :data="inspectInfoData" />
      </tr-card-title>
      <tr-card-title title="前期反馈记录" :collapse="true"> <time-line :data="timeLineData"></time-line> </tr-card-title>
      <tr-card-title title="审批" :collapse="true">
        <base-approval ref="baseApprovalRef" :meeting-id="$route.query.id" @approvedata="getApproveData"></base-approval>
      </tr-card-title>
      <div class="buttonGroup">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitInfo">提交</el-button>
      </div>
    </div>
  </card-title-new>
</template>

<script>
import baseTrBlockForm from '@/components/base/baseTrBlockForm/index.vue'
import CardTitleNew from '@/components/CardTitleNewStyle.vue'
import BaseApproval from '../components/base-approval.vue'
import timeLine from '@/views/modules/superviseManage/matters/components/timeLineComponent.vue'

export default {
  name: 'specific-measures',
  components: { timeLine, BaseApproval, baseTrBlockForm, CardTitleNew },
  data() {
    return {
      timeLineData: [],
      type: this.$route.query.category,
      approvedata: {},
      formItems: [
        {
          label: '清单名称',
          prop: 'name',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        },
        {
          label: '清单类型',
          prop: 'inspectListTypeName',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '年度',
          prop: 'belongYear',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '督办所属单位',
          prop: 'ownerOrgName',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '督办事项',
          prop: 'content',
          span: 3,
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '牵头领导',
          prop: 'dutyLeaders',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '责任落实部室',
          prop: 'dutyUnits',
          type: 'input',
          bind: {
            readonly: true
          }
        }
      ],
      formData: {},
      inspectInfo: [],
      inspectTask: [
        {
          label: '目标任务和具体举措',
          prop: 'solution',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        },
        {
          label: '预计完成时间',
          prop: 'deadlineTime',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        },
        {
          label: '责任单位填写人',
          prop: 'dutyLeaders',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        }
      ],
      inspectNotice: [
        {
          label: '附件',
          prop: 'fileAttachList',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        }
      ],
      inspectFinish: [
        {
          label: '结项说明',
          prop: 'fileAttachList',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        },
        {
          label: '附件',
          prop: 'fileAttachList',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        }
      ],
      inspectFeedback: [
        {
          label: '季度',
          prop: 'fileAttachList',
          type: 'input',
          span: 2,
          bind: {
            readonly: true
          }
        },
        {
          label: '季度',
          prop: 'fileAttachList',
          type: 'input',
          span: 1,
          bind: {
            readonly: true
          }
        },
        {
          label: '落实情况说明',
          prop: 'fileAttachList',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        },
        {
          label: '附件',
          prop: 'fileAttachList',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        }
      ],
      inspectInfoData: {}
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      debugger
      this.getItemInfo()
      if (this.type === 'inspect_item_task') {
        this.title = '督办事项目标任务与举措内容审批'
        this.inspectInfo = this.inspectTask
        this.getInspectInfo()
      } else if (this.type === 'inspect_list_notice') {
        this.title = '督办清单通知审批'
        this.inspectInfo = this.inspectNotice
        this.getInspectNotice()
      } else if (this.type === 'inspect_item_finish') {
        this.title = '结项审批'
        this.inspectInfo = this.inspectFinish
        this.getInspectItemFinish()
        this.getFeedbackTimeline()
      } else if (this.type === 'inspect_item_feedback') {
        this.title = '督办事项反馈'
        this.inspectInfo = this.inspectFeedback
        this.getInspectItemFeedback()
        this.getFeedbackTimeline()
      }
    },
    getApproveData(obj) {
      this.approvedata = obj
    },
    getItemInfo() {
      const _params = {
        id: this.$route.query.inspectListId
      }
      this.$commonGet('superviseManage', 'getInspectTypeItem', _params).then(res => {
        this.formData = res.result
      })
    },
    // 分解举措
    getInspectInfo() {
      const _params = {
        id: this.$route.query.inspectItemId
      }
      this.$commonGet('superviseManage', 'getInspectItemForId', _params).then(res => {
        this.inspectInfoData = res.result
        this.$set(this.formData, 'content', res.result.content)
        this.$set(this.formData, 'dutyLeaders', res.result.dutyLeaders)
        this.$set(this.formData, 'dutyUnits', res.result.dutyUnits)
        this.$set(this.inspectInfoData, 'solution', res.result.taskVo?.solution)
      })
    },
    // 督办报告
    getInspectNotice() {
      const _params = {
        id: this.$route.query.id
      }
      this.$commonGet('superviseManage', 'getNoticeAttachForId', _params).then(res => {
        debugger
      })
    },
    getInspectItemFinish() {
      const _params = {
        id: this.$route.query.id
      }
      this.$commonGet('superviseManage', 'getInspectItemFinish', _params).then(res => {
        debugger
      })
    },
    getInspectItemFeedback() {
      const _params = {
        itemId: this.$route.query.inspectItemId
      }
      this.$commonGet('superviseManage', 'getInspectItemFeedback', _params).then(res => {
        debugger
      })
    },
    // 时间历程
    getFeedbackTimeline() {
      const params = {
        inspectItemId: this.$route.query.inspectItemId
      }
      this.$commonPost('superviseManage', 'getFeedbackTimeLine', params).then(res => {
        if (res.code === 200) {
          this.timeLineData = res.result?.rows || []
        }
      })
    },
    submitInfo() {
      const params = {
        approveContent: this.approvedata.approveContent,
        approveOption: this.approvedata.approveOption,
        idList: [this.$route.query.id]
      }
      this.$commonPost('superviseManage', 'auditInspectApprove', params).then(res => {
        if (res.code === 200) {
          this.$message.success('提交成功')
          this.$router.go(-1)
        }
      })
    },
    cancel() {
      this.$router.go(-1)
    }
  }
}
</script>

<style scoped lang="scss">
.buttonGroup {
  text-align: center;
  margin-top: 20px;
  margin-bottom: 20px;
}
</style>
