<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 10:57:34
-->
<template>
  <div>
    <el-dialog title="提醒弹框" :visible.sync="alertVisible">
      <tr-card-title title="消息提醒" :collapse="false">
        <tr-block-form
          ref="alertDialogForm"
          :label-width="'100px'"
          :span-size="1"
          :data="alertDialogForm.info"
          :rules="alertDialogForm.rules"
          :form-items="alertDialogForm.formItems"
          :list-types="alertDialogForm.listTypes"
        >
        </tr-block-form>
      </tr-card-title>
      <span slot="footer" class="dialog-footer">
        <el-button @click="alertVisible = false">取 消</el-button>
        <el-button type="primary" @click="conforim">确 定</el-button>
      </span>
    </el-dialog>
    <tr-table-dialog
      ref="tr-table-dialog"
      :load-func="chooseLoadFunc"
      :columns="dialogOption.columns"
      title=""
      :table="dialogOption.table"
      :form-data="dialogOption.formData"
      :form-list-types="dialogOption.listTypes"
      :form-items="dialogOption.formItems"
      :error-msg="dialogOption.errorMsg"
      @result="chooseResult"
      @rest="dialogReset"
      @dialogCancel="dialogCancel"
    />
  </div>
</template>
<script>
import TrTableDialog from '@/components/TrTableDialog'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
export default {
  name: 'AlertDialog',
  components: {
    GatewayUserChoice,
    TrTableDialog
  },
  props: {
    id: {
      type: [Number, String],
      default: 0
    },
    title: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      formData: [],
      dialogOption: {
        formData: {},
        listTypes: {
          operationTypeList: [
            { label: '已读', value: 1 },
            { label: '未读', value: 0 }
          ]
        },
        formItems: [
          {
            label: '收件人',
            prop: 'receiveUserName',
            bind: { placeholder: '请输入姓名' }
          },

          {
            label: '状态',
            type: 'select',
            prop: 'readState',
            listTypeName: 'operationTypeList',
            bind: { placeholder: '请选择操作类型' }
          }
        ],
        columns: [
          {
            label: '收件人',
            align: 'center',
            minWidth: 150,
            prop: 'receiveUserName'
          },
          {
            label: '部门',
            align: 'center',
            prop: 'receiveDeptName'
          },
          {
            label: '状态',
            align: 'center',
            prop: 'readState',
            render: (text, row) => {
              return <span>{text === 1 ? '已读' : '未读'}</span>
            }
          }
        ],
        table: {
          firstColumn: {
            type: 'selection',
            fixed: true
          },
          rows: []
        },
        width: ''
      },
      //新增编辑弹窗控制
      alertVisible: false,
      alertDialogForm: {
        info: {
          //'接收人'
          userNames: '',
          //标题
          title: '',
          //'主要内容'
          description: '',
          //提醒方式
          alertMethod: 2
        },
        rules: {
          userIds: [{ required: true, message: '请选择接收人' }],
          title: [{ required: true, message: '请输入标题' }]
        },
        formItems: [
          {
            label: '接收人',
            prop: 'userNames',
            bind: {
              readonly: true
            },
            type: 'input',
            event: {
              native: val => {
                console.log(this, 1212)
                this.$refs['tr-table-dialog'].show()
              }
            }
          },
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          // {
          //   label: '内容',
          //   prop: 'description',
          //   type: 'textarea'
          //   // slotName: 'inputText'
          // }
          {
            label: '', //提醒方式
            prop: 'alertMethod',
            type: 'radio-group',
            listTypeName: 'methodList'
          }
        ]
      }
    }
  },
  watch: {
    title: {
      handler: function handler(nVal, oVal) {
        if (nVal) {
          this.alertDialogForm.info.title = nVal
        }
      },
      deep: true
    }
  },
  mounted() {},
  methods: {
    dialogReset() {
      this.dialogOption.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
    },
    dialogCancel() {
      this.dialogOption.formData = {}
    },
    chooseResult(val) {
      if (val.length) {
        this.alertDialogForm.info.userNames = val.map(item => item.receiveUserName).toString()
      }
      this.formData = val
      this.$refs['tr-table-dialog'].cancel()
    },
    //打开存档
    showDialog() {
      this.alertVisible = true
      this.alertDialogForm.info.userNames = ''
      this.alertDialogForm.info.title = this.title
    },
    handleClose() {
      this.alertVisible = false
    },
    async chooseLoadFunc(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))
      param.id = this.id
      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    async doGetContractByPage(params) {
      // params.operatorNo = this.$store.state.user.sysuser.username

      const resp = await this.$commonGet('docexFile', 'getUsersById', {
        ...params
      })
      if (resp.code === 200 && resp.result) {
        return {
          rows: resp.result?.rows ?? [],
          total: resp.result?.total ?? 0
        }
      } else {
        return {
          rows: [],
          total: 0
        }
      }
    },
    //确认新增或编辑
    conforim(val) {
      this.$refs['alertDialogForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          debugger
          const params = {}
          params.title = '【邮件提醒】' + this.alertDialogForm.info.title
          params.users = this.formData
          // this.alertDialogForm.info.id = this.id
          // this.alertDialogForm.info.userIds = this.alertDialogForm.info.userIds.split(',')
          // this.alertDialogForm.info.title = '【邮件提醒】' + this.alertDialogForm.info.title
          this.$commonPost('email', 'notice', params).then(res => {
            if (res.code === 200) {
              this.$message.success('操作成功')
              this.alertVisible = false
              this.alertDialogForm.info = {
                userIds: '',
                title: '',
                alertMethod: 2
              }
            }
          })
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.dep-choice {
  .dep-choice-title {
    width: 100%;
    height: 30px;
    background-color: #ecf4ff;
    display: flex;
    justify-content: space-around;
    div {
      color: black;
      font-size: 18px;
      font-weight: 500;
      line-height: 30px;
    }
  }
  .dep-choice-body {
    width: 100%;
    height: 350px;
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    grid-template-rows: auto;
    border: solid 1px;
    > div {
      padding: 15px 20px;
    }
  }
  .dep-choice-footer {
    padding: 5px 15px;
  }
}
</style>
