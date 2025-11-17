<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-15 14:46:28
-->
<template>
  <div ref="content">
    <div>
      <div class="top-title">
        <span class="span-title">知识详情</span>
        <div class="btnList">
          <el-button v-if="btnId" @click="backRoute">返回</el-button>
        </div>
      </div>
      <div style="padding: 20px 20px 0 0">
        <el-button
          v-if="topRightShow && textData && textData.shareFlag"
          type="text"
          style="float: right"
          icon="el-icon-share"
          @click="$refs.userChoiceShare.clickSelect()"
          >分享</el-button
        >
        <el-button v-if="topRightShow && !ifCollect" type="text" style="float: right" icon="el-icon-star-off" @click="favor()"
          >收藏</el-button
        >
        <el-button v-if="topRightShow && ifCollect" type="text" style="float: right" icon="el-icon-star-on" @click="cancelFavor()"
          >取消收藏</el-button
        >
      </div>
    </div>
    <div style="width: 100%; flex: 1">
      <main-text
        ref="mainText"
        :text-data="textData"
        :main-text-attach="mainTextAttach"
        :onlyoffice-show="onlyofficeShow"
        @empty="empty()"
      ></main-text>
      <bottom-attachment
        :file-attach-list="fileAttachList"
        :immediately-display-list="mainTextAttach"
        :onlyoffice-show="!onlyofficeShow"
        :download-flag="downloadFlag"
      ></bottom-attachment>
      <about-history v-if="bottomAttachmentShow" :text-data="textData" :view-type="viewType"></about-history>
    </div>
    <base-mut-user-choice-knowledge
      ref="userChoiceShare"
      v-model="userList"
      multiple
      :org-id="1"
      style="margin: 0"
      @loadTree="getOrganList"
      @selectData="setUser"
    ></base-mut-user-choice-knowledge>
  </div>
</template>
<script>
import MainText from './compoent/mainText.vue'
import BottomAttachment from './compoent/bottomAttachment.vue'
import aboutHistory from './compoent/aboutHistory.vue'
import BaseMutUserChoiceKnowledge from '@/views/modules/knowledge-center/compoent/shareUserChoiceKnowledge.vue'
export default {
  name: 'knowledge-view',
  components: {
    MainText,
    BottomAttachment,
    aboutHistory,
    BaseMutUserChoiceKnowledge
  },

  data() {
    return {
      cardTitleName: '获取到事项名称',
      id: this.$route.query.id,
      orgList: null,
      userList: [],
      viewType: this.$route.query.type ? this.$route.query.type : 'preview',
      ifCollect: false,
      rightMenuShow: true,
      mainTextAttach: null,
      fileAttachList: [],
      onlyofficeShow: true,
      newOption: [],
      readData: [],
      unreadData: [],
      activeBtn: 0,
      textData: {},
      btnData: [],
      downloadFlag: false,
      btnId: [this.$route.query.id],
      btnDocexId: this.$route.query.docexFileId ? [this.$route.query.docexFileId] : null,
      type: this.$route.query.type ? this.$route.query.type : 0
    }
  },
  computed: {
    topRightShow() {
      if (this.$route.query.type && this.$route.query.type == 'view') return true
      else return false
    },
    bottomAttachmentShow() {
      if (
        this.$route.query.type &&
        ((this.$route.query.type == 'details' &&
          (!this.$route.query.tab ||
            (this.$route.query.tab && (this.$route.query.tab == 'mySubmit' || this.$route.query.tab == 'myDraft')))) ||
          this.$route.query.type == 'historyDetail')
      )
        return true
      else return false
    }
  },
  mounted() {
    debugger
    console.log(this.$refs.content)
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs['content'])

    this.getOrganList()
    if (this.id) {
      this.loadData()
    }
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs.content)
  },
  methods: {
    init() {
      this.activeBtn = this.type
      this.getOrganList()
      this.loadData()
      //获取详细信息
      const res = {
        title: '',
        author: '',
        date: '',
        content: '',
        ifMade: true,
        ifEnd: false
      }
    },
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          console.log(res)
          if (res.code === 200) {
            this.orgList = res?.result?.organList ?? []
          }
        })
      }
    },
    setUser(val) {
      this.$nextTick(() => {
        const params = {
          knowledgeId: this.id,
          userIdList: this.userList,
          userNameList: val.map(i => i.name).join(',')
        }
        this.$commonPost('knowledge', 'share', params).then(res => {
          console.log(res)
          if (res.code === 200) {
            this.$message.success('分享成功')
          }
        })
      })
    },
    loadData() {
      this.$commonGet('knowledge', 'knowledgeGetOneById', { id: this.id }).then(res => {
        if (res.code == 200) {
          if (res.result) {
            // this.cardTitleName = `${res.result.title}(发布人：${res.result.senderName} 发布时间：${res.result.sendTime})`
            this.textData = res.result
            this.ifCollect = res?.result?.favorFlag ?? false
            this.downloadFlag = res?.result?.downloadFlag ? true : false
            if (this.textData.immediatelyDisplayList && this.textData.immediatelyDisplayList.length)
              this.mainTextAttachView(this.textData.immediatelyDisplayList[0])
            if (this.textData.fileAttachList && this.textData.fileAttachList.length) this.fileAttachList = this.textData.fileAttachList
            else this.fileAttachList = []
            if (this.textData.inheritFlag) {
              this.$commonGet('knowledge', 'catalogyGetOneById', { id: this.textData.catalogyId }).then(resType => {
                if (resType.code == 200) {
                  this.textData.viewType = resType.result?.viewType ?? 0
                  this.textData.viewUserIdList = resType.result?.viewUserIdList ?? []
                  this.textData.viewUserNameList = resType.result?.viewUserNameList ?? []
                  this.textData.viewOrgIdList = resType.result?.viewOrgIdList ?? []
                  this.textData.viewOrgNameList = resType.result?.viewOrgNameList ?? []
                  this.textData.operateTypeList = resType.result?.operateTypeList ?? []
                }
              })
            }
            if (this.textData.state == 'published') this.$commonGet('knowledge', 'read', { id: this.id })
          }
        }
      })
    },
    appendToClass(val) {
      const params = {
        labelId: val,
        type: this.$route.query.type == 0 ? 'start' : 'agent'
      }
      if (this.$route.query.type == 1) {
        params.docexFileDetailIdList = [this.$route.query.id]
      } else {
        params.docexFileIdList = [this.$route.query.id]
      }
      this.$commonPost('email', 'appendMailsToLabel', params).then(res => {
        if (res.code == 200) {
          console.log(res)
          this.$message.success('添加分类成功')
          this.$nextTick(() => {
            this.$refs.opreateBtnList.addToClass = null
          })
        }
      })
    },
    ifRightMenuShow() {
      this.rightMenuShow = !this.rightMenuShow
    },
    mainTextAttachView(val) {
      this.mainTextAttach = val
      this.$refs.mainText.previewFile(val)
    },
    onlyofficeShowChange(val) {
      this.onlyofficeShow = val
    },
    empty() {
      setTimeout(() => {
        document.getElementById('mainText').click()
      }, 1000)
    },
    empty2() {
      console.log('empty2')
    },
    backRoute() {
      if (this.$route.query.tab) {
        this.$router.push({
          path: '/knowledgeCenter/myKnowledge',
          query: {
            tab: this.$route.query.tab
          }
        })
      } else {
        this.$router.go(-1)
      }
    },
    favor() {
      if (this.id) {
        this.$commonPost('knowledge', 'favor', [this.id]).then(res => {
          if (res.code == 200) {
            this.$message.success('收藏成功')
            this.ifCollect = true
            // this.loadData()
          }
        })
      } else {
        this.$message.warning('未获取到当前知识Id')
      }
    },
    cancelFavor() {
      if (this.id) {
        this.$commonPost('knowledge', 'cancelFavor', [this.id]).then(res => {
          if (res.code == 200) {
            this.$message.success('取消收藏成功')
            this.ifCollect = false
            // this.loadData()
          }
        })
      } else {
        this.$message.warning('未获取到当前知识Id')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 48px - 52px);
  .padLand {
    min-width: 16px;
    max-width: 16px;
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
}
.top-title {
  position: relative;
  display: flex;
  .span-title {
    flex: 1;
  }
  .btnList {
    position: absolute;
    right: 25px;
    top: 50%;
    transform: translateY(-50%);
    margin-bottom: 0;
    display: flex;
    gap: 10px;
  }
}
</style>
