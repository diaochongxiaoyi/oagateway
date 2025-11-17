<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">栏目详情</span>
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
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'
import { getDictionaryListFromType } from '@/utils'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
export default {
  name: 'add',
  components: {
    GatewayUserChoice,
    CardTitle,
    BaseAmount
  },
  data() {
    return {
      isEdit: false,
      rules: {
        noticeTitle: [{ required: true, message: '请输入栏目名称', trigger: 'blur' }],
        sortIndex: [{ required: true, message: '请输入栏目顺序', trigger: 'blur' }],
        manageBy: [{ required: true, message: '请选择项目管理员', trigger: 'blur' }],
        approveFlag: [{ required: true, message: '是否需要审批', trigger: 'blur' }],
        imageFlag: [{ required: true, message: '是否图片栏目', trigger: 'blur' }],
        state: [{ required: true, message: '选择状态', trigger: 'blur' }]
      },
      baseInfo: {
        userIds: null
      },
      baseForm: {
        listTypes: {
          approveBtnList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ],
          stateList: getDictionaryListFromType('column_state')
        },
        formItems: [
          {
            label: '栏目名称',
            prop: 'name',
            type: 'input',
            disabled: true,
            bind: {
              placeholder: '请输入50字以内的栏目名称',
              maxlength: 50
            },
            span: 1
          },
          {
            label: '栏目顺序',
            prop: 'sortIndex',
            disabled: true,
            component: BaseAmount,
            bind: {
              decimal: 0
            },
            span: 1
          },
          {
            label: '所属组织',
            prop: 'ownerOrganName',
            type: 'input',
            disabled: true,
            bind: {
              maxlength: 50
            },
            span: 1
          },
          {
            label: '栏目管理员',
            prop: 'manageBy',
            component: GatewayUserChoice,
            disabled: true,
            type: 'input',
            span: 1
          },
          {
            label: '栏目发布员',
            prop: 'userIds',
            component: GatewayUserChoice,
            type: 'input',
            disabled: true,
            bind: {
              multiple: true
            },
            span: 1
          },
          {
            label: '是否需要审批',
            prop: 'approveFlag',
            type: 'radio-group',
            listTypeName: 'approveBtnList',
            disabled: true,
            span: 1
          },
          {
            label: '审批流程',
            prop: 'processName',
            type: 'input',
            disabled: true,
            span: 1
          },
          {
            label: '是否图片栏目',
            prop: 'imageFlag',
            disabled: true,
            type: 'radio-group',
            listTypeName: 'approveBtnList',
            span: 1
          },
          {
            label: '状态',
            prop: 'state',
            type: 'radio-group',
            disabled: true,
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
  },
  methods: {
    cancel() {
      this.$router.go(-1)
    },
    getDetail() {
      this.$commonGet('newsCenter', 'newCloumnDetali', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          const userId =
            res.result.userList &&
            res.result.userList.map(item => {
              return item.userId
            })
          this.baseInfo = res.result
          this.baseInfo.userIds = userId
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
