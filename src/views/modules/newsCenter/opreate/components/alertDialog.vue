<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 10:57:34
-->
<template>
  <div>
    <el-dialog title="提醒弹框" :visible.sync="alertVisible">
      <card-title title="消息提醒" :collapse="false">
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
      </card-title>
      <span slot="footer" class="dialog-footer">
        <el-button @click="alertVisible = false">取 消</el-button>
        <el-button type="primary" @click="conforim">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'AlertDialog',
  props: {},
  data() {
    return {
      //新增编辑弹窗控制
      alertVisible: false,
      alertDialogForm: {
        info: {
          //'接收人'
          getUser: '',
          //标题
          title: '',
          //'主要内容'
          description: '',
          //提醒方式
          alertMethod: 1
        },
        rules: {
          getUser: [{ required: true, message: '请输入分类名称' }],
          title: [{ required: true, message: '请输入分类名称' }]
        },
        formItems: [
          {
            label: '接收人',
            prop: 'getUser',
            type: 'input'
          },
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '内容',
            prop: 'description',
            type: 'textarea'
            // slotName: 'inputText'
          },
          {
            label: '', //提醒方式
            prop: 'alertMethod',
            type: 'radio-group',
            listTypeName: 'methodList'
          }
        ],
        listTypes: {
          methodList: [
            { label: '手机短信提醒', value: 1 },
            { label: '小助手消息提醒', value: 2 }
          ]
        }
      }
    }
  },
  methods: {
    //打开存档
    showDialog() {
      this.alertVisible = true
    },
    handleClose() {
      this.alertVisible = false
    },
    //确认新增或编辑
    conforim(val) {
      this.$refs['alertDialogForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          console.log(this.alertDialogForm.info)
          this.alertVisible = false
          this.alertDialogForm.info = {
            getUser: '',
            title: '',
            description: '',
            alertMethod: 1
          }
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
