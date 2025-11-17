<template>
  <el-dialog width="600px" :visible.sync="dialogVisible" :title="title" @close="$emit('close-dialog')">
    <tr-block-form
      ref="tr-block-form"
      :rules="rules"
      :span-size="1"
      :disabled="disabled"
      :data="formData"
      :form-items="getFormItems"
    ></tr-block-form>
    <span slot="footer" class="dialog-footer">
      <el-button size="mini" @click="clickCancel">取 消</el-button>
      <el-button :disabled="disabled" size="mini" type="primary" @click="clickOk">确定</el-button>
    </span>
  </el-dialog>
</template>
<script>
export default {
  name: 'FlowAgentDialog',
  props: {
    isShow: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '新建委托关系'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // 详情展示的数据
    dialogViewData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dialogVisible: false,
      formData: {
        entrustTimeEnd: '',
        entrustTimeStart: '',
        entrustUserDeptName: '',
        entrustUserId: '',
        entrustUserName: '',
        userDeptName: '',
        userId: this.$store.state.user.sysuser.id || '',
        userName: this.$store.state.user.sysuser.name || ''
      },
      viewFormItems: [
        {
          label: '委托人',
          prop: 'userName'
        },
        {
          label: '受委托人',
          prop: 'entrustUserName'
        },
        {
          label: '委托时间',
          prop: 'entrustTime',
          type: 'daterange',
          bind: {
            'value-format': 'yyyy-MM-dd'
          }
        }
      ],
      formItems: [
        // {
        //   label: '委托人',
        //   prop: 'userId',
        //   component: 'tr-user-choice',
        //   event: {
        //     change: userInfo => {
        //       const {
        //         value,
        //         obj: { departmentName, name }
        //       } = userInfo
        //       console.log(value, userInfo)
        //       this.formData.userId = value
        //       this.formData.userDeptName = departmentName
        //       this.formData.userName = name
        //     }
        //   }
        // },
        {
          label: '委托人',
          prop: 'userName',
          component: 'tr-input',
          disabled: true
        },
        {
          label: '受委托人',
          prop: 'entrustUserId',
          component: 'tr-user-choice',
          bind: {
            organizationSelectRootNode: true,
            hideCodeColumn: true
          },
          event: {
            change: userInfo => {
              const { value, data } = userInfo
              const targetOrg = data[0]
              this.formData.entrustUserId = value
              this.formData.entrustUserDeptName = targetOrg?.orgFullPath
              this.formData.entrustUserName = targetOrg?.name
            }
          }
        },
        {
          label: '委托时间',
          prop: 'entrustTime',
          type: 'daterange',
          bind: {
            'value-format': 'yyyy-MM-dd'
          },
          event: {
            change: timeArr => {
              const [entrustStartTime, entrustEndTime = ''] = timeArr
              this.formData.entrustStartTime = entrustStartTime
              this.formData.entrustEndTime = entrustEndTime
            }
          }
        }
      ],
      rules: {
        userId: [{ required: true, message: '必填字段' }],
        entrustUserId: [{ required: true, message: '必填字段' }],
        entrustTime: [{ required: true, message: '必填字段' }]
      }
    }
  },
  computed: {
    getFormItems() {
      return this.disabled ? this.viewFormItems : this.formItems
    }
  },
  watch: {
    isShow(val) {
      this.dialogVisible = val
      if (val) {
        this.formData = {
          userId: this.$store.state.user.sysuser.id || '',
          userName: this.$store.state.user.sysuser.name || ''
        }
      }
    },
    dialogViewData: {
      handler(val) {
        if (this.disabled) {
          this.formData.entrustUserName = val.entrustUserName
          this.formData.userName = val.userName
          this.formData.entrustStartTime = val.entrustStartTime
          this.formData.entrustTime = val.entrustTime
        }
      },
      deep: true
    }
  },
  mounted() {
    this.formData.userDeptName = this.$store.state.user.sysuser.allDeptId[0]?.orgPathNames?.split('_').slice(1).join('_')
  },
  methods: {
    clickCancel() {
      // this.$refs['tr-block-form'].getFormInstance().resetFields()
      this.$emit('close-dialog')
    },
    clickOk() {
      this.$refs['tr-block-form'].getFormInstance().validate((valid, err) => {
        if (valid) {
          this.doPostSave()
        } else {
          this.$message.error('表单校验未通过！')
        }
      })
    },
    doPostSave() {
      const saveModel = Object.assign({}, this.formData)
      saveModel.userDeptName = this.$store.state.user.sysuser.allDeptId[0]?.orgPathNames?.split('_').slice(1).join('_')
      delete saveModel['entrustTime']
      this.$commonPost('workflow-agent', 'postSave', saveModel)
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$emit('success')
            this.$refs['tr-block-form'].clearValidate()
            this.$refs['tr-block-form'].getFormInstance().resetFields()
          }
        })
        .catch(console.log)
    }
  }
}
</script>
