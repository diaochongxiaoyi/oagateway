<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <card-title :title="$route.query.id ? '编辑栏目' : '新建栏目'">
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
import BaseOrganizationChoice from '@/components/base/BaseOrganizationChoice/BaseOrganizationChoice.vue'
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'
import { getDictionaryListFromType } from '@/utils'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
export default {
  name: 'add',
  components: {
    GatewayUserChoice,
    CardTitle,
    BaseOrganizationChoice,
    BaseAmount
  },
  data() {
    return {
      isEdit: false,
      rules: {
        name: [{ required: true, message: '请输入栏目', trigger: 'blur' }],
        ownerOrganId: [{ required: true, message: '请选择所属组织', trigger: 'blur' }],
        noticeTitle: [{ required: true, message: '请输入栏目名称', trigger: 'blur' }],
        sortIndex: [{ required: true, message: '请输入栏目顺序', trigger: 'blur' }],
        manageBy: [{ required: true, message: '请选择项目管理员', trigger: 'blur' }],
        approveFlag: [{ required: true, message: '是否需要审批', trigger: 'blur' }],
        imageFlag: [{ required: true, message: '是否图片栏目', trigger: 'blur' }],
        state: [{ required: true, message: '选择状态', trigger: 'blur' }]
      },
      baseInfo: {
        userIds: '',
        processName: '',
        processKey: '',
        ownerOrganCode: '',
        ownerOrganName: '',
        groupFlag: '',
        ownerOrganId: '',
        slevel: ''
      },
      baseForm: {
        listTypes: {
          approveBtnList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ],
          flowList: [],
          sysCodeList: [],
          stateList: getDictionaryListFromType('column_state')
        },
        formItems: [
          {
            label: '栏目名称',
            prop: 'name',
            type: 'input',
            bind: {
              placeholder: '请输入50字以内的栏目名称',
              maxlength: 50
            },
            span: 1
          },
          {
            label: '栏目顺序',
            prop: 'sortIndex',
            component: BaseAmount,
            bind: {
              decimal: 0,
              maxlength: 30
            },
            span: 1
          },
          {
            label: '栏目管理员',
            prop: 'manageBy',
            component: GatewayUserChoice,
            bind: {
              orgId: 1
            },
            type: 'input',
            span: 1
          },
          {
            label: '栏目发布员',
            prop: 'userIds',
            component: GatewayUserChoice,
            type: 'input',
            bind: {
              orgId: 1,
              multiple: true
            },
            span: 1
          },
          // {
          //   label: '所属组织',
          //   prop: 'ownerOrganId',
          //   component: BaseOrganizationChoice,
          //   bind: {
          //     id: this.$store.state.user.buss_organ_id
          //   },
          //   event: {
          //     change: e => {
          //       this.baseInfo.ownerOrganCode = e.obj.snumber
          //       this.baseInfo.ownerOrganName = e.obj.orgname || e.obj.snameL2
          //       this.baseInfo.slevel = e.obj.slevel
          //     }
          //   },
          //   type: 'input',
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
            span: 1,
            event: {
              change: () => {
                this.getPageQuery()
              }
            }
          },
          {
            label: '是否需要审批',
            prop: 'approveFlag',
            type: 'radio-group',
            listTypeName: 'approveBtnList',
            span: 1,
            event: {
              change: e => {
                this.changeFlag(e)
              }
            }
          },
          {
            label: '审批流程',
            prop: 'processKey',
            type: 'select',
            disabled: false,
            listTypeName: 'flowList',
            labelKey: 'processName',
            valueKey: 'processId',
            span: 1
          },
          {
            label: '是否图片栏目',
            prop: 'imageFlag',
            type: 'radio-group',
            listTypeName: 'approveBtnList',
            span: 1
          },
          {
            label: '状态',
            prop: 'state',
            type: 'radio-group',
            listTypeName: 'stateList',
            span: 1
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
    this.getListBySysCodeList()
  },
  methods: {
    cancel() {
      this.$router.go(-1)
    },
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['news_center'] }).then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.sysCodeList = res.result
          if (res.result && res.result.length === 1) {
            this.baseInfo.ownerOrganId = res.result[0].orgId
            this.baseInfo.ownerOrganName = res.result[0].orgName
            this.getPageQuery()
          }
        }
      })
    },
    getPageQuery() {
      const param = {
        status: 1,
        pageNum: 1,
        pageSize: 1000,
        sysCode: 'oaGateway', // 写死的 前后端都别改
        processType: 'news' // 写死的 前后端都别改
      }
      this.$commonGet('workflow', 'pageQueryByPositionOrgId', param).then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.flowList = []
          res?.result?.records.map(item => {
            if (Number(item.organizationId) === Number(this.baseInfo.ownerOrganId)) {
              this.baseForm.listTypes.flowList.push(item)
            }
          })
        }
      })
    },
    getDetail() {
      this.$commonGet('newsCenter', 'newCloumnDetali', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          const userId =
            res.result.userList &&
            res.result.userList
              .map(item => {
                return item.userId
              })
              .toString()
          this.baseInfo = res.result
          this.baseInfo.userIds = userId
        }
      })
    },
    changeFlag(val) {
      this.baseForm.formItems.forEach(item => {
        if (item.prop === 'processKey') {
          console.log(val, 121212)
          item.disabled = !val
        }
      })
      if (!val) {
        this.baseInfo.processKey = ''
      }
    },
    submit() {
      this.$refs['baseInfoForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          const [name] = this.baseForm.listTypes.flowList.filter(item => {
            return item.processId === this.baseInfo.processKey
          })
          if (name) {
            this.baseInfo.processName = name.processName
          }
          const org = this.baseForm.listTypes.sysCodeList.find(item => item.orgId === this.baseInfo.ownerOrganId)
          this.baseInfo.ownerOrganName = org ? org.orgName : ''

          const api = this.isEdit ? 'newCloumnUpdate' : 'newCloumnSave'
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
