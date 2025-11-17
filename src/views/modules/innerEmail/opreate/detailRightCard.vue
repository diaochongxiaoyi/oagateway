<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 10:31:33
-->
<template>
  <div style="position: relative; top: -70px">
    <!-- <div class="padLand" @click="ifRightMenuShow">
      <div :class="[{ 'triangle-left': !rightMenuShow }, { 'triangle-right': rightMenuShow }]"></div>
    </div> -->
    <span class="title-wrapper--icon iconkg" @click="ifRightMenuShow">
      <i :class="[!rightMenuShow ? 'el-icon-arrow-left kgicon1' : 'el-icon-arrow-right kgicon2']" />
      <img src="../../../../icons/closeIcon.png" alt="" />
    </span>
    <div v-show="rightMenuShow" class="grid-content bg-purple">
      <card-title :show-point="true" class="card" :title="`最新意见（${viewList.length}条）`">
        <div class="cardBox">
          <div class="right-card">
            <!-- <div class="father"> -->
            <div v-for="(item, index) in viewList" :key="index" class="userName">
              <div><i class="el-icon-user-solid online"></i>{{ item.createByName }} {{ item.optionTime }}</div>
              <div style="padding: 5px; color: rgb(105 103 103); font-size: 12px">{{ item.content }}</div>
            </div>
            <div v-show="!viewList.length">暂无数据</div>
            <!-- </div> -->
          </div>
          <div v-show="viewList.length" class="checkAllStayle" @click="checkAll"><el-link type="primary">查看全部</el-link></div>
        </div>
      </card-title>
      <card-title :show-point="true" class="card" :title="`已阅人数（${readList.total}人）`">
        <div class="cardBox">
          <div class="right-card">
            <div
              v-for="(item, index) in readList.rows"
              v-show="readList.rows"
              :key="index"
              class="userName"
              @click="checkUser(item.receiveUserId)"
            >
              <i class="el-icon-user-solid online"></i>{{ item.receiveUserName }}
            </div>
            <div v-show="!readList.rows">暂无数据</div>
          </div>
          <div v-show="readList.rows && readList.rows.length" class="checkAllStayle" @click="checkAllUser(1)">
            <el-link type="primary">查看全部</el-link>
          </div>
        </div>
      </card-title>
      <card-title :show-point="true" class="card" :title="`未阅人数（${unReadList.total}人）`">
        <div class="cardBox">
          <div class="right-card">
            <div
              v-for="(item, index) in unReadList.rows"
              v-show="unReadList.rows"
              :key="index"
              class="userName"
              @click="checkUser(item.receiveUserId)"
            >
              <i class="el-icon-user-solid online"></i>{{ item.receiveUserName }}
            </div>
            <div v-show="!unReadList.rows">暂无数据</div>
          </div>
          <div v-show="unReadList.rows && unReadList.rows.length" class="checkAllStayle" @click="checkAllUser(0)">
            <el-link type="primary">查看全部</el-link>
          </div>
        </div>
      </card-title>
      <feedback-dialog :id="id" ref="feedbackDialog" :sender-id="senderId" type="right" @newViewList="newViewList"></feedback-dialog>
      <user-msg-dialog ref="userMsgDialog" :userid="userid"></user-msg-dialog>
    </div>
    <tr-table-dialog
      ref="tr-table-dialog"
      :title="readType ? '已阅人员清单' : '未阅人员清单'"
      :load-func="chooseLoadFunc"
      :columns="dialogOption.columns"
      :table="dialogOption.table"
      :form-data="dialogOption.formData"
      :form-items="dialogOption.formItems"
      :error-msg="dialogOption.errorMsg"
      @rest="dialogReset"
      @result="chooseResult"
    />
  </div>
</template>
<script>
import FeedbackDialog from './FeedbackDialog.vue'
import UserMsgDialog from './userMsgDialog.vue'
import CardTitle from '@/components/CardTitleNew'
import TrTableDialog from '@/components/TrTableDialog'
export default {
  name: 'detail-right-card',
  components: {
    CardTitle,
    TrTableDialog,
    FeedbackDialog,
    UserMsgDialog
  },
  props: {
    id: {
      type: Number,
      default: 0
    },
    senderId: {
      type: Number,
      default: 0
    },
    viewVisible: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isAdmin: this.$route.query.isAdmin || '',
      readType: null,
      viewList: [],
      dialogOption: {
        formData: {
          userName: ''
        },
        formItems: [
          {
            label: '姓名',
            prop: 'userName',
            bind: { placeholder: '请输入姓名' }
          },
          {
            label: '单位',
            prop: 'receiveDeptName',
            bind: { placeholder: '请输入单位' }
          }
        ],
        columns: [
          {
            label: '姓名',
            align: 'center',
            minWidth: 160,
            prop: 'receiveUserName',
            render: (text, row) => {
              return (
                <div onClick={event => this.checkUser(row.receiveUserId)} class="arrow">
                  <i class="el-icon-user-solid online"></i>
                  <span>{text}</span>
                </div>
              )
            }
          },
          {
            label: '单位',
            align: 'center',
            minWidth: 160,
            prop: 'receiveDeptName'
          }
        ],
        table: {
          firstColumn: {
            type: 'index',
            fixed: true,
            label: '序号',
            width: '60px'
          }
        },
        width: ''
      },
      userid: null,
      pageNum0: 1,
      pageSize: 30,
      pageNum1: 1,
      readList: {
        total: 0
      },
      unReadList: {
        total: 0
      },
      rightMenuShow: true
    }
  },

  watch: {
    id(val) {
      if (val) {
        this.newViewList()
        this.getUsersByRead(0)
        this.getUsersByRead(1)
      }
    }
  },
  mounted() {
    console.log(this.$route.query, 999)
  },
  methods: {
    dialogReset() {
      this.dialogOption.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
    },
    chooseResult() {
      this.$refs['tr-table-dialog'].cancel()
    },
    async chooseLoadFunc(pageNum, pageSize, params) {
      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...params })
      return resp
    },
    async doGetContractByPage(params) {
      const resp = await this.$commonGet('docexFile', 'getUsersByRead', {
        docexFileId: this.id,
        readState: this.readType,
        ...params
      })
      if (resp.code === 200 && resp.result) {
        return {
          rows: resp.result.rows,
          total: resp.result.total
        }
      } else {
        return {
          rows: [],
          total: 0
        }
      }
    },
    checkAll() {
      this.$refs.feedbackDialog.showDialog()
    },
    checkUser(val) {
      this.userid = val
      this.$refs.userMsgDialog.showDialog()
    },
    checkAllUser(val) {
      this.readType = val
      this.$refs['tr-table-dialog'].show('', true)
    },
    newViewList() {
      const apiName = this.isAdmin === 'admin' ? 'getAdminReplys' : 'getLateReplys'
      this.$commonGet('docexFileOpinion', apiName, { docexFileId: this.id }).then(res => {
        if (res.code === 200) {
          this.viewList = res.result
        }
      })
    },
    getUsersByRead(val) {
      this.loading = true
      const param = {
        docexFileId: this.id,
        readState: val,
        pageNum: val === 0 ? this.pageNum0 : this.pageNum1,
        pageSize: this.pageSize
      }
      this.$commonGet('docexFile', 'getUsersByRead', param).then(res => {
        if (res.code === 200 && res.result) {
          if (val === 0) {
            this.unReadList = res.result
          } else {
            this.readList = res.result
          }
        }
      })
    },
    ifRightMenuShow() {
      this.rightMenuShow = !this.rightMenuShow
    }
  }
}
</script>
<style scoped lang="scss">
.padLand {
  min-width: 16px;
  max-width: 16px;
  position: absolute;
  top: 50%;
  left: -20px;
  transform: translateY(-50%);
  height: 72px;
  padding: 2px 2px 2px 2px;
  margin: auto 0px;
  background-color: rgba(129, 211, 248, 0.18);
  box-sizing: border-box;
  &:hover {
    cursor: pointer;
  }
  .triangle-left {
    position: relative;
    width: 0;
    height: 0;
    border-top: 20px solid transparent;
    border-bottom: 20px solid transparent;
    border-right: 8px solid #bcbcbc; /* 将'#000'替换为你想要的颜色 */
    display: inline-block;
    left: 2px;
    top: 14px;
  }
  .triangle-right {
    position: relative;
    width: 0;
    height: 0;
    border-top: 20px solid transparent;
    border-bottom: 20px solid transparent;
    border-left: 8px solid #bcbcbc; /* 将'#000'替换为你想要的颜色 */
    display: inline-block;
    left: 2px;
    top: 14px;
  }
}
.bg-purple {
  width: 300px;
}
.cardBox {
  border: 1px solid #f1f1f1;
  border-top: none;
  // margin-top: -18px;
}
.right-card {
  position: relative; /* 设置为相对定位 */
  height: 170px;
  overflow-y: auto;
  border-top: none;
  padding: 10px;
  font-size: 13px;
}
.right-cardal {
  position: relative; /* 设置为相对定位 */
  height: 170px;
  border: 1px solid #f1f1f1;
  border-top: none;
  margin-top: -18px;
  padding: 10px;
  font-size: 13px;
}
.father {
  height: 135px;
  overflow: auto;
}
.checkAllStayle {
  color: #409eff;
  cursor: pointer;
  border-top: 1px solid #f1f1f1;
  text-align: center;
  padding: 5px 0;
}
.userName {
  display: inline-block;
  margin: 0 10px 10px 0;
  cursor: pointer;
}
.online {
  color: #1890ff;
}
::v-deep .card {
  border-bottom: 10px solid #f1f1f1 !important;
  border-left: 9px solid #f1f1f1 !important;
}
::v-deep .card-title {
  border: 1px solid #f1f1f1 !important;
  width: calc(100% - 3px);
}
.iconkg {
  position: absolute;
  top: 300px;
  z-index: 10;
  cursor: pointer;
  left: -22px;
  .kgicon1 {
    position: relative;
    color: #fff;
    top: 26px;
  }
  .kgicon2 {
    position: relative;
    right: -15px;
    color: #fff;
    top: -11px;
  }
}
</style>
