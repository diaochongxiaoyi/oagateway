<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 09:26:36
-->
<template>
  <div class="page">
    <card-title :title="cardTitleName" :collapse="false"> </card-title>
    <el-button @click="del">删除</el-button>
    <el-button @click="back">返回</el-button>
    <div style="display: flex">
      <div style="min-width: 80%; flex: 1">
        <main-text :text-data="formDetail"></main-text>
        <bottom-attachment :id="formDetail.id" :title="formDetail.title ? formDetail.title : ''"></bottom-attachment>
      </div>
      <detail-right-card :id="formDetail.id" :sender-id="formDetail.senderId"></detail-right-card>
    </div>
  </div>
</template>
<config>
    {
        "title": "待办详情"
    }
    </config>
<script>
import BottomAttachment from '../innerEmail/opreate/bottomAttachment.vue'
import CardTitle from '@/components/CardTitle'
import MainText from '../innerEmail/opreate/mainText.vue'
import DetailRightCard from '../innerEmail/opreate/detailRightCard.vue'
export default {
  name: 'detail',
  components: {
    CardTitle,
    DetailRightCard,
    MainText,
    BottomAttachment
  },
  data() {
    return {
      cardTitleName: '',
      id: this.$route.query.id,
      orgIds: this.$route.query.orgIds,
      formDetail: {},
      btnData: [],
      btnId: [this.$route.query.id],
      type: this.$route.query.type ? this.$route.query.type : 0
    }
  },

  activated() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.$commonGet('docexFile', 'getItem', { docexFileId: this.id, orgIds: this.orgIds }).then(async res => {
        if (res.code === 200) {
          await this.updateReadState(res.result.readState)
          this.cardTitleName = `${res.result.title}(发布人：${res.result.senderName} 发布时间：${res.result.sendTime})`
          this.formDetail = res.result
          this.$commonGet('docexFile', 'updateDocexFileReadState', { docexFileId: res.result.id }).then(res => {})
        }
      })
    },
    back() {
      this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.go(-1)
    },
    del() {
      this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('docexFile', 'adminDelete', [this.id * 1]).then(res => {
            if (res.code === 200) {
              this.$message.success('删除成功')
              this.$router.go(-1)
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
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
    }
  }
}
</script>
