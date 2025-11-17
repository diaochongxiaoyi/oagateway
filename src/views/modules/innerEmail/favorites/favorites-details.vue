<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-15 14:46:28
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ cardTitleName }}</span>
    </div>
    <opreate-btn-list
      v-if="activeBtn !== -1"
      ref="opreateBtnList"
      class="padding20"
      :btn-data="btnData[activeBtn]"
      :docx-id="textData.docexFileId || textData.id * 1"
      :btn-id="btnId"
      :btn-docex-id="btnDocexId"
      :tab-type="type === '0' ? 'done' : 'todo'"
      :item-data="{ ...textData, handleType: $route.query.type ? $route.query.type : 0 }"
      :is-add-to-class="true"
      @appendToClass="appendToClass"
      @reLoadData="loadData"
    ></opreate-btn-list>
    <div style="display: flex">
      <div style="min-width: 80%; flex: 1">
        <main-text ref="mainText" :text-data="textData" :main-text-attach="mainTextAttach"></main-text>
        <bottom-attachment
          :id="textData.docexFileId || textData.id"
          :title="textData.title ? textData.title : ''"
          @ImmediatelyDisplayFile="mainTextAttachView"
        ></bottom-attachment>
      </div>
      <detail-right-card :id="textData.docexFileId || textData.id" ref="detail-right-card"></detail-right-card>
    </div>
    <!-- <el-row :gutter="20">
      <el-col :span="18">
        <div class="grid-content bg-purple">
          <main-text :text-data="textData"></main-text>
          <bottom-attachment
            :initiator-attachment="textData.initiatorAttachment"
            :handle-attachment="textData.handleAttachment"
          ></bottom-attachment>
        </div>
      </el-col>
      <el-col :span="6"><detail-right-card :new-option="newOption" :read="readData" :un-read="unreadData"></detail-right-card> </el-col>
    </el-row> -->
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle.vue'
import OpreateBtnList from '../opreate/opreateBtnList.vue'
import detailRightCard from '../opreate/detailRightCard.vue'
import MainText from '../opreate/mainText.vue'
import BottomAttachment from '../opreate/bottomAttachment.vue'
export default {
  name: 'details',
  components: {
    CardTitle,
    OpreateBtnList,
    detailRightCard,
    MainText,
    BottomAttachment
  },
  // props: {
  //   btnData: {
  //     type: Array,
  //     default: () => [],
  //     require: true
  //   },
  //   btnId: {
  //     type: Array,
  //     default: () => [],
  //     require: true
  //   }
  // },
  data() {
    return {
      cardTitleName: '获取到事项名称',
      id: this.$route.query.id,
      newOption: [],
      readData: [],
      unreadData: [],
      activeBtn: 0,
      textData: {},
      btnData: [],
      mainTextAttach: {},
      btnId: [this.$route.query.id],
      btnDocexId: this.$route.query.docexFileId ? [this.$route.query.docexFileId] : null,
      type: this.$route.query.type ? this.$route.query.type : 0
    }
  },
  watch: {
    textData(val) {
      if (val) {
        this.btnData = [
          [
            { btnName: '加签', btnCode: 'to-add', btnHidden: !val.additionFlag },
            { btnName: '转发', btnCode: 'to-forward', btnHidden: !val.transpondFlag },
            { btnName: '结束', btnCode: 'to-end', btnHidden: val.status == 2 },
            { btnName: '提醒', btnCode: 'to-alert' },
            { btnName: '转入流程', btnCode: 'to-flow' },
            { btnName: '转公告', btnCode: 'to-notice' },
            { btnName: '存档', btnCode: 'to-save' },
            { btnName: val.favorFlag ? '取消收藏' : '收藏', btnCode: val.favorFlag ? 'to-endCollect' : 'to-collect' },
            { btnName: val.concernFlag ? '取消关注' : '关注', btnCode: val.concernFlag ? 'to-endReply' : 'to-reply' },
            { btnName: '意见反馈', btnCode: 'to-opinion' },
            { btnName: '返回', btnCode: 'to-back' }
          ],
          [
            { btnName: '转发', btnCode: 'to-forward', btnHidden: !val.transpondFlag },
            { btnName: '转入流程', btnCode: 'to-flow' },
            { btnName: '转公告', btnCode: 'to-notice' },
            { btnName: '存档', btnCode: 'to-save' },
            { btnName: val.favorFlag ? '取消收藏' : '收藏', btnCode: val.favorFlag ? 'to-endCollect' : 'to-collect' },
            { btnName: '返回', btnCode: 'to-back' }
          ],
          [
            { btnName: '加签', btnCode: 'to-add', btnHidden: !val.additionFlag },
            { btnName: '转发', btnCode: 'to-forward', btnHidden: !val.transpondFlag },
            { btnName: '转入流程', btnCode: 'to-flow' },
            { btnName: '转公告', btnCode: 'to-notice' },
            { btnName: '存档', btnCode: 'to-save' },
            { btnName: val.favorFlag ? '取消收藏' : '收藏', btnCode: val.favorFlag ? 'to-endCollect' : 'to-collect' },
            { btnName: val.concernFlag ? '取消关注' : '关注', btnCode: val.concernFlag ? 'to-endReply' : 'to-reply' },
            { btnName: '意见反馈', btnCode: 'to-opinion' },
            { btnName: '返回', btnCode: 'to-back' }
          ],
          [
            { btnName: '转发', btnCode: 'to-forward', btnHidden: !val.transpondFlag },
            { btnName: '转入流程', btnCode: 'to-flow' },
            { btnName: '转公告', btnCode: 'to-notice' },
            { btnName: '存档', btnCode: 'to-save' },
            { btnName: val.favorFlag ? '取消收藏' : '收藏', btnCode: val.favorFlag ? 'to-endCollect' : 'to-collect' },
            { btnName: '返回', btnCode: 'to-back' }
          ]
        ]
      }
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      this.activeBtn = -1
      if (this.$route.query?.isEnd == 0 && this.$route.query?.type == 0) this.activeBtn = 0
      else if (this.$route.query?.isEnd == 1 && this.$route.query?.type == 0) this.activeBtn = 1
      else if (this.$route.query?.isEnd == 0 && this.$route.query?.type == 1) this.activeBtn = 2
      else if (this.$route.query?.isEnd == 1 && this.$route.query?.type == 1) this.activeBtn = 3
      this.loadData()
      //获取详细信息
      const res = {
        title: '',
        author: '',
        date: '',
        content: '',
        ifMade: true,
        ifEnd: false,
        initiatorAttachment: [],
        handleAttachment: []
      }
      // this.textData = res
      // if (!res.ifEnd && res.ifMade) this.activeBtn = 0
      // else if (res.ifEnd && res.ifMade) this.activeBtn = 1
      // else if (!res.ifEnd && !res.ifMade) this.activeBtn = 2
      // else if (res.ifEnd && !res.ifMade) this.activeBtn = 3
    },
    loadData() {
      let params = {}
      let url = ''
      if (this.$route.query.type == 0) {
        url = 'getItem'
        params = {
          docexFileId: this.btnId[0]
        }
      } else {
        url = 'getItemDetail'
        params = {
          docexFileDetailId: this.btnId[0]
        }
      }
      this.$commonGet('email', url, params).then(res => {
        if (res.code == 200) {
          if (res.result) {
            this.cardTitleName = `${res.result.title}(发布人：${res.result.senderName} 发布时间：${res.result.sendTime})`
            this.textData = res.result
            // this.$commonGet('email', 'getSenderFiles', { docexFileId: this.btnId[0] }).then(resp => {
            //   if (resp.code == 200) {
            //     if (resp.result) {
            //       this.$set(this.textData, 'initiatorAttachment', resp.result)
            //       //   this.textData.initiatorAttachment = resp.result
            //     }
            //   }
            // })
            // this.$commonGet('email', 'getOpinionFiles', { docexFileId: this.btnId[0] }).then(resp => {
            //   if (resp.code == 200) {
            //     if (resp.result) {
            //       this.$set(this.textData, 'handleAttachment', resp.result)
            //       //   this.textData.handleAttachment = resp.result
            //     }
            //   }
            // })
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
    mainTextAttachView(val) {
      this.mainTextAttach = val
      this.$refs.mainText.previewFile(val)
    }
  }
}
</script>
