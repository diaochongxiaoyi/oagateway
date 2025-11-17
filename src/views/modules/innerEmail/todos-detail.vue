<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 09:26:36
-->
<template>
  <div ref="pageRef">
    <div class="top-title">
      <span class="span-title">{{ cardTitleName }}</span>
    </div>
    <div>
      <opreate-btn-list
        class="padding20"
        :sender-id="formDetail.senderId"
        :btn-data="btnData"
        :btn-id="btnId"
        :docx-id="formDetail.docexFileId"
        :item-data="{ ...formDetail, handleType: $route.query.type ? $route.query.type : 0 }"
        :tab-type="type === '0' ? 'done' : 'todo'"
      >
      </opreate-btn-list>
      <div style="display: flex">
        <div style="width: 80%; flex: 1">
          <main-text ref="mainText" :text-data="formDetail" :main-text-attach="mainTextAttach"></main-text>
          <bottom-attachment
            :id="formDetail.docexFileId"
            :title="formDetail.title ? formDetail.title : ''"
            @ImmediatelyDisplayFile="mainTextAttachView"
          ></bottom-attachment>
        </div>
        <detail-right-card :id="formDetail.docexFileId" :sender-id="formDetail.senderId"></detail-right-card>
      </div>
    </div>
  </div>
</template>
<config>
  {
      "title": "待办详情"
  }
  </config>
<script>
import BottomAttachment from './opreate/bottomAttachment.vue'
import CardTitleNew from '@/components/CardTitleNewStyle'
import MainText from './opreate/mainText.vue'
import OpreateBtnList from './opreate/opreateBtnList.vue'
import DetailRightCard from './opreate/detailRightCard.vue'
export default {
  name: 'todos-detail',
  components: {
    CardTitleNew,
    DetailRightCard,
    OpreateBtnList,
    MainText,
    BottomAttachment
  },
  data() {
    return {
      cardTitleName: '',
      id: this.$route.query.id,
      formDetail: {},
      btnData: [],
      mainTextAttach: {},
      btnId: [this.$route.query.id],
      type: this.$route.query.type ? this.$route.query.type : 0
    }
  },
  watch: {
    formDetail(val) {
      if (val) {
        this.btnData = [
          { btnName: '加签', btnCode: 'to-add', btnHidden: !val.additionFlag },
          { btnName: '转发', btnCode: 'to-forward', btnHidden: !val.transpondFlag },
          { btnName: '完成', btnCode: 'to-complete' },
          { btnName: '转入流程', btnCode: 'to-flow', isDone: false },
          { btnName: '转公告', btnCode: 'to-notice' },
          { btnName: '存档', btnCode: 'to-save' },
          { btnName: val.concernFlag ? '取消关注' : '关注回复', btnCode: val.concernFlag ? 'to-endReply' : 'to-reply' },
          { btnName: '意见反馈', btnCode: 'to-opinion' },
          { btnName: '返回', btnCode: 'to-back', btnHidden: this.$route.query.operateType }
        ]
      }
    }
  },
  mounted() {
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    const pageRef = this.$refs.pageRef
    this.$watermark.set(watermarkText, pageRef, true, false)
    this.loadData()
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs.pageRef, true, false)
  },
  methods: {
    async loadData() {
      this.$commonGet('docexFile', 'getItemDetail', { docexFileDetailId: this.id }).then(async res => {
        if (res.code === 200) {
          await this.updateReadState(res.result.readState)
          this.cardTitleName = `${res.result.title}(发布人：${res.result.senderName} 发布时间：${res.result.sendTime})`
          this.formDetail = res.result
        }
      })
    },
    async updateReadState(val) {
      if (val === 0) {
        this.$commonGet('docexFile', 'updateReadState', { docexFileDetailId: this.id }).then(res => {
          // if (res.code === 200) {
          // console.log(this.$parent, 1)
          // this.$parent.$parent.gettoDoNum()
          // }
        })
      }
    },
    mainTextAttachView(val) {
      this.mainTextAttach = val
      this.$refs.mainText.previewFile(val)
    }
  }
}
</script>
<style lang="scss" scoped>
.page {
  padding-top: 20px !important;
  padding-right: 0px !important;
  padding-bottom: 0px !important;
}
</style>
