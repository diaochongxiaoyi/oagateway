<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <card-title :title="$route.query.id ? '编辑专题' : '新建专题'">
      <tr-block-form
        ref="baseInfoForm"
        label-width="auto"
        :data="baseInfo"
        :span-size="3"
        :form-items="baseForm.formItems"
        :list-types="baseForm.listTypes"
        :rules="rules"
      ></tr-block-form>
    </card-title>
    <div class="footer">
      <el-button @click="cancel">返 回</el-button>
      <el-button type="primary" @click="submit">保 存</el-button>
    </div>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitleNewStyle.vue'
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
        templateCode: [{ required: true, message: '请选择专题模板', trigger: 'blur' }],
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
        slevel: '',
        groupFlag: ''
      },
      baseForm: {
        listTypes: {
          approveBtnList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ],
          sysCodeList: [],
          templateList: getDictionaryListFromType('topic_template'),
          stateList: getDictionaryListFromType('topic_state')
        },
        formItems: [
          {
            label: '专题名称：',
            prop: 'name',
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
            type: 'input',
            bind: {
              placeholder: '请输入50字以内的专题标题',
              maxlength: 50
            },
            span: 1
          },
          // {
          //   label: '专题模板：',
          //   prop: 'templateCode',
          //   type: 'select',
          //   listTypeName: 'templateList',
          //   span: 1
          // },

          {
            label: '所属组织：',
            prop: 'ownerOrganId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织',
              clearable: true
            },
            span: 1
          },
          {
            label: '是否需推荐专题：',
            prop: 'recommendFlag',
            type: 'radio-group',
            listTypeName: 'approveBtnList',
            span: 1
          },

          {
            label: '状态：',
            prop: 'state',
            type: 'radio-group',
            listTypeName: 'stateList',
            span: 1
          },
          {
            label: '专题导读：',
            prop: 'guideText',
            type: 'textarea',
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
    this.getListBySysCodeList()
  },
  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['news_center'] }).then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.sysCodeList = res.result
          if (res.result && res.result.length === 1) {
            this.baseInfo.ownerOrganId = res.result[0].orgId
            this.baseInfo.ownerOrganName = res.result[0].orgName
          }
        }
      })
    },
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
    },
    submit() {
      this.$refs['baseInfoForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          const api = this.isEdit ? 'newTopicEdit' : 'newTopicSave'
          const org = this.baseForm.listTypes.sysCodeList.find(item => item.orgId === this.baseInfo.ownerOrganId)
          this.baseInfo.ownerOrganName = org ? org.orgName : ''
          this.baseInfo.templateCode = 'topic_red'
          this.$commonPost('newsCenter', api, this.baseInfo).then(res => {
            if (res && res.code === 200) {
              this.$message.success('操作成功！')
              this.$router.go(-1)
            }
          })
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
