<!--  -->
<template>
  <div>
    <div v-if="workflowEnable">
      <tr-card-title v-if="flowImg" :title="title" :open-btn="openBtn">
        <el-form ref="ruleForm" :model="auditData" :rules="rules" label-width="80px">
          <el-tabs v-model="activeName" @tab-click="handleClick">
            <el-tab-pane v-if="type === 'todo' && radioArray && radioArray.length > 0" label="审批" name="1">
              <el-row style="margin-top: 15px">
                <el-col>
                  <el-form-item :label="radioTitle[0]" prop="selfActive">
                    <el-radio-group v-if="!isRead" v-model.trim="auditData.selfActive" @change="handleSelectChange">
                      <el-radio v-for="(item, index) in radioArray" :key="index" :label="item">{{ item.name }}</el-radio>
                    </el-radio-group>
                    <p v-else>{{ getLabel(radioArray, selfActive) }}</p>
                  </el-form-item>
                </el-col>
                <el-col v-if="auditData.selfActive.userList && auditData.selfActive.userList.length > 0">
                  <el-form-item
                    :label="radioTitle[1]"
                    prop="toUserId"
                    :rules="{
                      required: !!auditData.selfActive.userList,
                      message: '审批节点不能为空',
                      trigger: 'blur'
                    }"
                  >
                    <el-cascader
                      ref="myCascader"
                      v-model="auditData.toUserId"
                      :show-all-levels="false"
                      :options="auditData.selfActive.userList"
                      :props="defaultProps"
                      placeholder="请选择下一审批节点"
                    />
                  </el-form-item>
                </el-col>
                <!-- 运输计划专用 -->

                <el-col v-if="cenuBool" :span="8">
                  <el-form-item label="批复车数" prop="approvedVehiclesNo">
                    <el-input v-model.trim="auditData.approvedVehiclesNo" type="number" />
                  </el-form-item>
                </el-col>
                <el-col v-if="needRemark">
                  <el-form-item :label="radioTitle[2]" prop="selfremark">
                    <el-input v-if="!isRead" v-model="auditData.selfremark" type="textarea" style="width: 80%" />
                    <p v-else>{{ selfremark }}</p>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-tab-pane>
            <el-tab-pane label="流程图" name="2">
              <div style="text-align: center">
                <el-image :src="flowImg" alt="" fit="cover " :preview-src-list="[flowImg]" />
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-form>
      </tr-card-title>
      <tr-card-title title="审批记录">
        <el-table :data="tableData" border style="width: 100%" header-cell-class-name="headerClass" max-height="300">
          <el-table-column label="序号" type="index" width="60" />
          <el-table-column label="当前节点" show-overflow-tooltip prop="nodeName" />
          <el-table-column label="审批人" show-overflow-tooltip prop="userName" />
          <el-table-column label="审批时间" show-overflow-tooltip prop="createTime" width="160">
            <template slot-scope="scope">
              {{ scope.row.createTime | formatDate('YYYY-MM-DD HH:mm:ss') }}
            </template>
          </el-table-column>
          <el-table-column label="审批结果" show-overflow-tooltip prop="status" />
          <el-table-column label="审批意见" show-overflow-tooltip prop="message" />
        </el-table>
      </tr-card-title>
      <div v-if="showbutton">
        <div class="operate">
          <el-button :type="!(type === 'todo' && radioArray && radioArray.length > 0) ? 'primary' : ''" @click="lastStep">{{
            !(type === 'todo' && radioArray && radioArray.length > 0) ? '返回' : '取消'
          }}</el-button>
          <el-button v-if="type === 'todo' && radioArray && radioArray.length > 0" type="primary" @click="handleSumitApprove()"
            >提交</el-button
          >
          <!-- <el-button v-if="type==='view'" type="primary" @click="lastStep">返回 </el-button> -->
          <slot name="button" />
        </div>
      </div>
    </div>
    <div v-else>
      <card-title v-if="type === 'todo'" title="审批信息">
        <el-form ref="ruleForm" :model="auditData" :rules="rule">
          <el-form-item label="审批意见" prop="auditStatus">
            <el-radio-group v-model="auditData.auditStatus" @change="handleChange">
              <el-radio label="1">审批通过</el-radio>
              <el-radio label="0">审批不通过</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="审批备注" prop="auditMessage">
            <el-input v-model="auditData.auditMessage" type="textarea" style="width: 80%" />
          </el-form-item>
        </el-form>
        <div v-if="showbutton">
          <div class="operate">
            <el-button v-if="type === 'todo'" @click="lastStep">取消</el-button>
            <el-button v-if="type === 'todo'" type="primary" @click="submitTemp">提交</el-button>
            <el-button v-if="type === 'view'" type="primary" @click="lastStep">返回 </el-button>
            <slot name="button" />
          </div>
        </div>
      </card-title>
      <div v-else class="operate">
        <el-button v-if="type === 'view' && showbutton2" type="primary" @click="lastStep">返回 </el-button>
        <slot name="button" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CommonApprove',
  props: {
    needRemark: {
      type: Boolean,
      default: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    businessKey: {
      type: [String, Number],
      default: '',
      required: true
    },
    processKey: {
      type: String,
      default: '',
      required: true
    },
    active: {
      type: [Number, String],
      default: 0
    },
    remark: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'view' // View 查看 todo 审核
    },
    approve: {
      type: Boolean,
      default: false
    },
    showbutton: {
      type: Boolean,
      default: true
    },
    showbutton2: {
      type: Boolean,
      default: true
    },
    cenuBool: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '审批信息'
    }
  },
  data() {
    // 这里存放数据
    return {
      openBtn: false,
      dialogVisible: false,
      radioTitle: ['审批决策', '审批节点', '审批意见'],
      radioArray: [
        {
          value: 'approve',
          label: '审批通过'
        },
        {
          value: 'not_approve',
          label: '审批不通过'
        }
      ],
      tableData: [],
      flowImg: '',
      taskId: '',
      activeName: '2',
      auditData: {
        approvedVehiclesNo: '',
        selfActive: '',
        selfremark: '',
        toUserId: '',
        choosePath: '',
        message: '',
        auditStatus: '1',
        auditMessage: '同意'
      },
      userData: [],
      rules: {
        selfActive: [{ required: true, message: '审批决策不能为空' }],
        selfremark: [{ required: true, message: '审批意见不能为空' }],
        approvedVehiclesNo: [{ required: true, message: '批复车数不能为空' }]
      },
      rule: {
        auditStatus: [{ required: true, message: '审批决策不能为空' }],
        auditMessage: [{ required: true, message: '审批意见不能为空' }]
      },
      defaultProps: {
        children: 'children',
        label: 'name',
        value: 'id'
        // emitPath: false
      }
    }
  },
  // 监听属性 类似于data概念
  computed: {
    workflowEnable() {
      return true
      // return store.state.user.workflowEnable
    }
  },
  // 监控data中的数据变化
  watch: {
    businessKey(newValue, oldValue) {
      if (newValue !== oldValue) {
        if (this.workflowEnable) {
          newValue && this.initWorkFlow()
        }
      }
    }
  },
  // 生命周期 - 创建完成（可以访问当前this实例）
  created() {
    // console.log(this.businessKey)
    // this.businessKey && this.initWorkFlow()
  },
  // 生命周期 - 挂载完成（可以访问DOM元素）
  mounted() {
    if (this.type === 'todo') {
      this.activeName = '1'
    }
    console.log(this.businessKey)

    if (this.workflowEnable) {
      this.businessKey && this.initWorkFlow()
    }
  },
  // 方法集合
  methods: {
    handleChange(e) {
      if (e === '1') {
        this.auditData.auditMessage = '同意'
      } else {
        this.auditData.auditMessage = '不同意'
      }
    },
    getLabel(arr, value) {
      let str = ''
      arr.forEach(o => {
        if (o.value === value) {
          str = o.label
        }
      })
      return str
    },
    initWorkFlow() {
      const params = {
        businessKey: this.businessKey,
        mode: 'view',
        processKey: this.processKey,
        taskId: '',
        userId: window.sessionStorage.getItem('curUserId')
      }
      this.$commonGet('common', 'initWorkFlow', params).then(res => {
        if (res.code === 200) {
          console.log('workflow', res.result)
          this.radioArray = res.result.btnList
          console.log(this.radioArray.length, this.type === 'view')
          if (this.radioArray.length > 0 && this.type === 'todo') {
            this.openBtn = true
          }
          if (
            this.radioArray.length &&
            (this.radioArray[0].name === '通过' ||
              this.radioArray[0].name === '审批通过' ||
              this.radioArray[0].sequenceFlowName === 'yes' ||
              this.radioArray[0].sequenceFlowName === '是')
          ) {
            this.auditData.selfActive = this.radioArray[0]
            this.auditData.selfremark = '通过'
            this.auditData.choosePath = this.radioArray[0].expression
          }
          this.flowImg = res.result.img
          this.tableData = res.result.taskList
          this.taskId = res.result.taskId
          this.auditData.selecterName = res.result.selecterName
          if (this.type === 'todo' && res.result.btnList && res.result.btnList.length > 0) {
            this.activeName = '1'
          } else {
            this.activeName = '2'
          }
        }
      })
    },
    handleClick(tab, event) {},
    handleSelectChange(e) {
      console.log(e)
      // this.auditData.selecterName = e.selecterName
      this.auditData.choosePath = e.expression
      if (e.name.indexOf('通过') > 0) {
        this.auditData.selfremark = e.name
      }
      // if (e.sequenceFlowName === 'yes' || e.sequenceFlowName === '是') {
      //   this.auditData.selfremark = '通过'
      // }
      if (e.sequenceFlowName === 'no' || e.sequenceFlowName === '否') {
        this.auditData.selfremark = '不通过'
      } else {
        this.auditData.selfremark = '通过'
      }
    },
    handleCancel(callBack) {
      console.log('......')
      if (callBack) {
        callBack('您已经取消通过操作，您在第一个审批节点，请去审批界面继续发起审批')
      }
    },

    async handleSumitApprove(callBack) {
      console.log(callBack)
      this.$refs.ruleForm.validate(async valid => {
        if (valid) {
          const selectNode = this.$refs.myCascader && this.$refs.myCascader.getCheckedNodes()
          const toUserId = selectNode && selectNode[0].data.meta.valueId
          const params = {
            btnList: this.radioArray,
            businessKey: this.businessKey,
            choosePath: this.auditData.choosePath,
            message: this.auditData.selfremark,
            processKey: this.processKey,
            selecterName: this.auditData.selecterName,
            toUserId: toUserId,
            userId: window.sessionStorage.getItem('curUserId'),
            taskId: this.taskId
          }
          try {
            await this.$commonPut('workflow', 'saveWorkFlow', params).then(res => {
              this.$emit('hideDialog')
              if (res.code === 200) {
                // this.$message.success('处理成功')
                if (res.result.isEnd === 'noEnd') {
                  if (res.result.optTpe === 'reject') {
                    // 审批不通过
                    this.$emit('submitAudit', false, this.auditData.selfremark, this.auditData)
                  } else {
                    if (callBack) {
                      callBack()
                    } else {
                      console.log('返回页面')
                      this.$router.go(-1)
                      this.$store.dispatch('distoryTab', this.$route.fullPath)
                    }
                  }
                } else {
                  // 审批通过
                  this.$emit('submitAudit', true, this.auditData.selfremark, this.auditData)
                }
              }
            })
          } catch (error) {
            if (callBack) {
              callBack()
            }
            console.log(error)
          }
        }
      })
    },
    lastStep() {
      console.log('取消了')
      this.$emit('cancel')
      this.$router.go(-1)
      this.$store.dispatch('distoryTab', this.$route.fullPath)
    },
    submitTemp() {
      this.$refs.ruleForm.validate(async valid => {
        if (valid) {
          if (this.auditData.auditStatus === '1') {
            this.$emit('submitAudit', true, this.auditData.auditMessage, this.auditData)
          } else {
            this.$emit('submitAudit', false, this.auditData.auditMessage, this.auditData)
          }
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
//@import url(); 引入公共css类
::v-deep .headerClass {
  background: #fafafa !important;
  color: #000 !important;
  font-weight: 600 !important;
}
.operate {
  margin: 30px 0 0;
  text-align: center;
}
::v-deep .el-image-viewer__img {
  background: #fff;
}
</style>
