<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-20 15:22:08
-->
<template>
  <div class="container">
    <card-title-new :search-data="searchText" :search="true" title="搜索结果" @handleSearch="searchClick">
      <div class="results">
        <el-button style="margin-bottom: 10px" @click="cancel">返回</el-button>
        <div v-if="loading" class="resultsTitle">加载中...</div>
        <div v-else-if="!results || !Array.isArray(results) || !results.length" class="resultsTitle">搜索结果为空</div>
        <div v-else>
          <div v-for="(item, index) in results" :key="index" class="result-item">
            <div class="hoverPointer" @click="toDetail(item)">
              <!-- {{ item.highlightName ? item.highlightName : item.name }} -->
              <span v-html="item.highlightName ? item.highlightName : item.name"></span>
              <!-- <span
            v-for="(segment, segIndex) in highlightedContent(item.title)"
            :key="segIndex"
            :class="{ highlight: segment.highlight }"
            style="word-break: break-all"
            >{{ segment.text }}</span
          > -->
            </div>
            <p v-if="item.highlightContent">
              <span
                class="hoverPointer"
                style="font-size: 14px; color: #aaa"
                @click="toDetail(item, 'view')"
                v-html="item.highlightContent"
              ></span>
              <!-- {{ item.highlightContent }} -->
            </p>
            <template v-if="item.fileAttachSearchList && item.fileAttachSearchList.length">
              <div v-for="(file, fileIndex) in item.fileAttachSearchList" :key="fileIndex" class="fileShow">
                <div class="fileTitle">
                  <img :src="getFileIcon(file)" alt="" class="upload-img" />
                  <span>{{ file.fileName }}</span>
                </div>
                <div>
                  <span
                    class="hoverPointer"
                    style="font-size: 14px; color: #aaa"
                    @click="toDetail(item, 'view')"
                    v-html="file.highlightContent"
                  ></span>
                </div>
              </div>
            </template>
            <div class="meta-info">
              <span>发布人: {{ item.senderName }}</span>
              <span>发布时间: {{ item.sendTime }}</span>
            </div>
          </div>
        </div>
        <el-pagination
          v-if="results && Array.isArray(results) && results.length"
          style="margin: 5px 0 10px"
          :current-page="pageNum"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
      </div>
    </card-title-new>
  </div>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
export default {
  name: 'knowledge-search',
  components: {
    CardTitleNew
  },
  data() {
    return {
      pageNum: 1,
      pageSize: 10,
      total: 0,
      type: this.$route.query.type ? this.$route.query.type : 'knowledge',
      searchText: this.$route.query.searchData ? this.$route.query.searchData : '',
      loading: false,
      results: [],
      src: require('@/icons/file.png')
    }
  },
  computed: {},
  mounted() {
    this.loadData()
  },
  methods: {
    ToRoute(val, query) {
      if (val) {
        const route = { path: val }
        if (query) route.query = query
        this.$router.push(route)
      }
    },
    getFileIcon(file) {
      if (file.fileType.indexOf('doc') > -1 || file.fileType.indexOf('docx') > -1) return require('@/icons/doc.png')
      else if (file.fileType.indexOf('pdf') > -1) return require('@/icons/pdf.png')
      else if (file.fileType.indexOf('ppt') > -1 || file.fileType.indexOf('pptx') > -1) return require('@/icons/ppt3.png')
      else if (file.fileType.indexOf('xlsx') > -1 || file.fileType.indexOf('xls') > -1) return require('@/icons/xls.png')
      else return require('@/icons/file.png')
    },
    //跳转事项详情
    toDetail(val) {
      const query = {
        id: val.bizType == 0 ? val.docexFileId : val.docexFileDetailId,
        type: val.bizType == 0 ? '0' : '1'
      }
      this.$router.push({
        path: val.bizType == 1 ? '/innerEmail/todos-detail' : '/innerEmail/doneDetails',
        query: query
      })
    },
    cancel() {
      this.$router.go(-1)
    },
    handleCurrentChange(val) {
      this.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.loadData()
    },
    searchClick(val) {
      debugger
      this.searchText = val
      this.pageNum = 1
      this.loadData()
    },
    loadData() {
      const params = {
        keyword: this.searchText,
        orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds,
        pageNum: this.pageNum,
        pageSize: this.pageSize
      }
      if (!this.searchText) {
        this.results = []
        this.total = 0
      } else {
        this.loading = true
        this.$commonPost('email', 'fullTextSearch', params)
          .then(res => {
            if (res.code == 200) {
              this.results = res?.result?.rows ?? []
              this.total = res?.result?.total ?? 0
            }
            this.loading = false
          })
          .catch(() => {
            this.loading = false
          })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  // padding: 10px;
  // background-color: #efefef;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  margin-bottom: 10px;
  background-color: #fff;
}
.highlight {
  color: red;
}
.search-bar {
  display: flex;
  align-items: center;
  width: 75%;
  height: 40px;
  i {
    font-size: 16px;
  }
  &::v-deep .el-input__icon {
    width: 45px;
    line-height: 45px;
  }
  &::v-deep .el-input__inner {
    height: 40px;
    font-size: 16px;
    padding-left: 40px;
  }
  .search-btn {
    width: 115px;
    height: 40px;
    cursor: pointer;
    font-size: 16px;
  }
}

.icon-group {
  display: flex;
  align-items: center;
}

.icon-item {
  margin-left: 10px;
  display: flex;
  flex-direction: column;
  font-size: 16px;
  color: #3ba8f9;
  &:hover {
    cursor: pointer;
  }
  i {
    text-align: center;
    font-size: 20px;
    margin-bottom: 5px;
  }
}

.results {
  background-color: #fff;
  padding: 10px 30px;
}

.resultsTitle {
  margin-bottom: 20px;
  font-weight: 700;
  font-size: 18px;
}
.hoverPointer {
  cursor: pointer;
}
.result-item {
  padding: 15px 38px;
  margin-bottom: 10px;
  border-radius: 5px;
  border: 1px solid #ebeef5;
  box-shadow: 1px 1px 1px #ebeef5;
  p {
    margin: 20px 20px;
  }
  .fileShow {
    margin: 20px 20px;
    .fileTitle {
      font-size: 12px;
      height: 15px;
      line-height: 15px;
      color: #aaaaaa;
      display: flex;
      gap: 5px;
      margin: 10px 0;
      .upload-img {
        width: 15px;
        height: 15px;
      }
    }
  }
}

.meta-info {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  font-size: 12px;
  color: #aaaaaa;
}
</style>
