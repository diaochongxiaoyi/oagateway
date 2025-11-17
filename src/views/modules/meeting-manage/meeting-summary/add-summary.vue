<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ $route.query.type === 'add' ? '会议纪要 < 新建信息' : '会议纪要 < 修改信息' }}</span>
    </div>
    <tr-block-form
      ref="baseInfoForm"
      label-width="auto"
      :data="baseInfo"
      :span-size="2"
      :form-items="baseInfoFormOption.formItems"
      :list-types="baseInfoFormOption.listTypes"
      :rules="baseRules"
    >
      <template #meetingId>
        <el-input v-model="meetingName" readonly>
          <i slot="suffix" class="el-input__icon el-icon-search" @click="selectMeeting()"></i>
        </el-input>
      </template>
      <template #sharerUserIdList>
        <gateway-user-choice v-model="baseInfo.sharerUserIdList" multiple></gateway-user-choice>
      </template>
      <template #approveFlag>
        <el-radio-group v-model="baseInfo.approveFlag">
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </template>
      <template #approverUserIdList>
        <gateway-user-choice v-model="baseInfo.approverUserIdList" multiple></gateway-user-choice>
      </template>
      <template #content>
        <el-input v-model="baseInfo.content" type="textarea" :rows="8"></el-input>
      </template>
    </tr-block-form>
    <div v-if="$route.query.type !== 'detail'" class="btnList" style="text-align: center">
      <el-button @click="cancel()">取消</el-button>
      <el-button type="primary" @click="save()">保存</el-button>
      <el-button type="primary" @click="submit()">提交</el-button>
    </div>
    <select-meeting
      ref="selectMeetingRef"
      :meeting-id="baseInfo.meetingId"
      :return-id="$route.query.id"
      @getMeeting="getMeetingId"
    ></select-meeting>
  </div>
</template>
<config>
  {
      "title": "会议室管理",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import dayjs from 'dayjs'
import gatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import SelectMeeting from './components/SelectMeeting.vue'

export default {
  name: 'add-summary',
  components: { CardTitle, AccessoryUpload, gatewayUserChoice, SelectMeeting },
  props: {},
  data() {
    return {
      meetingName: '',
      baseInfo: {
        meetingId: '',
        sharerUserIdList: '',
        approverUserIdList: '',
        approveFlag: 1,
        content: '',
        fileAttachList: []
      },
      baseInfoFormOption: {
        formItems: [
          {
            label: '会议名称：',
            prop: 'meetingId',
            slotName: 'meetingId',
            span: 1
          },
          {
            label: '纪要内容：',
            slotName: 'content',
            prop: 'content',
            span: 2
          },
          {
            label: '会议附件：',
            component: AccessoryUpload,
            prop: 'fileAttachList',
            bind: {
              title: '',
              showUpload: true,
              fileSize: 100
            },
            event: {
              updateFileData: val => {
                this.baseInfo.fileAttachList = val
              }
            },
            span: 2
          },
          {
            label: '是否需要审核：',
            prop: 'approveFlag',
            slotName: 'approveFlag',
            span: 1
          },
          {
            label: '会议纪要审核人：',
            slotName: 'approverUserIdList',
            prop: 'approverUserIdList',
            span: 1
          },
          {
            label: '纪要共享人',
            prop: 'sharerUserIdList',
            slotName: 'sharerUserIdList',
            span: 2
          }
        ]
      },
      baseRules: {
        name: [{ required: true, message: '请输入会议室名称', trigger: 'blur' }],
        // approverUserIdList: [{ required: true, message: '请选择会议纪要审核人', trigger: 'change' }],
        approveFlag: [{ required: true, message: '是否需要审核', trigger: 'change' }]
      }
    }
  },
  mounted() {
    if (this.$route.query.id) {
      this.getDetail()
    }
  },
  methods: {
    //选择会议
    selectMeeting() {
      this.$refs.selectMeetingRef.show()
    },
    //获取会议id
    getMeetingId(obj) {
      this.meetingName = obj.name
      this.baseInfo.meetingId = obj.id
    },
    //拉取详情
    getDetail() {
      this.$commonGet('my-meeting', 'getOneByIdMS', { id: this.$route.query.id })
        .then(res => {
          if (res.code === 200) {
            this.baseInfo = res.result || {}
          }
        })
        .catch(console.log)
    },
    cancel() {
      // this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push({
        path: '/meetingManage/meetingSummary'
      })
    },
    save() {
      this.$refs['baseInfoForm'].getFormInstance().validate(res => {
        if (res) {
          if (this.baseInfo.approveFlag === 1 && this.baseInfo.approverUserIdList === '') {
            this.$message.error('请选择会议纪要审核人')
          } else {
            const apiName = this.$route.query.type === 'edit' ? 'updateByIdMS' : 'saveMS'
            const formData = JSON.parse(JSON.stringify(this.baseInfo))
            this.$commonPost('my-meeting', apiName, formData)
              .then(res => {
                if (res.code === 200) {
                  this.cancel()
                }
              })
              .catch(console.log)
          }
        }
      })
    },
    submit() {
      this.$refs['baseInfoForm'].getFormInstance().validate(res => {
        if (res) {
          if (this.baseInfo.approveFlag === 1 && this.baseInfo.approverUserIdList === '') {
            this.$message.error('请选择会议纪要审核人')
          } else {
            const formData = JSON.parse(JSON.stringify(this.baseInfo))
            this.$commonPost('my-meeting', 'submitMS', formData)
              .then(res => {
                if (res.code === 200) {
                  this.cancel()
                }
              })
              .catch(console.log)
          }
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.btnList {
  margin-bottom: 20px;
}
</style>
