<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">专题详情</span>
    </div>
    <tr-block-form
      ref="baseInfoForm"
      label-width="auto"
      :data="baseInfo"
      :span-size="3"
      :form-items="baseForm.formItems"
      :list-types="baseForm.listTypes"
      :rules="rules"
    ></tr-block-form>
    <div class="footer">
      <el-button @click="cancel">返 回</el-button>
    </div>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'
import { getDictionaryListFromType } from '@/utils'
import BaseOrganizationChoice from '@/components/base/BaseOrganizationChoice/BaseOrganizationChoice.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
export default {
  name: 'add',
  components: {
    GatewayUserChoice,
    CardTitle,
    BaseAmount,
    AccessoryUpload,
    BaseOrganizationChoice
  },
  data() {
    return {
      isEdit: false,
      rules: {
        name: [{ required: true, message: '请输入栏目', trigger: 'blur' }],
        ownerOrganId: [{ required: true, message: '请选择所属单位', trigger: 'blur' }],
        noticeTitle: [{ required: true, message: '请输入栏目名称', trigger: 'blur' }],
        processKey: [{ required: true, message: '请选择专题模板', trigger: 'blur' }],
        title: [{ required: true, message: '请输入专题标题', trigger: 'blur' }],
        recommendFlag: [{ required: true, message: '是否需要推荐专题', trigger: 'blur' }],
        imageFlag: [{ required: true, message: '是否图片栏目', trigger: 'blur' }],
        state: [{ required: true, message: '选择状态', trigger: 'blur' }]
      },
      baseInfo: {
        userIds: '',
        processName: '',
        ownerOrganCode: '',
        ownerOrganName: '',
        groupFlag: ''
      },
      baseForm: {
        listTypes: {
          approveBtnList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ],
          templateList: getDictionaryListFromType('topic_template'),
          stateList: getDictionaryListFromType('topic_state')
        },
        formItems: [
          {
            label: '专题名称：',
            prop: 'name',
            disabled: true,
            type: 'input',
            bind: {
              placeholder: '请输入50字以内的栏目名称',
              maxlength: 50
            },
            span: 1
          },
          {
            label: '专题标题：',
            prop: 'title',
            disabled: true,
            type: 'input',
            bind: {
              placeholder: '请输入50字以内的专题标题',
              maxlength: 50
            },
            span: 1
          },
          {
            label: '专题模板：',
            prop: 'templateCode',
            disabled: true,
            type: 'select',
            listTypeName: 'templateList',
            span: 1
          },

          {
            label: '所属单位：',
            prop: 'ownerOrganId',
            disabled: true,
            component: BaseOrganizationChoice,
            bind: {
              id: this.$store.state.user.buss_organ_id
            },
            event: {
              change: e => {
                console.log(e, 12)
                this.baseInfo.ownerOrganCode = e.obj.snumber
                this.baseInfo.ownerOrganName = e.obj.orgname || e.obj.snameL2
                this.baseInfo.slevel = e.obj.slevel
              }
            },
            type: 'input',
            span: 1
          },
          {
            label: '是否需推荐专题：',
            prop: 'recommendFlag',
            disabled: true,
            type: 'radio-group',
            listTypeName: 'approveBtnList',
            span: 1
          },

          {
            label: '状态：',
            prop: 'state',
            disabled: true,
            type: 'radio-group',
            listTypeName: 'stateList',
            span: 1
          },
          {
            label: '专题导读：',
            prop: 'guideText',
            type: 'textarea',
            disabled: true,
            bind: {
              minlength: 1,
              maxlength: 99999
            },
            span: 3
          },
          {
            label: '专题缩略图：',
            component: AccessoryUpload,
            prop: 'coverFile',
            bind: {
              title: '',
              limit: 1,
              showUpload: false,
              accept: '.jpg,.jpeg,.png'
            },
            //x
            event: {
              updateFileData: val => {
                this.baseInfo.coverFile = val
              }
            },
            span: 3
          }
        ]
      }
    }
  },
  created() {
    const { id } = this.$route.query
    if (id) {
      this.isEdit = true
      this.getDetail()
    } else {
      this.isEdit = false
    }
    this.getPageQuery()
  },
  methods: {
    cancel() {
      this.$router.go(-1)
    },
    getPageQuery() {
      const param = {
        status: 1,
        pageNum: 1,
        pageSize: 1000,
        processType: ''
      }
      this.$commonGet('workflow', 'getPageQuery', param).then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.flowList = res.result.rows
        }
      })
    },
    getDetail() {
      this.$commonGet('newsCenter', 'newTopicQuery', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
        }
      })
    }
  }
}
</script>
<style scoped>
.footer {
  margin-top: 30px;
  text-align: center;
}
</style>
