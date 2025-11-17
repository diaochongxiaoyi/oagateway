<template>
  <card-title-new title="督办事项反馈" :show-btn="true">
    <template #buttons>
      <el-button type="primary" @click="showDelayInspectApprove">申请延办</el-button>
      <el-button type="primary" @click="showFreeInspectApprove">申请免办</el-button>
    </template>
    <div class="container">
      <div class="top">
        <div class="itemContent">
          <base-tr-block-form ref="itemType" :span-size="4" :form-items="inspectInfoItem" :data="inspectInfoData" />
        </div>
        <div class="itemFrom">
          <div class="formItems">来源：{{ formData.name }}</div>
          <div class="formItems">年度：{{ formData.belongYear }}</div>
          <div class="formItems">督办所属单位： {{ formData.startUnitName }}</div>
        </div>
      </div>
      <tr-card-title v-if="type === 'feedback'" title="落实情况反馈" :collapse="true">
        <base-tr-block-form ref="itemType" :span-size="3" :form-items="feedbackItems" :data="feedbackData" :list-types="listTypes" />
      </tr-card-title>
      <tr-card-title v-if="type === 'closure'" title="结项说明" :collapse="true">
        <base-tr-block-form ref="itemType" :span-size="3" :form-items="closureItems" :data="closureData" />
      </tr-card-title>
      <tr-card-title title="前期反馈记录" :collapse="true"> <time-line :data="timeLineData"></time-line> </tr-card-title>
      <div class="buttonGroup">
        <el-button @click="goBack">返回</el-button>
        <template v-if="type === 'feedback'">
          <el-button style="margin: 0 20px" type="primary" @click="saveFeedbackInfo">保存</el-button>
          <el-button style="margin: 0 20px" type="primary" @click="submitInfoDialog">提交审批</el-button>
          <el-button style="margin: 0 20px" type="primary" @click="submitFeedback">提交反馈</el-button>
        </template>
        <template v-if="type === 'closure'">
          <el-button style="margin: 0 20px" type="primary" @click="submitInfoDialog">提交审批</el-button>
          <el-button style="margin: 0 20px" type="primary" @click="finishClosure">提交结项</el-button>
        </template>
      </div>
    </div>
    <inspect-approve ref="inspectApprove" @submitInfo="submitInfoForType"></inspect-approve>
    <free-inspect-approve ref="freeInspectApprove"></free-inspect-approve>
    <delay-inspect-approve ref="delayInspectApprove"></delay-inspect-approve>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle.vue'
import baseTrBlockForm from '@/components/base/baseTrBlockForm/index.vue'
import timeLine from '../components/timeLineComponent.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import InspectApprove from '../components/inspectApprove.vue'
import freeInspectApprove from '../components/freeInspectApprove.vue'
import delayInspectApprove from '../components/delayInspectApprove.vue'
import { getDictionaryListFromType } from '@/utils'

export default {
  name: 'matter-detail',
  components: { InspectApprove, baseTrBlockForm, CardTitleNew, timeLine, AccessoryUpload, freeInspectApprove, delayInspectApprove },
  data() {
    return {
      timeLineData: [],
      listTypes: {
        feedbackCycleList: getDictionaryListFromType('inspect_item_feedback_type')
      },
      formItems: [],
      formData: {},
      inspectInfoData: {},
      inspectInfoItem: [
        {
          label: '督办事项',
          prop: 'content',
          type: 'input',
          span: 4,
          bind: {
            readonly: true
          }
        },
        {
          label: '目标任务和具体举措',
          prop: 'solution',
          type: 'textarea',
          span: 4,
          bind: {
            readonly: true,
            row: 3
          }
        },
        {
          label: '预计完成时间',
          prop: 'belongYear',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '责任落实部室',
          prop: 'ownerOrgName',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '牵头领导',
          prop: 'startUserName',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '事项状态',
          prop: 'startUserName',
          type: 'input',
          bind: {
            readonly: true
          }
        }
      ],
      feedbackItems: [
        {
          label: '反馈周期',
          prop: 'feedbackCycle',
          type: 'select',
          labelKey: 'label',
          valueKey: 'value',
          listTypeName: 'feedbackCycleList',
          span: 2
        },
        {
          label: '完成比例(%)',
          prop: 'completRate',
          type: 'inputNumber',
          span: 1
        },
        {
          label: '落实情况说明',
          prop: 'explains',
          type: 'textarea',
          span: 3
        },
        {
          label: '附件',
          component: AccessoryUpload,
          prop: 'fileAttachList',
          bind: {
            title: ''
          },
          event: {
            updateFileData: val => {
              this.feedbackData.fileAttachList = val
            }
          }
        }
      ],
      feedbackData: {},
      closureItems: [
        {
          label: '结项说明',
          prop: 'explains',
          type: 'textarea',
          span: 3
        },
        {
          label: '附件',
          component: AccessoryUpload,
          prop: 'fileAttachList',
          bind: {
            title: ''
          },
          event: {
            updateFileData: val => {
              this.closureData.fileAttachList = val
            }
          }
        }
      ],
      closureData: {},
      type: this.$route.query.type
    }
  },
  mounted() {
    debugger
    this.getInspectInfo()
    this.getItemInfo()
    this.getFeedbackTimeline()
  },
  methods: {
    showFreeInspectApprove() {
      this.$refs.freeInspectApprove.show()
    },
    showDelayInspectApprove() {
      this.$refs.delayInspectApprove.show()
    },
    getItemInfo() {
      const _params = {
        id: this.$route.query.inspectListId
      }
      this.$commonGet('superviseManage', 'getInspectTypeItem', _params).then(res => {
        this.formData = res.result
      })
    },
    getInspectInfo() {
      const _params = {
        id: this.$route.query.id
      }
      this.$commonGet('superviseManage', 'getInspectItemForId', _params).then(res => {
        if (res.code === 200) {
          this.inspectInfoData = res.result
        }
      })
    },
    getFeedbackTimeline() {
      const params = {
        inspectItemId: this.$route.query.id
      }
      this.$commonPost('superviseManage', 'getFeedbackTimeLine', params).then(res => {
        if (res.code === 200) {
          this.timeLineData = res.result?.rows || []
        }
      })
    },
    goBack() {
      this.$router.go(-1)
    },
    saveFeedbackInfo() {
      const params = {
        inspectItemId: this.$route.query.id,
        ...this.feedbackData
      }
      this.$commonPost('superviseManage', 'saveInspectItemFeedback', params).then(res => {
        debugger
        if (res.code === 200) {
          this.goBack()
        }
      })
    },
    submitInfoDialog() {
      this.$refs.inspectApprove.show()
    },
    submitInfoForType(val) {
      if (this.type === 'feedback') {
        this.submitFeedbackInfo(val)
      } else {
        this.submitClosureInfo(val)
      }
    },
    submitFeedbackInfo(val) {
      const params = {
        inspectItemId: this.$route.query.id,
        ...this.feedbackData,
        ...val
      }
      this.$commonPost('superviseManage', 'submitInspectItemFeedback', params).then(res => {
        debugger
        if (res.code === 200) {
          this.goBack()
        }
      })
    },
    submitClosureInfo(val) {
      const params = {
        inspectItemId: this.$route.query.id,
        ...this.closureData,
        ...val
      }
      this.$commonPost('superviseManage', 'submitInspectItemFinish', params).then(res => {
        debugger
        if (res.code === 200) {
          this.goBack()
        }
      })
    },
    submitFeedback() {
      const params = {
        inspectItemId: this.$route.query.id,
        ...this.feedbackData
      }
      this.$commonPost('superviseManage', 'feedbackInspectItemFeedback', params).then(res => {
        debugger
        if (res.code === 200) {
          this.goBack()
        }
      })
    },
    finishClosure() {
      const params = {
        inspectItemId: this.$route.query.id,
        ...this.closureData
      }
      this.$commonPost('superviseManage', 'finishInspectItemFinish', params).then(res => {
        debugger
        if (res.code === 200) {
          this.goBack()
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.container {
  padding: 0 20px;
  .top {
    margin-bottom: 30px;
    .itemFrom {
      padding: 5px;
      margin-top: 30px;
      display: flex;
      justify-content: flex-start;
      background: rgba(0, 0, 0, 0.1);
      border-radius: 10px;
      width: 100%;
      .formItems {
        margin-right: 30px;
      }
    }
  }
  .buttonGroup {
    text-align: center;
  }
}
</style>
