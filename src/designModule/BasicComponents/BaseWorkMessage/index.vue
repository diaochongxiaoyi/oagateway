<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-19 13:11:20
-->
<template>
  <div class="db-design-wrap">
    <!-- :border="this.config.customize.border" -->
    <div class="more">
      <span @click="handleJumpMore(activeName)">查看更多</span>
      <i class="el-icon-arrow-right" />
    </div>
    <el-tabs v-model="activeName" class="card">
      <el-tab-pane v-if="config.customize.todo" name="todo">
        <div slot="label" class="card-head">
          <div>
            <svg-icon name="18todo" />
            <span class="card-title">待办</span>
            <span v-if="todoCount" class="num-box">{{ todoCount }}</span>
          </div>
        </div>
        <div v-if="todoList && todoList.length > 0">
          <div v-for="item in todoList" :key="item.id" class="card-list">
            <div class="message-row">
              <div class="titleContainer">
                <div
                  :title="item.title"
                  :class="item.isRead == '1' ? 'content-title-disabled' : 'content-title'"
                  @click="handleJumpView(item, 'todo')"
                >
                  {{ item.title }}
                  <template v-if="item.doneByOther === '1'"><span style="color: #f64444">（已交由其他人处理）</span></template>
                </div>
              </div>
              <div class="flex">
                <div class="content-subtitle" style="width: 320px">
                  <span>发起人：{{ item.startByName }} 接收时间：{{ item.updateTime }}</span>
                </div>
                <div class="content-subtitle">
                  <span>所属系统： {{ getSysNameByID(item.sysId) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-else>
          <img src="../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
        </div>
      </el-tab-pane>
      <el-tab-pane v-if="config.customize.done" name="done">
        <div slot="label" class="card-head">
          <div>
            <svg-icon name="18todo" />
            <span class="card-title">已办</span>
            <!-- <span v-if="doneCount" class="num-box">{{ doneCount }}</span> -->
          </div>
        </div>
        <div v-if="doneList && doneList.length > 0">
          <div v-for="item in doneList" :key="item.id" class="card-list">
            <div class="message-row">
              <div class="titleContainer">
                <div
                  :title="item.title"
                  :class="item.isRead == '1' ? 'content-title-disabled' : 'content-title'"
                  @click="handleJumpView(item, 'done')"
                >
                  {{ item.title }}
                  <template v-if="item.doneByOther === '1'"><span style="color: #f64444">（已交由其他人处理）</span></template>
                </div>
              </div>
              <div class="flex">
                <div class="content-subtitle" style="width: 320px">
                  <span>发起人：{{ item.startByName }} 处理时间：{{ item.updateTime }}</span>
                </div>
                <div class="content-subtitle">
                  <span>所属系统： {{ getSysNameByID(item.sysId) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-else>
          <img src="../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
        </div>
      </el-tab-pane>
      <el-tab-pane v-if="config.customize.message" name="message">
        <div slot="label" class="card-head">
          <div>
            <svg-icon name="18todo" />
            <span class="card-title">消息</span>
            <span v-if="messageCount" class="num-box">{{ messageCount }}</span>
          </div>
        </div>
        <div v-if="messageList && messageList.length > 0">
          <div v-for="item in messageList" :key="item.id" class="card-list">
            <div class="message-row">
              <div class="titleContainer">
                <div
                  :title="item.title"
                  :class="item.isRead == '1' ? 'content-title-disabled' : 'content-title'"
                  @click="handleJumpView(item, 'message')"
                >
                  {{ item.title }}
                </div>
              </div>
              <div class="flex">
                <div class="content-subtitle" style="width: 320px">
                  <span>发起人：{{ item.createByName }} 发布时间：{{ item.createTime }}</span>
                </div>
                <div class="content-subtitle">
                  <span>所属系统： {{ getSysNameByID(item.sysId) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-else>
          <img src="../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
        </div>
      </el-tab-pane>
      <el-tab-pane v-if="config.customize.notice" name="notice">
        <div slot="label" class="card-head">
          <div>
            <svg-icon name="18todo" />
            <span class="card-title">公告</span>
            <span v-if="noticeCount" class="num-box">{{ noticeCount }}</span>
          </div>
        </div>
        <div v-if="noticeList && noticeList.length > 0">
          <div v-for="item in noticeList" :key="item.id" class="card-list">
            <div class="message-row">
              <div class="titleContainer">
                <div
                  :title="item.name"
                  :class="item.isRead == '1' ? 'content-title-disabled' : 'content-title'"
                  style="cursor: pointer"
                  @click="handleJumpAnnounceList(item)"
                >
                  {{ getTitleAndNo(item) }}
                </div>
              </div>
              <div class="flex">
                <div class="content-subtitle" style="width: 320px">
                  <span>发起人：{{ item.releaserName }} 发布时间：{{ getFormattedTime(item.releaseDate) }}</span>
                </div>
                <div class="content-subtitle">
                  <span>所属系统： {{ getSysNameByID(item.sysId) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-else>
          <img src="../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
        </div>
      </el-tab-pane>
    </el-tabs>
    <el-dialog :visible.sync="dialogVisible" append-to-body :close-on-click-modal="false" show-close>
      <todo-message v-if="dialogVisible && activeName === 'todo'"></todo-message>
      <done-message v-if="dialogVisible && activeName === 'done'"></done-message>
      <message-message v-if="dialogVisible && activeName === 'message'"></message-message>
      <notice-message v-if="dialogVisible && activeName === 'notice'"></notice-message>
    </el-dialog>
    <schedule-detail ref="scheduleDetail" :edit-flag="false" />
  </div>
</template>
<script>
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import scheduleDetail from '@/views/modules/scheduleManagement/scheduleDetail.vue'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
import todoMessage from './todo-message'
import doneMessage from './done-message'
import messageMessage from './message-message'
import noticeMessage from './notice-message'
import SvgIcon from '@/designModule/SvgIcon'
import dayjs from 'dayjs'
export default {
  name: 'index',
  components: {
    todoMessage,
    SvgIcon,
    doneMessage,
    messageMessage,
    noticeMessage,
    scheduleDetail
  },
  mixins: [paramsMixins, commonMixins, linkageMixins],
  props: {
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      dialogVisible: false,
      todoCount: 0,
      doneCount: 0,
      messageCount: 0,
      noticeCount: 0,
      messageList: [],
      todoList: [],
      doneList: [],
      noticeList: [],
      timer: null,
      allSys: [],
      activeName: ''
    }
  },
  watch: {},
  created() {},
  mounted() {
    this.init()
    // this.timer = setInterval(() => {
    //   this.getData()
    // }, this.config.customize.interval * 1000)
  },
  // beforeDestroy() {
  //   clearInterval(this.timer)
  //   this.timer = null
  // },
  methods: {
    async init() {
      await this.getAllSys()
      await this.getData()
    },
    getSysNameByID(id) {
      const sysInfo = this.allSys.filter(o => {
        return o.id === id
      })
      if (sysInfo.length > 0) {
        return sysInfo[0].sysname
      } else return ''
    },
    // 获取全部系统
    async getAllSys() {
      this.$commonGet('base', 'getAllSys').then(res => {
        res.result.map(item => {
          item.id = String(item.id)
        })
        this.allSys = res.result
      })
    },
    fixUrl(url) {
      if (url[0] !== '/') {
        return '/' + url
      } else return url
    },
    getTitleAndNo(item) {
      const announcementNo = item.announcementNo ? item.announcementNo : ''
      return `${item.name} (编号：${announcementNo})`
    },
    getFormattedTime(time) {
      return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
    },
    async getData() {
      this.getTodoList()
      this.getDoneList()
      this.getMessageList()
      this.getNoticeList()
      this.$nextTick(() => {
        this.activeName = this.config.customize.todo
          ? 'todo'
          : this.config.customize.done
          ? 'done'
          : this.config.customize.message
          ? 'message'
          : this.config.customize.notice
          ? 'notice'
          : ''
      })
    },
    handleJumpMore(key) {
      switch (key) {
        case 'todo':
          this.$router.push('/collaborative-approval/todo-list')
          break
        case 'done':
          this.$router.push('/collaborative-approval/done-list')
          break
        case 'message':
          this.dialogVisible = true
          break
        // 通知公告
        case 'notice':
          this.dialogVisible = true
          break
      }
    },
    getTodoList() {
      // sysId后续需删除
      // const sysId = this.$store.state.user.systemId
      this.$commonGet('notice', 'todoDetail', { pageNum: 1, pageSize: 7 }).then(res => {
        // console.log(res.result)
        this.todoCount = res.result && res.result.total
        this.todoList = res.result && res.result.records
      })
    },
    getDoneList() {
      // sysId后续需删除
      // const sysId = this.$store.state.user.systemId
      this.$commonGet('notice', 'doneDetail', { pageNum: 1, pageSize: 7, uniqueBusinessIdFlag: true }).then(res => {
        // console.log(res.result)
        this.doneCount = res.result && res.result.total
        this.doneList = res.result && res.result.records
      })
    },
    getNoticeList() {
      this.$commonGet('notice', 'notice', { pageNum: 1, pageSize: 7 }).then(res => {
        console.log('result = ', res.result.records)
        // this.noticeCount = res.result && res.result.total
        this.noticeList = res.result && res.result.records
      })
      this.$commonGet('notice', 'notice', { pageNum: 1, pageSize: 100000 }).then(res => {
        console.log('result = ', res.result.records)
        this.noticeCount = res.result && res.result.records ? res.result.records.filter(item => item.isRead === '0').length : 0
        // this.noticeList = res.result && res.result.records
      })
    },
    getMessageList() {
      // const sysId = this.$store.state.user.systemId
      this.$commonGet('notice', 'messageDetail', { pageNum: 1, pageSize: 7 }).then(res => {
        // console.log(res.result)
        // this.messageCount = res.result && res.result.total
        this.messageList = res.result && res.result.records
      })
      this.$commonGet('notice', 'messageDetail', { pageNum: 1, pageSize: 100000 }).then(res => {
        // console.log(res.result)
        this.messageCount = res.result && res.result.records ? res.result.records.filter(item => item.isRead === '0').length : 0
        // this.messageList = res.result && res.result.records
      })
    },
    // todo,done,message都从这里跳转
    async handleJumpView(item, type) {
      // 因为有些页面详情页和审批页是公用的需要加上operateType=approve标识
      const sysInfo = this.allSys.filter(o => {
        return Number(o.id) === Number(item.sysId)
      })
      // if (sysInfo.length > 0) {
      const targetSys = sysInfo[0]
      // 李恒说消息公告跳转要调已读未读接口
      if (this.config.customize.message && item.isRead != '1') {
        this.$commonGet('common', 'updateNoticeMessageRead', { id: item.id }).then(res => {})
      }
      // 催办消息处理
      if (item.messageType === 'workflow_expedite') {
        // 查询跳转的页面
        const params = {
          businessId: item.businessId,
          businessType: item.businessType
        }
        const resp = await this.$commonGet('notice', 'getExpediteUrl', params)
        if (resp.code === 200 && resp.result) {
          item.businessUrl = resp.result.businessUrl
          item.businessParams = resp.result.businessParams
        }
      }
      // 日程管理不跳转页面 打开弹框
      if (item.messageType === 'scheduleNotice') {
        this.$refs.scheduleDetail.showDialogById(item.businessId)
        return
      }
      // TODO:特殊处理数字化办公平台的跳转
      if (targetSys && targetSys.syscode === 'oaGateway') {
        if (item.businessUrl.includes('/innerNotice')) {
          this.$router.push(item.businessUrl + (item.businessUrl.includes('?') ? '&' : '?') + 'id=' + item.businessId)
          return
        } else if (item.businessType === 'OA_SURVEY_TYPE' && item.businessUrl === '') {
          this.$message.warning('请使用移动端参与问卷填报')
          return
        } else if (item.businessUrl.includes('/workflow-instance/detail')) {
          this.$router.push('/workflow-instance/doneDetail' + (item.businessUrl.includes('?') ? '&' : '?') + item.businessParams)
          return
        } else {
          this.$router.push(item.businessUrl + (item.businessUrl.includes('?') ? '&' : '?') + item.businessParams)
          return
        }
      }

      if (targetSys && targetSys.syscode === 'partyConstructionSystem') {
        if (!item.businessUrl) {
          return
        }
        const businessUrl = encodeURIComponent(item.businessUrl)
        const _ip = sysInfo[0].entry
        const _url =
          _ip +
          `/loading?title=${item.title}&ext1=${item.ext1}&ext2=${item.ext2}&ext4=${item.ext4}&businessUrl=${businessUrl}&type=${type}&from=oa`

        window.open(_url, '_blank')
      } else {
        const link =
          sysInfo[0].entry +
          item.businessUrl +
          (item.businessUrl.includes('?') ? '&' : '?') +
          item.businessParams +
          '&operateType=approve&menuCode=' +
          this.$route.query.code
        window.open(link, '_blank')
      }
    },
    // 通知公告跳转
    handleJumpAnnounceList(item) {
      const sysInfo = this.allSys.filter(o => {
        return o.id === item.sysId
      })
      if (this.config.customize.notice) {
        this.$commonGet('common', 'updateNoticeAnnouncementRead', { id: item.id }).then(res => {
          this.$router.push({
            path: this.fixUrl(item.businessUrl) + (item.businessUrl.includes('?') ? '&' : '?') + item.businessParams
          })
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
::v-deep .el-dialog {
  width: 80%;
}
::v-deep .el-dialog__body {
  padding: 10px 20px;
  color: #606266;
  font-size: 14px;
  word-break: break-all;
}
::v-deep .el-dialog__header {
  // display: none;
  height: 0;
  padding: 0 !important;
}
.more {
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #999999;
  line-height: 14px;
  cursor: pointer;
  width: 100%;
  display: flex;
  justify-content: flex-end;
  position: absolute;
  top: 40px;
  z-index: 2;
}
.card {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 20px;
  background: #fff;
  margin-bottom: 15px;
  box-sizing: border-box;
  position: relative;
  .card-head {
    line-height: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 20px;
    border-bottom: 1px solid #e9e9e9;
  }

  .card-title {
    display: inline-block;
    font-size: 16px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 16px;
    margin: 0 8px;
  }

  .card-content {
    flex: 1;
    overflow: hidden;

    &:hover {
      overflow-y: auto;
    }
  }

  .num-box {
    display: inline-block;
    background: #409eff;
    border-radius: 10px;
    padding: 2px 10px;
    color: #fff;
    font-size: 14px;
  }

  .card-list {
    padding: 15px 0;
    border-bottom: 1px solid #e9e9e9;
  }

  .card-list:last-child {
    border: none;
    padding-bottom: 0;
  }

  .card-flex-list {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 25px;
  }

  .card-table-list {
    height: 22px;
    padding: 4px 0;
    margin-top: 25px;
    box-sizing: border-box;
  }

  .hint {
    display: inline-block;
    width: 56px;
    height: 22px;
    line-height: 22px;
    text-align: center;
    background: #f5f5f5;
    border-radius: 2px;
    font-size: 10px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #999;
    margin-right: 10px;
  }

  .content-title {
    cursor: pointer;
    font-size: 14px;
    font-weight: 800;
    height: 18px;
    font-family: PingFangSC-Regular, PingFang SC;
    color: #333;
    line-height: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    &:hover {
      cursor: pointer;
      color: #409eff;
    }
  }

  .content-title-disabled {
    cursor: pointer;
    font-size: 14px;
    height: 18px;
    font-family: PingFangSC-Regular, PingFang SC;
    color: #333;
    line-height: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .message-row {
    // display: grid;
    // grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    // grid-auto-rows: minmax(20px, auto);
    // grid-auto-flow: dense;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .content-subtitle {
    display: flex;
    flex-direction: row;
    //justify-content: space-between;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #999999;
    line-height: 18px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    span {
      display: inline-block;
      //margin-top: 10px;
      //margin-right: 40px;
    }
  }
}
.empty_icon {
  width: 130px;
  height: 122px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin-top: 20px;
}
.flex {
  display: flex;
}
.titleContainer {
  min-width: 400px;
  max-width: 1300px;
}
</style>
