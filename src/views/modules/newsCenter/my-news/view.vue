<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 09:26:36
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">新闻详情</span>
    </div>
    <div class="padding20">
      <opreate-btn-list class="non-printable" :text-data="newsDetail" :btn-data="btnData" :btn-id="btnId"> </opreate-btn-list>
      <div style="display: flex; min-width: 1000px">
        <div style="min-width: 80%; flex: 1; padding-bottom: 20px">
          <main-text ref="mainText" :news-type="newsDetail.type" :text-data="newsDetail"></main-text>
          <bottom-attachment v-if="newsDetail.type === 'normal'" :files="newsDetail.files"></bottom-attachment>
          <div v-if="$route.query.menu != 'preview'" class="otherNews">
            <div v-if="newsDetail.preOne && newsDetail.preOne.id != -1">
              上一篇：<span class="link" @click="otherNew(newsDetail.preOne.id)">{{ newsDetail.preOne.title }}</span>
            </div>
            <div v-if="newsDetail.nextOne && newsDetail.nextOne.id != -1">
              下一篇：<span class="link" @click="otherNew(newsDetail.nextOne.id)">{{ newsDetail.nextOne.title }}</span>
            </div>
          </div>
        </div>
      </div>
      <card-title v-if="($route.query.menu == 'myNews' || $route.query.menu == 'newsManage') && newsDetail.processKey" title="审批">
        <tr-approve
          :process-key="newsDetail.processKey"
          :user-id="$store.state.user.sysuser.id"
          :operation-url="operationUrl"
          :is-approve="false"
          :business-key="newsDetail.businessKey"
          @back="cancel"
        ></tr-approve>
      </card-title>
    </div>
  </div>
</template>
<config>
    {
        "title": "详情"
    }
    </config>
<script>
import BottomAttachment from '../opreate/bottomAttachment.vue'
import CardTitle from '@/components/CardTitle'
import { TrApprove } from '@jxcc/tr-approve'
import MainText from '../opreate/mainText.vue'
import OpreateBtnList from '../opreate/opreateBtnList.vue'
export default {
  name: 'todos-detail',
  components: {
    CardTitle,
    OpreateBtnList,
    MainText,
    TrApprove,
    BottomAttachment
  },
  data() {
    return {
      operationUrl: '',
      cardTitleName: '',
      id: '',
      newsDetail: {
        preOne: {
          id: null
        },
        nextOne: {
          id: null
        }
      },
      btnData: [],
      mainTextAttach: {},
      btnId: this.$route.query.id,
      type: this.$route.query.type ? this.$route.query.type : 0
    }
  },
  watch: {
    newsDetail(val) {
      if (val) {
        this.btnData = [
          {
            btnName: '版本记录',
            btnCode: 'approve-list',
            btnHidden: this.$route.query && this.$route.query.menu != 'myNews' && this.$route.query.menu != 'newsManage'
          },
          { btnName: '批量下载附件', btnCode: 'batch-files', btnHidden: this.$route.query && this.$route.query.menu == 'preview' },
          { btnName: '批量下载原图', btnCode: 'batch-img', btnHidden: this.$route.query && this.$route.query.menu == 'preview' },
          { btnName: '打印预览', btnCode: 'to-print', btnHidden: this.$route.query && this.$route.query.menu == 'preview' },
          { btnName: '阅读记录', btnCode: 'to-readList', btnHidden: this.$route.query.menu != 'newsManage' },
          { btnName: '返回', btnCode: 'to-back', btnHidden: window.history.length <= 1 }
        ]
      }
    },
    // 监听路由的变化
    $route(to, from) {
      // ... 执行你的逻辑，比如根据路由变化更新数据
      if (to.path === from.path) {
        console.log(this.$route.query)
        this.loadData(this.$route.query.id)
        this.id = this.$route.query.id
      }
    }
  },
  created() {
    const { id } = this.$route.query
    console.log(decodeURIComponent(this.$route.query.menu), 1111)
    if (id) {
      this.loadData(id)
      this.id = id
    } else {
      const myData = JSON.parse(localStorage.getItem('previewData'))
      this.newsDetail = myData
    }
  },
  methods: {
    async loadData(val) {
      const api = this.$route.query && this.$route.query.menu === 'newsManage' ? 'newAdminOther' : 'newMsgDetailSX'
      this.$commonGet('newsCenter', api, { id: val }).then(res => {
        if (res.code === 200) {
          this.newsDetail = res.result
          if (res.result.state === 'submitted' || res.result.state === 'approved') {
            this.realCount(res.result.id)
          }
        }
      })
    },
    cancel() {
      this.$router.go(-1)
    },
    realCount(val) {
      this.$commonPost('newsCenter', 'newMsgRead', { id: val }).then(res => {})
    },

    otherNew(val) {
      this.$router.push({ path: '/newsCenter/myNews/view', query: { id: val, menu: this.$route.query.menu } })
      this.loadData(val)
    },
    mainTextAttachView(val) {
      this.mainTextAttach = val
      this.$refs.mainText.previewFile(val)
    }
  }
}
</script>
<style lang="scss" scoped>
.otherNews {
  display: flex;
  color: #797979;
  justify-content: space-between;
  font-size: 14px;
  padding: 0 20px;
}
.link {
  color: #00afff;
  cursor: pointer;
}
@media print {
  .non-printable {
    padding: 0 20px;
    display: none !important;
  }
}
::v-deep .tr-approve-container__btns {
  display: none;
}
</style>
>
