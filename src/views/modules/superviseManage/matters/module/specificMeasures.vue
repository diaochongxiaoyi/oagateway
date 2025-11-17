<template>
  <card-title-new title="督办事项目标任务与具体举措分解">
    <div>
      <div class="top">
        <div class="itemContent">
          <base-tr-block-form ref="itemType" :span-size="3" :form-items="formItems" :data="formData" />
        </div>
      </div>
      <tr-card-title title="督办事项信息" :collapse="true">
        <base-tr-block-form ref="itemType" :span-size="3" :form-items="inspectInfo" :data="inspectInfoData" />
      </tr-card-title>
      <div class="buttonGroup">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitInspectInfo">提交审批</el-button>
        <el-button type="primary" @click="reportInspectInfo">上报任务举措</el-button>
      </div>
    </div>
    <inspect-approve ref="inspectApprove" @submitInfo="submitInfo"></inspect-approve>
  </card-title-new>
</template>

<script>
import baseTrBlockForm from '@/components/base/baseTrBlockForm/index.vue'
import CardTitleNew from '@/components/CardTitleNewStyle.vue'
import InspectApprove from '../components/inspectApprove.vue'

export default {
  name: 'specific-measures',
  components: { baseTrBlockForm, CardTitleNew, InspectApprove },
  data() {
    return {
      formItems: [
        {
          label: '名称',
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
          label: '督办发起人',
          prop: 'startUserName',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '督办发起部门',
          prop: 'startUnitName',
          type: 'input',
          bind: {
            readonly: true
          }
        }
      ],
      formData: {},
      inspectInfo: [
        {
          label: '督办事项',
          prop: 'content',
          type: 'input',
          span: 3,
          bind: {
            readonly: true
          }
        },
        {
          label: '责任落实部室',
          prop: 'dutyUnits',
          type: 'input',
          span: 1,
          bind: {
            readonly: true
          }
        },
        {
          label: '牵头领导',
          prop: 'dutyLeaders',
          type: 'input',
          span: 1,
          bind: {
            readonly: true
          }
        },
        {
          label: '目标任务和具体举措',
          prop: 'solution',
          type: 'textarea',
          span: 3,
          bind: {
            placeholder: '请输入目标任务和具体举措'
          }
        },
        {
          label: '预计完成时间',
          prop: 'deadlineTime',
          type: 'date',
          span: 3,
          bind: {
            formatValue: 'yyyy-MM-dd',
            placeholder: '请输入预计完成时间'
          }
        }
      ],
      inspectInfoData: {}
    }
  },
  mounted() {
    this.getItemInfo()
    this.getInspectInfo()
  },
  methods: {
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
        this.inspectInfoData = res.result
      })
    },
    submitInfo(val) {
      const params = {
        ...val,
        inspectItemId: this.$route.query.id,
        solution: this.inspectInfoData.solution,
        deadlineTime: this.inspectInfoData.deadlineTime
      }
      this.$commonPost('superviseManage', 'submitInspectItemTask', params).then(res => {
        debugger
        if (res.code === 200) {
          this.$message.success('提交成功')
          this.$router.go(-1)
        }
      })
    },
    submitInspectInfo() {
      this.$refs.inspectApprove.show()
    },
    reportInspectInfo() {
      const params = {
        inspectItemId: this.$route.query.id,
        solution: this.inspectInfoData.solution,
        deadlineTime: this.inspectInfoData.deadlineTime
      }
      this.$commonPost('superviseManage', 'reportInspectItemTask', params).then(res => {
        debugger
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
}
</style>
