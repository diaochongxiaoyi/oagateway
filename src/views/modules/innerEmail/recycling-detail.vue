<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 09:26:36
-->
<template>
  <div ref="content">
    <div class="top-title">
      <span class="span-title">{{ formDetail.title }}</span>
    </div>
    <opreate-btn-list
      class="padding20"
      :sender-id="formDetail.senderId"
      :btn-data="btnData"
      :btn-id="btnId"
      :docx-id="formDetail.id"
      @recovery="recovery"
      @delete="deletees"
    >
    </opreate-btn-list>
    <div style="display: flex">
      <div style="min-width: 80%; flex: 1">
        <main-text ref="mainText" :text-data="formDetail" :main-text-attach="mainTextAttach"></main-text>
        <bottom-attachment
          :id="formDetail.docexFileId || formDetail.id"
          :title="formDetail.title ? formDetail.title : ''"
          @ImmediatelyDisplayFile="mainTextAttachView"
        ></bottom-attachment>
      </div>
    </div>
  </div>
</template>
<config>
    {
        "title": "邮件详情"
    }
    </config>
<script>
import BottomAttachment from './opreate/bottomAttachment.vue'
import CardTitleNew from '@/components/CardTitleNew.vue'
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
      id: this.$route.query.id,
      type: this.$route.query.type,
      formDetail: {},
      btnData: [],
      mainTextAttach: {},
      btnId: [this.$route.query.id]
    }
  },
  watch: {
    formDetail(val) {
      if (val) {
        this.btnData = [
          { btnName: '删除', btnCode: 'to-delete' },
          { btnName: '恢复', btnCode: 'to-recovery' },
          { btnName: '返回', btnCode: 'to-back', btnHidden: this.$route.query.operateType }
        ]
      }
    }
  },
  created() {
    this.loadData()
  },
  mounted() {
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs.content, true, false)
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs.content, true, false)
  },
  methods: {
    async loadData() {
      const api = this.type === 'start' ? 'getItem' : 'getItemDetail'
      const param = this.type === 'start' ? { docexFileId: this.id } : { docexFileDetailId: this.id }
      this.$commonGet('docexFile', api, param).then(async res => {
        if (res.code === 200) {
          this.formDetail = res.result
        }
      })
    },
    recovery(val) {
      const params = {
        docexIdList: val.toString(),
        type: this.type
      }
      this.$commonPost('docexRecycle', 'docexFilesRecover', params).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.$store.dispatch('tabs/delTab', this.$route)
          this.$router.go(-1)
        }
      })
    },
    deletees(val) {
      const params = {
        docexIdList: val.toString(),
        type: this.type
      }
      this.$commonPost('docexRecycle', 'docexFilesDelv2', params).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.$store.dispatch('tabs/delTab', this.$route)
          this.$router.go(-1)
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
<style lang="scss" scoped>
.page {
  min-height: calc(100vh - 48px - 52px);
}
</style>
