<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-13 09:02:08
-->
<template>
  <div>
    <div class="header">
      <navigation-base :config="navBaseConfig.config" :type="navBaseConfig.type" :menu-list="navBaseConfig.menuList"></navigation-base>
    </div>
    <!-- <div class="bottom" style="position: relative"> -->
    <!-- 新增搜索框和标题所在的div -->
    <card-title-new
      ref="cardTitleRef"
      :search="true"
      :return-back="true"
      :title="title"
      :search-data="searchInput"
      style="border-top: 10px solid #f1f1f1"
      @handleSearch="handleSearch"
      @returnBack="returnBack"
    ></card-title-new>

    <div class="tab-section">
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <el-tab-pane label="集团新闻" name="0"></el-tab-pane>
        <el-tab-pane label="单位新闻" name="1"></el-tab-pane>
        <el-tab-pane label="知识中心" name="2"></el-tab-pane>
        <el-tab-pane label="内部邮件" name="3"></el-tab-pane>
      </el-tabs>
      <div v-for="(news, index) in newsList" v-show="activeTab === '0' || activeTab === '1'" :key="index" class="tab-content">
        <news-detail :news="news"></news-detail>
      </div>
      <div v-for="(knowledge, index) in knowledgeList" v-show="activeTab === '2'" :key="index" class="tab-content">
        <knowledge-detail :knowledge="knowledge"></knowledge-detail>
      </div>
      <div v-for="(email, index) in emailList" v-show="activeTab === '3'" :key="index" class="tab-content">
        <email-detail :knowledge="email"></email-detail>
      </div>

      <el-pagination
        :page-size="tableOps.table.pageSize"
        :total="tableOps.table.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handlePageSizeChange"
        @current-change="handlePageNumChange"
      >
      </el-pagination>
    </div>
  </div>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
import NavigationBase from '../../../../modules/navigationManage/modules/navigation-base.vue'
import NewsDetail from '../../../../../designModule/BasicComponents/BaseSearch/components/NewsDetail.vue'
import KnowledgeDetail from '../../../../../designModule/BasicComponents/BaseSearch/components/KnowledgeDetail.vue'
import EmailDetail from '../../../../../designModule/BasicComponents/BaseSearch/components/emailDetail.vue'
import noImg from '@/assets/images/noImg.png'

export default {
  name: 'search-result',
  components: {
    CardTitleNew,
    NavigationBase,
    NewsDetail,
    KnowledgeDetail,
    EmailDetail
  },
  props: {},
  data() {
    return {
      title: '搜索结果',
      searchInput: this.$route.query.searchText,
      activeTab: '0',
      navBaseConfig: JSON.parse(localStorage.getItem('navConfig')) || {},
      tableOps: {
        table: {
          pageNum: 1,
          pageSize: 10,
          total: 0
        }
      },
      newsList: [],
      emailList: [],
      knowledgeList: []
    }
  },
  watch: {},
  created() {
    this.loadData()
  },
  methods: {
    loadData() {
      if (this.activeTab === '0' || this.activeTab === '1') {
        const param = {
          pageNum: this.tableOps.table.pageNum,
          pageSize: this.tableOps.table.pageSize,
          groupFlag: this.activeTab,
          keyword: this.searchInput
        }
        this.$commonGet('newsCenter', 'newhomeQuery', param).then(res => {
          if (res.code === 200) {
            res.result &&
              res.result.rows &&
              res.result.rows.map(item => {
                if (item.coverFile) {
                  item.imageUrl = item.coverFile[0].filePath
                } else {
                  item.imageUrl = noImg
                }
              })
            this.newsList = res.result?.rows ?? []
            this.tableOps.table.total = res.result?.total ?? 0
          }
        })
      } else if (this.activeTab === '2') {
        const params = {
          keyword: this.searchInput,
          orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds,
          pageNum: this.tableOps.table.pageNum,
          pageSize: this.tableOps.table.pageSize
        }
        if (!this.searchInput) {
          this.knowledgeList = []
          this.tableOps.table.total = 0
        } else {
          this.$commonPost('knowledge', 'fullTextSearch', params).then(res => {
            if (res.code == 200) {
              this.knowledgeList = res?.result?.rows ?? []
              this.tableOps.table.total = res?.result?.total ?? 0
            }
          })
        }
      } else if (this.activeTab === '3') {
        const params = {
          keyword: this.searchInput,
          orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds,
          pageNum: this.tableOps.table.pageNum,
          pageSize: this.tableOps.table.pageSize
        }
        if (!this.searchInput) {
          this.emailList = []
          this.tableOps.table.total = 0
        } else {
          this.$commonPost('email', 'fullTextSearch', params).then(res => {
            if (res.code == 200) {
              this.emailList = res.result?.rows ?? []
              this.tableOps.table.total = res?.result?.total ?? 0
            }
          })
        }
      }
    },
    handleTabClick() {
      this.tableOps.table.pageNum = 1
      this.tableOps.table.pageSize = 10
      this.loadData()
    },
    handleSearch(val) {
      this.searchInput = val
      this.tableOps.table.pageNum = 1
      this.tableOps.table.pageSize = 10
      this.loadData()
    },
    returnBack() {
      this.$router?.go(-1)
    },
    handlePageSizeChange(pageSize) {
      this.tableOps.table = {
        ...this.tableOps.table,
        pageSize
      }
      this.loadData()
    },
    handlePageNumChange(pageNum) {
      this.tableOps.table = {
        ...this.tableOps.table,
        pageNum
      }
      this.loadData()
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .search-bar {
  top: -4px;
}
.tab-section {
  margin: 10px 30px;
}
</style>
