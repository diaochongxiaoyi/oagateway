<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 10:57:34
-->
<template>
  <div>
    <el-dialog :title="calssDialogTitle" :visible.sync="calssVisible">
      <card-title :title="calssDialogTitle">
        <tr-block-form
          ref="calssDialogForm"
          :label-width="'100px'"
          :span-size="1"
          :data="calssDialogForm.info"
          :rules="calssDialogForm.rules"
          :form-items="calssDialogForm.formItems"
        >
          <template #inputText>
            <el-input
              v-model="calssDialogForm.info.classDescription"
              type="textarea"
              maxlength="255"
              minlength="0"
              :autosize="{ minRows: 3, maxRows: 6 }"
              placeholder="请输入内容"
            >
            </el-input>
          </template>
        </tr-block-form>
      </card-title>
      <span slot="footer" class="dialog-footer">
        <el-button @click="calssVisible = false">取 消</el-button>
        <el-button type="primary" @click="conforim(calssDialogTitle)">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'AddClassDialog',
  props: {},
  data() {
    return {
      //新增编辑弹窗控制
      calssVisible: false,
      //新增编辑弹窗名称
      calssDialogTitle: '',
      calssDialogForm: {
        info: {
          //'分类名称'
          className: '',
          //分类描述
          classDescription: ''
        },
        rules: {
          className: [
            { required: true, message: '请输入分类名称' },
            { min: 1, max: 64, message: '长度在 1 到 64 个字符', trigger: 'blur' }
          ],
          classDescription: [{ min: 0, max: 255, message: '长度不超过255个字符', trigger: 'blur' }]
        },
        formItems: [
          {
            label: '分类名称',
            prop: 'className',
            type: 'input',
            bind: {
              maxlength: '64',
              minlength: '1'
            }
          },
          {
            label: '分类描述',
            prop: 'classDescription',
            // type: 'input'
            slotName: 'inputText'
          }
        ]
      }
    }
  },
  methods: {
    //打开存档
    showDialog() {
      this.calssVisible = true
    },
    handleClose() {
      this.calssVisible = false
    },
    addClass() {
      this.calssDialogTitle = '新增分类'
      this.calssVisible = true
    },
    editClass(val) {
      this.calssDialogTitle = '编辑分类'
      this.calssVisible = true
      this.calssDialogForm.info.className = val.name
      this.calssDialogForm.info.classDescription = val.description
      this.calssDialogForm.info.id = val.id
    },
    //确认新增或编辑
    conforim(val) {
      const params = {
        name: this.calssDialogForm.info.className,
        description: this.calssDialogForm.info.classDescription
      }
      if (val === '新增分类') {
        console.log('新增分类')
      } else if (val === '编辑分类') {
        console.log('编辑分类')
        params.id = this.calssDialogForm.info.id
      }
      this.$refs['calssDialogForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          console.log(this.calssDialogForm.info)
          this.$commonPost('email', 'saveOrUpdate', params).then(res => {
            if (res.code == 200) {
              // this.$message.success('新增分类成功')
              this.calssVisible = false
              this.$emit('savesuccess')
              this.calssDialogForm.info = {
                className: '',
                classDescription: ''
              }
              // 清除自动触发的表单验证
              this.$nextTick(() => {
                this.$refs['calssDialogForm'].clearValidate()
              })
              // this.$parent.savesuccess()
            } else {
              this.$message.error('新增分类失败')
              this.calssVisible = false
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
