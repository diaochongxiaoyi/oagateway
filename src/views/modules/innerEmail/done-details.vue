<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-15 14:46:28
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title"> {{ cardTitleName }}</span>
    </div>
    <div>
      <opreate-btn-list
        ref="opreateBtnList"
        class="padding20"
        :docx-id="textData.docexFileId || textData.id * 1"
        :sender-id="textData.senderId"
        :btn-data="btnData[activeBtn]"
        :btn-id="btnId"
        :tab-type="type === '0' ? 'done' : 'todo'"
        :btn-docex-id="btnDocexId"
        :is-add-to-class="true"
        :item-data="{ ...textData, handleType: $route.query.type ? $route.query.type : 0 }"
        @appendToClass="appendToClass"
      ></opreate-btn-list>
      <div id="mainText" style="display: flex" @click="empty2()">
        <div style="width: 80%; flex: 1">
          <main-text
            ref="mainText"
            :text-data="textData"
            :main-text-attach="mainTextAttach"
            :onlyoffice-show="onlyofficeShow"
            @empty="empty()"
          ></main-text>
          <bottom-attachment
            :id="textData.docexFileId || textData.id"
            :title="textData.title ? textData.title : ''"
            :onlyoffice-show="!onlyofficeShow"
            @ImmediatelyDisplayFile="mainTextAttachView"
          ></bottom-attachment>
        </div>
        <detail-right-card
          :id="textData.docexFileId || textData.id"
          ref="detail-right-card"
          :sender-id="textData.senderId"
        ></detail-right-card>
      </div>
    </div>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle.vue'
import OpreateBtnList from './opreate/opreateBtnList.vue'
import detailRightCard from './opreate/detailRightCard.vue'
import MainText from './opreate/mainText.vue'
import BottomAttachment from './opreate/bottomAttachment.vue'
export default {
  name: 'done-details',
  components: {
    CardTitle,
    OpreateBtnList,
    detailRightCard,
    MainText,
    BottomAttachment
  },

  data() {
    return {
      cardTitleName: '获取到事项名称',
      id: this.$route.query.id,
      rightMenuShow: true,
      mainTextAttach: {},
      onlyofficeShow: true,
      newOption: [],
      readData: [],
      unreadData: [],
      activeBtn: 0,
      textData: {},
      btnData: [],
      btnId: [this.$route.query.id],
      btnDocexId: this.$route.query.docexFileId ? [this.$route.query.docexFileId] : null,
      type: this.$route.query.type ? this.$route.query.type : 0
    }
  },
  watch: {
    textData(val) {
      if (val) {
        console.log(val.concernFlag, 12)
        this.btnData = [
          [
            { btnName: '加签', btnCode: 'to-add', btnHidden: !val.additionFlag || val.status === 3 },
            { btnName: '转发', btnCode: 'to-forward', btnHidden: !val.transpondFlag },
            { btnName: '取回', btnCode: 'to-getback', btnHidden: val.status === 3 },
            { btnName: '结束', btnCode: 'to-end', btnHidden: val.status === 3 },
            { btnName: '提醒', btnCode: 'to-alert', btnHidden: val.status === 3 },
            { btnName: '转入流程', btnCode: 'to-flow' },
            { btnName: '转公告', btnCode: 'to-notice' },
            { btnName: '存档', btnCode: 'to-save' },
            { btnName: val.favorFlag ? '取消收藏' : '收藏', btnCode: val.favorFlag ? 'to-endCollect' : 'to-collect' },
            {
              btnName: val.concernFlag ? '取消关注' : '关注回复',
              btnCode: val.concernFlag ? 'to-endReply' : 'to-reply',
              btnHidden: val.status === 3
            },
            { btnName: '意见反馈', btnCode: 'to-opinion', btnHidden: val.status === 3 },
            { btnName: '返回', btnCode: 'to-back', btnHidden: this.$route.query.operateType }
          ],
          [
            { btnName: '加签', btnCode: 'to-add', btnHidden: !val.additionFlag || val.status === 3 },
            { btnName: '转发', btnCode: 'to-forward', btnHidden: !val.transpondFlag },
            { btnName: '转入流程', btnCode: 'to-flow', isDone: false },
            { btnName: '转公告', btnCode: 'to-notice' },
            { btnName: '存档', btnCode: 'to-save' },
            { btnName: val.favorFlag ? '取消收藏' : '收藏', btnCode: val.favorFlag ? 'to-endCollect' : 'to-collect' },
            {
              btnName: val.concernFlag ? '取消关注' : '关注回复',
              btnCode: val.concernFlag ? 'to-endReply' : 'to-reply',
              btnHidden: val.status === 3
            },
            { btnName: '返回', btnCode: 'to-back', btnHidden: this.$route.query.operateType }
          ]
        ]
      }
    }
  },
  mounted() {
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs.content, true, false)
    this.init()
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs.content, true, false)
  },
  methods: {
    init() {
      this.activeBtn = this.type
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
      //   this.textData = res
    },
    loadData() {
      let params = {}
      let url = ''
      if (this.activeBtn == 0) {
        url = 'getItem'
        params = {
          docexFileId: this.id
        }
      } else {
        url = 'getItemDetail'
        params = {
          docexFileDetailId: this.id
        }
      }
      this.$commonGet('email', url, params).then(res => {
        if (res.code == 200) {
          if (res.result) {
            this.cardTitleName = `${res.result.title}(发布人：${res.result.senderName} 发布时间：${res.result.sendTime})`
            this.textData = res.result
            this.updateReadState(res.result.readState)
            // if (this.$route.query.type == 1) {
            //   //   this.btnId = [this.$route.query.id]
            //   //   this.btnDocexId = [this.$route.query.docexFileId]
            //   this.btnDocexId = [this.$route.query.id]
            //   this.btnId = [this.$route.query.docexFileId]
            // }
          }
        }
      })
    },
    updateReadState(val) {
      if (val === 0) {
        this.$commonGet('docexFile', 'updateReadState', { docexFileDetailId: this.id }).then(res => {})
      }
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
</style>
