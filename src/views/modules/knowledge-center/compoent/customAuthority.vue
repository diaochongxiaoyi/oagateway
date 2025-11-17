<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-21 15:25:33
-->
<template>
  <div class="container">
    <el-dialog title="自定义权限" :visible.sync="dialogVisible" width="80%" :before-close="handleClose">
      <div class="containerItem operateTypeList">
        <div style="width: 100%">
          <!-- <el-radio v-model="customAuthority.userAuthority" label="all">所有人员</el-radio>
          <el-radio v-model="customAuthority.userAuthority" label="some">部分人员</el-radio> -->
          <el-form ref="newAuthForm" :model="someUser">
            <div class="authFormDiv">
              <span>查看权限：</span>
              <el-select v-model="customAuthority.userAuthority">
                <el-option label="所有人员" value="all" :disabled="catalogyDetails.viewType ? true : false"> </el-option>
                <el-option label="部分人员" value="some"> </el-option>
              </el-select>
              <el-form-item ref="depList" prop="depList" style="flex: 1">
                <div style="margin-bottom: 10px 0; display: flex; align-items: center; gap: 10px">
                  指定部门<base-organization-choice-email
                    :id="$store.state.user.buss_organ_id"
                    v-model="someUser.depList"
                    :disabled="customAuthority.userAuthority == 'all'"
                    style="flex: 1; height: 28px"
                    :organ-id-list="organIdList"
                    :if-able-choice="catalogyDetails.viewType ? true : false"
                    :able-choice="ableChoiceList"
                    :org-id="$store.state.user.buss_organ_id"
                    multiple
                    @getOrgInfo="setDept"
                  ></base-organization-choice-email>
                </div>
              </el-form-item>
              <el-form-item ref="userList" prop="userList" style="flex: 1">
                <div style="margin-bottom: 10px 0; display: flex; align-items: center; gap: 10px">
                  指定人员
                  <base-mut-user-choice-email
                    v-model="someUser.userList"
                    multiple
                    :org-id="$store.state.user.buss_organ_id"
                    :disabled="customAuthority.userAuthority == 'all'"
                    :if-able-choice="catalogyDetails.viewType ? true : false"
                    :able-choice-user="catalogyDetails.viewUserIdList ? catalogyDetails.viewUserIdList.split(',').map(i => Number(i)) : []"
                    :able-choice-dep="ableChoiceList"
                    style="margin: 0; flex: 1"
                    @loadTree="getOrganList"
                    @selectData="setUser"
                  ></base-mut-user-choice-email>
                </div>
              </el-form-item>
            </div>
          </el-form>
        </div>
      </div>
      <div class="containerItem operateTypeList">
        操作控制：
        <el-checkbox-group v-model="customAuthority.operateTypeList" style="margin-left: 10px">
          <el-checkbox label="download" :disabled="isDisabled('download')">可下载</el-checkbox>
          <el-checkbox label="share" :disabled="isDisabled('share')">可分享</el-checkbox>
          <el-checkbox label="borrow" :disabled="isDisabled('borrow')">可借阅</el-checkbox>
        </el-checkbox-group>
      </div>

      <!-- <div class="containerItem">
        目录借阅权限： <el-radio v-model="customAuthority.catalogueLoanAuthority" label="can">可借阅</el-radio>
        <el-radio v-model="customAuthority.catalogueLoanAuthority" label="not">不可借阅</el-radio>
      </div> -->
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import BaseMutUserChoiceEmail from '@/components/BaseMutUserChoiceKnowledgeAuth.vue'
import BaseOrganizationChoiceEmail from '@/components/BaseOrganizationChoiceKnowledgeAuth.vue'
export default {
  name: 'custom-authority',
  components: {
    BaseMutUserChoiceEmail,
    BaseOrganizationChoiceEmail
  },
  props: {
    settingAuthority: {
      type: Object,
      default: () => {},
      require: true
    },
    catalogyDetails: {
      type: Object,
      default: () => null,
      require: true
    }
  },
  data() {
    const validateFutureUser = (rule, value, callback) => {
      console.log(rule, value, this.$store.getters.userId)
      if (!value) {
        callback(new Error('指定部门为空时指定人员为必填'))
      } else {
        callback()
      }
    }
    return {
      dialogVisible: false,
      someUser: {
        depList: [],
        userList: ''
      },
      userNameList: '',
      deptNameList: '',
      deptorgIsnList: '',
      ableChoiceList: [],
      receiveUserNos: '',
      orgList: null,
      organIdList: null,
      customAuthority: {
        operateTypeList: [],
        userAuthority: ''
      },
      rules2: {
        // userList: [{ required: true, message: '部门为空时用户为必填', validator: validateFutureUser }],
        userList: [{ validator: validateFutureUser }],
        depList: [{ required: true, message: '指定人员为空时指定部门为必填', type: 'array' }]
      }
    }
  },
  computed: {
    abledCheck() {
      return this?.catalogyDetails?.operateTypeList ?? ['download', 'share', 'borrow']
    }
  },
  watch: {
    settingAuthority: {
      handler(val) {
        this.customAuthority.userAuthority = val.viewType === 0 ? 'all' : 'some'
        this.customAuthority.operateTypeList = val.operateTypeList ? val.operateTypeList : []
        this.customAuthority.userList = val.userList ? val.userList : []
        this.customAuthority.depList = val.depList ? val.depList : []
        this.someUser.depList = val.viewOrgIdList
        this.someUser.userList = val.viewUserIdList
        this.ableChoiceList = val.viewOrgIdList
      },
      immediate: true,
      deep: true
    },
    catalogyDetails: {
      handler(val) {
        if (this.settingAuthority.inheritFlag) {
          this.customAuthority.userAuthority = val.viewType === 0 ? 'all' : 'some'
          this.customAuthority.operateTypeList = val.operateTypeList ? val.operateTypeList : []
          this.customAuthority.userList = val.userList ? val.userList : []
          this.customAuthority.depList = val.depList ? val.depList : []
          this.someUser.depList = val.viewOrgIdList
          this.someUser.userList = val.viewUserIdList
        }
        this.ableChoiceList = val.viewOrgIdList
      },
      immediate: true,
      deep: true
    },
    //切换目录后取消已设置的权限
    'customAuthority.userAuthority': {
      handler(val) {
        if (val === 'all') {
          this.someUser.depList = []
          this.someUser.userList = ''
          this.customAuthority.userList = ''
          this.customAuthority.depList = []
          this.$nextTick(() => {
            this.$refs.depList.clearValidate()
            this.$refs.userList.clearValidate()
          })
        }
      }
    },

    'someUser.userList': {
      handler(newValue, oldValue) {
        if (newValue && newValue !== '') {
          this.$nextTick(() => {
            this.$refs.depList.clearValidate()
          })
        }
      }
    },
    'someUser.depList': {
      handler(newValue, oldValue) {
        console.log(newValue, 9999)
        if (Array.isArray(newValue) && newValue.length > 0) {
          this.$nextTick(() => {
            this.$refs.userList.clearValidate()
          })
        }
      }
    }
  },
  created() {
    this.getOrganList()
  },

  methods: {
    open() {
      this.dialogVisible = true
    },
    handleClose(done) {
      // this.clear()
      done()
    },
    isDisabled(val) {
      if (this.abledCheck && Array.isArray(this.abledCheck) && this.abledCheck.length && this.abledCheck.includes(val)) {
        return false
      } else return true
    },
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          console.log(res)
          if (res.code === 200) {
            this.orgList = res?.result?.organList ?? []
            this.organIdList = res?.result?.organIdList ?? []
          }
        })
      }
    },
    setUser(val) {
      // this.userList = val
      // this.userList=val.map(i => i.username).join(',')
      if (val) {
        this.userNameList = val.map(i => i.name).join(',')
        this.receiveUserNos = val.map(i => i.username).join(',')
      } else {
        this.userNameList = val.map(i => i.name).join(',')
        this.receiveUserNos = val.map(i => i.username).join(',')
      }
    },
    setDept(val) {
      this.deptNameList = val.map(i => i.snameL2)
      this.deptorgIsnList = val.map(i => i.slongnumber)
    },
    submit() {
      this.$nextTick(function () {
        this.$refs['newAuthForm'].validate(valid => {
          if (valid) {
            if (
              this.customAuthority.userAuthority === 'some' &&
              this.someUser &&
              (!this.someUser.userList || !this.someUser.userList.length) &&
              (!this.someUser.depList || !this.someUser.depList.length)
            ) {
              this.$message.warning('部分人员情况下,部门和人员不能都为空')
              return
            }
            this.dialogVisible = false
            const data = JSON.parse(JSON.stringify(this.customAuthority))
            data.viewType = data.userAuthority == 'all' ? 0 : 1
            if (data.userAuthority == 'some') {
              data.viewUserIdList = this.someUser.userList
              data.viewOrgIdList = this.someUser.depList
              data.viewUserNameList = this.userNameList
              data.viewOrgNameList = this.deptNameList
              data.viewOrgIsnList = this.deptorgIsnList
            }
            this.$emit('getAuthority', data)
          } else {
            this.$message.warning('校验不通过')
            return false
          }
        })
      })
    },
    clear() {
      this.someUser = {
        depList: [],
        userList: ''
      }
      this.userNameList = ''
      this.deptNameList = ''
      this.deptorgIsnList = ''
      this.receiveUserNos = ''
      this.$nextTick(() => {
        this.$refs['newAuthForm'].clearValidate()
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  margin: 10px 15px;
  .containerItem {
    margin: 10px 0;
    .authFormDiv {
      display: flex;
      gap: 10px;
      margin-bottom: 10px;
      align-items: center;
    }
    ::v-deep.el-form-item {
      margin-bottom: 0px !important;
      .el-form-item__content {
        line-height: 26px;
      }
    }
  }
}
.operateTypeList {
  display: flex;
  align-items: center;
}
</style>
