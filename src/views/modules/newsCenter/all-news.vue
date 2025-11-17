<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-08-08 09:02:43
-->
<template>
  <card-title-new :search="true" :title="title" @handleSearch="handleSearch">
    <div class="search-and-list">
      <!-- <div class="search-bar">
        <el-input v-model="searchInput" placeholder="请输入内容" prefix-icon="el-icon-search" clearable @clear="handleSearch"></el-input>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
      </div> -->
      <div class="list-section">
        <div class="left">
          <el-tabs v-model="activeTab" @tab-click="handleTabClick">
            <el-tab-pane v-for="item in orgList" :key="item.snameL2" :label="item.snameL2" :name="item.id"></el-tab-pane>
          </el-tabs>
          <el-radio-group v-model="displayMode" class="radio-group">
            <el-radio :label="1">普通模式</el-radio>
            <el-radio :label="2">摘要模式</el-radio>
          </el-radio-group>
          <div class="list-content">
            <tr-table
              v-show="displayMode === 1"
              ref="trTable"
              :columns="tableOps.columns"
              :data="tableOps.data"
              :table="tableOps.table"
              :top-buttons="tableOps.topButtons"
              :row-buttons="tableOps.rowButtons"
              :page-size="tableOps.table.pageSize"
              :page-num="tableOps.table.pageNum"
              :total="tableOps.table.total"
              show-pagination
              @size-change="handlePageSizeChange"
              @sort-change="handleSoltChange"
              @current-change="handlePageNumChange"
            />
            <ul v-show="displayMode === 2" :class="$parent.leftMenuShow ? 'half' : 'all'">
              <li v-for="(item, index) in tableOps.data" :key="index" class="list-content-item">
                <img :src="item.imageUrl" alt="" />
                <div class="list-content-item-right" @click="pushDeatil(item.id)">
                  <div style="margin-bottom: 10px">
                    <span v-if="item.topFlag" class="zdClass zdright">[置顶]</span>
                    <!-- <span v-if="item.hasRead === 0" class="new">NEW</span> -->
                    <span
                      :class="[item.hasRead === 0 ? 'list-content-item-title' : 'list-content-item-titleun']"
                      v-html="item.highlightTitle || item.title"
                    ></span>
                  </div>
                  <div
                    :class="['list-content-item-content', item.hasRead === 0 ? 'titleun' : 'content']"
                    v-html="item.highlightContent || item.contentAbstract"
                  ></div>
                  <div class="list-content-item-time">{{ item.publishTime }}</div>
                </div>
              </li>
              <el-pagination
                :page-size="tableOps.table.pageSize"
                :total="tableOps.table.total"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handlePageSizeChange"
                @current-change="handlePageNumChange"
              >
              </el-pagination>
            </ul>
          </div>
        </div>
        <div class="rightList">
          <div class="rightTit">
            <img :src="point3" alt="" />
            <div class="right-title">推荐新闻</div>
          </div>
          <div class="right-content">
            <li v-for="(item, index) in items" :key="index" class="item">
              <div class="items">
                <span class="right-index">{{ index + 1 }}</span
                ><span style="cursor: pointer" @click="pushDeatil(item.id)">{{ item.title }}</span>
              </div>
            </li>
          </div>
        </div>
      </div>
    </div>
  </card-title-new>
</template>

<script>
import noImg from '@/assets/images/noImg.png'
import CardTitleNew from '@/components/CardTitleNewStyle'
export default {
  name: 'main-page',
  components: {
    CardTitleNew
  },
  data() {
    return {
      point3: require('@/assets/images/point3.png'),
      searchInput: '',
      title: '全部新闻',
      orderBy: '',
      orderColumn: '',
      activeTab: '',
      displayMode: 1, // 1 表示普通模式（表格），2 表示摘要模式（列表）
      items: [],
      orgList: [],
      tableOps: {
        columns: [
          {
            label: '新闻标题',
            minWidth: '120',
            prop: 'title',
            render: (text, row) => {
              if (row.hasRead === 0) {
                return (
                  <span onClick={() => this.pushDeatil(row.id)} style="color:#000;font-weight:700;cursor:pointer">
                    {row.topFlag == 1 && <span class="zdClass">[置顶]</span>} {text}
                  </span>
                )
              } else {
                return (
                  <span style="cursor:pointer" onClick={() => this.pushDeatil(row.id)}>
                    {row.topFlag == 1 && <span class="zdClass">[置顶]</span>} {text}
                  </span>
                )
              }
            }
          },
          {
            label: '新闻栏目',
            prop: 'columnName',
            minWidth: '150'
          },
          {
            label: '发布人',
            prop: 'publishUserName'
          },
          {
            label: '发布时间',
            prop: 'publishTime',
            sort: 'descending',
            minWidth: '120'
          },
          {
            label: '阅读数',
            prop: 'readCount',
            sort: 'descending'
          }
        ],
        data: [],
        table: {
          pageNum: 1,
          pageSize: 10,
          total: 0
        },
        topButtons: [],
        rowButtons: []
      }
    }
  },
  watch: {
    '$route.query.id': {
      handler(newId, oldId) {
        // 只有当 id 变化时才执行操作
        if (newId !== oldId) {
          console.log(this.$route.query, 111121212)
          this.newhomeQuery(newId)
          this.id = newId
        }
      },
      immediate: true
    },
    '$route.query.name': {
      handler(newName) {
        if (newName) {
          this.title = '新闻栏目 > ' + newName
        } else {
          this.title = '全部新闻'
        }
      },
      immediate: true
    }
  },
  async mounted() {
    await this.getUserUnitList()

    // 调用 CustomTable 中暴露的 sortTable 方法来设置默认排序
    this.activeTab = localStorage.getItem('activeTab')
    this.searchInput = this.$route.query.keyWord
    this.displayMode = this.$route.query.keyWord ? 2 : 1
    this.newhomeQuery()
    this.newhomeRecommend()
    this.$route.query
  },
  methods: {
    async getUserUnitList() {
      return this.$commonPost('newsCenter', 'getUserUnitList').then(res => {
        if (res.code === 200) {
          this.orgList = res.result || []
          res.result.forEach(item => {
            item.id = item.id.toString() // 确保 id 是字符串类型
          })
          if (this.orgList.length > 0) {
            this.activeTab = localStorage.getItem('activeTab') || this.orgList[this.orgList.length - 1].id
          }
        }
      })
    },
    pushDeatil(val) {
      this.$router.push({ path: '/newsCenter/myNews/view', query: { id: val } })
    },
    handleSearch(val) {
      // 处理搜索逻辑
      this.searchInput = val
      this.tableOps.table.pageNum = 1
      this.tableOps.table.pageSize = 10
      this.newhomeQuery()
    },
    handleSoltChange(val) {
      this.orderColumn = val.prop
      let order
      if (val.order === 'ascending') {
        order = 'asc'
      }
      if (val.order === 'descending') {
        order = 'desc'
      }
      this.orderBy = order
      this.newhomeQuery()
      console.log(val)
    },
    newhomeRecommend() {
      this.$commonGet('newsCenter', 'newhomeRecommend').then(res => {
        if (res.code === 200) {
          this.items = res.result
        }
      })
    },
    handleTabClick(tab, event) {
      this.tableOps.table.pageNum = 1
      this.tableOps.table.pageSize = 10
      // 处理tab点击事件
      this.newhomeQuery()
      localStorage.setItem('activeTab', this.activeTab)
    },
    handlePageSizeChange(pageSize) {
      this.tableOps.table = {
        ...this.tableOps.table,
        pageSize
      }
      this.newhomeQuery(true)
    },
    newhomeQuery() {
      const param = {
        pageNum: this.tableOps.table.pageNum,
        pageSize: this.tableOps.table.pageSize,
        groupFlag: this.activeTab,
        orderColumn: this.orderColumn,
        orderBy: this.orderBy,
        keyword: this.searchInput,
        columnId: this.$route.query.id ? this.$route.query.id : null
      }
      this.$commonGet('newsCenter', 'newhomeQuery', param).then(res => {
        if (res.code === 200) {
          res.result &&
            res.result.rows.map(item => {
              if (item.coverFile) {
                item.imageUrl = item.coverFile[0].filePath
              } else {
                item.imageUrl = noImg
              }
            })
          this.tableOps.data = res.result?.rows
          this.tableOps.table.total = res.result.total
        }
      })
    },
    handlePageNumChange(pageNum) {
      this.tableOps.table = {
        ...this.tableOps.table,
        pageNum
      }
      this.newhomeQuery()
    }
  }
}
</script>

<style lang="scss" scoped>
.search-and-list {
  display: flex;
  height: calc(100% - 66px);
  flex-direction: column;
  width: 100%;
}

.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  //   background-color: #f5f7fa;
}

.list-section {
  flex-grow: 1;
  display: flex;
}
.half {
  width: calc(100vw - 200px - 490px);
  padding-left: 0 !important;
}
.all {
  width: calc(100vw - 490px);
}
.left {
  padding: 10px 20px;
  //   background-color: #f5f7fa;
  flex: 1;
  position: relative;
  .radio-group {
    position: absolute;
    right: 10px;
    top: 25px;
  }
}

.list-content {
  background-color: #fff;
  .list-content-item {
    display: flex;
    margin-bottom: 20px;
    height: 100px;
    gap: 30px;
    img {
      width: 150px;
    }
    .list-content-item-right {
      cursor: pointer;
      flex: 1;
      .list-content-item-title {
        font-weight: 600;
        margin-bottom: 10px;
      }
      .list-content-item-titleun {
        margin-bottom: 10px;
        color: #7f7f7f;
      }

      .list-content-item-content {
        font-size: 14px;
        margin-bottom: 10px;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2; /* 限制为3行 */
        overflow: hidden;
        text-overflow: ellipsis;
        line-height: 1.2em; /* 根据你的行高调整 */
        max-height: 3.6em; /* 3行高度，行高的3倍 */
      }
      .titleun {
        color: #000;
      }
      .content {
        color: #7f7f7f;
      }
      .list-content-item-time {
        color: #7f7f7f;
        font-size: 12px;
        margin-bottom: 10px;
      }
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.unread {
  font-weight: 400;
}
.new {
  color: red;
  font-size: 10px;
  font-weight: 400;
  vertical-align: top;
  margin-right: 2px;
}
.zdClass {
  font-size: 14px;
  color: #007aff;
}
.zdright {
  margin-right: 10px;
}
</style>
