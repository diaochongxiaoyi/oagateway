<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="my-component">
    <!-- 顶部标题栏 -->
    <div class="header">
      <div class="header-left">
        <img :src="point3" alt="" style="margin-right: 10px" />
        <span class="header-title">{{ tiltle }}</span>
        <i
          v-if="name == 'myAttion' && tabLand && Array.isArray(tabLand)"
          class="el-icon-setting header-setting"
          @click="$refs.attionTreeRef.open()"
        ></i>
      </div>
      <el-button type="text" class="more-btn" @click="toPage"> 查看更多 </el-button>
    </div>
    <!-- tab栏 -->
    <el-tabs v-if="tabLand && tabLand.length" v-model="activeTab" @tab-click="handleClick">
      <el-tab-pane v-for="(tab, index) in tabLand" :key="index" :label="tab.name" :name="tab.name"></el-tab-pane>
    </el-tabs>

    <!-- 列表区域 -->
    <div ref="scrollContainer" :class="['list-container', 'scrollable-container', tabLand && tabLand.length ? 'has-tabland' : '']">
      <template v-if="itemList && Array.isArray(itemList) && itemList.length">
        <div
          v-for="(item, index) in itemList"
          :key="index"
          :class="getClass(item.operateRole)"
          @click="
            name !== 'newLook' || item.operateRole === 'view_download' || item.operateRole === 'view' ? toDetail(item, 'view') : () => {}
          "
        >
          <!-- 第一行：标题 -->
          <div class="item-title">
            <span>{{ item.name }}</span>
            <span class="icon"><i class="el-icon-paperclip"></i>({{ computedFileLength(item) }})</span>
          </div>

          <!-- 第二行：标签+作者+时间 -->
          <div class="item-details">
            <div class="item-tags">
              <i class="placeholder"></i>
              <el-tag v-for="(tag, tagIndex) in item.labelNameList" :key="tagIndex" class="item-tag" effect="plain" type="info">{{
                tag
              }}</el-tag>
            </div>
            <div class="item-author-time">
              <span class="item-author">发布人：{{ item.publishByName }}</span>
              <span v-if="name === 'newLook'" class="item-time">浏览时间：{{ item.readTime.slice(0, -3) || '' }}</span>
              <span v-else class="item-time">发布时间：{{ item.publishTime ? item.publishTime.slice(0, -3) : '' }}</span>
            </div>
          </div>
        </div>
        <div v-if="isLoading" class="loading">加载中...</div>
      </template>
      <template v-else>
        <div class="noList">
          <img class="image" src="../../../../assets/images/noList.png" alt="" />
          <div class="textDiv">您可以前住知识列表章看全部知识 <span class="toListSpan" @click="toList">去看看></span></div>
        </div>
      </template>
    </div>
    <attion-tree-select
      ref="attionTreeRef"
      :org-parent-ids="orgParentIds"
      @changeFavor="
        page = 1
        hasMore = true
        itemList = []
        loadData()
      "
    ></attion-tree-select>
  </div>
</template>

<script>
import attionTreeSelect from './attionTreeSelect.vue'
export default {
  name: 'list-component',
  components: {
    attionTreeSelect
  },
  props: {
    name: {
      type: String,
      default: () => '',
      require: true
    }
  },
  data() {
    return {
      point3: require('@/assets/images/point3.png'),
      orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds,
      tiltle: '',
      tabLand: [],
      activeTab: '',
      avtiveTabIndex: 0,
      itemList: [
        // { title: '标题1', tags: ['标签A', '标签b', '标签g', '标签h', '标签u', '标签Ar'], author: '作者甲', time: '2023-04-01', fileNum: 1 },
        // { title: '标题2', tags: ['标签A'], author: '作者甲', time: '2023-04-01', fileNum: 2 },
        // { title: '标题3', tags: ['标签A'], author: '作者甲', time: '2023-04-01', fileNum: 4 }
        // 添加更多条目...
      ],
      isLoading: false, // 加载状态
      page: 1, // 用于分页加载的页数
      hasMore: true, // 新增：表示是否有更多数据
      dynamicHeight: ''
    }
  },
  // computed: {
  //   dynamicHeight() {
  //     return this.listNum * 60
  //   }
  // },
  created() {
    this.clear()
    this.oprate(this.name)
    this.loadData()
  },
  mounted() {
    this.$refs.scrollContainer.addEventListener('scroll', this.handleScroll)
  },
  beforeDestroy() {
    // 组件销毁前移除滚动事件监听器
    this.$refs.scrollContainer.removeEventListener('scroll', this.handleScroll)
  },
  methods: {
    oprate(val) {
      if (val === 'newRelease') {
        this.tiltle = '最新发布'
        // this.dynamicHeight = 280
      } else if (val === 'newLook') {
        this.tiltle = '最近浏览'
        // this.dynamicHeight = 280
      } else if (val === 'myAttion') {
        this.tiltle = '我的关注'
        // this.dynamicHeight = 380
      } else {
        this.tiltle = ''
      }
    },
    getClass(role) {
      if (this.name !== 'newLook' || role === 'view_download' || role === 'view') return 'list-item'
      else return 'list-item-noclick'
    },
    toPage() {
      if (this.name === 'newRelease') {
        this.$router.push({
          path: '/knowledgeCenter/knowledgeList'
        })
      } else if (this.name === 'newLook') {
        this.$router.push({
          path: '/knowledgeCenter/recnetlyBrowsed'
        })
      } else if (this.name === 'myAttion') {
        this.$router.push({
          path: '/knowledgeCenter/knowledgeList',
          query: { tab: 'ation' }
        })
      }
    },
    handleClick(tab) {
      // console.log(tab)
      this.hasMore = true
      // this.isLoading = false
      this.avtiveTabIndex = tab.index
      this.page = 1
      this.itemList = []
      this.loadAttenList(this.tabLand[tab.index].id)
    },
    clear() {
      this.tiltle = ''
      this.tabLand = []
      this.activeTab = ''
      this.avtiveTabIndex = 0
      this.page = 1
      this.itemList = []
    },
    loadAttenList(id) {
      if (!this.isLoading && this.hasMore) {
        const formData = {
          pageNum: this.page,
          pageSize: 8,
          filterFlag: 1
        }
        this.isLoading = true
        if (id) {
          formData.catalogyIdList = [id]
          formData.orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
        } else {
          if (id == 0 && this.name === 'myAttion') {
            formData.catalogyIdList = this.tabLand.map(i => i.id).filter(i => i !== 0)
            formData.orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
          } else {
            this.$message.warning('未获取到关注的目录')
            return false
          }
        }
        this.$commonPost('knowledge', 'knowledgeList', formData).then(res => {
          if (res.code == 200) {
            const newData = res?.result?.rows ?? []
            this.itemList = this.itemList.concat(newData)
            this.isLoading = false
            // 模拟最终加载完毕的情况
            if (newData.length < 8) {
              // 假设当加载的数据不足一页时，表示已无更多数据
              this.hasMore = false
            }
          }
        })
      }
    },
    loadData() {
      if (!this.isLoading && this.hasMore) {
        const params = {
          pageNum: this.page,
          pageSize: 5,
          orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
        }
        this.isLoading = true
        if (this.name == 'newLook') {
          this.$commonGet('knowledge', 'selfReadPageQuery', params).then(res => {
            if (res.code == 200) {
              const newData = res?.result?.rows ?? []
              this.itemList = this.itemList.concat(newData)
              this.isLoading = false
              // 模拟最终加载完毕的情况
              if (newData.length < 5) {
                // 假设当加载的数据不足一页时，表示已无更多数据

                this.hasMore = false
              }
            }
          })
        } else if (this.name == 'newRelease') {
          this.$commonPost('knowledge', 'newPageQuery', params).then(res => {
            if (res.code == 200) {
              const newData = res?.result?.rows ?? []
              this.itemList = this.itemList.concat(newData)
              this.isLoading = false
              // 模拟最终加载完毕的情况
              if (newData.length < 5) {
                // 假设当加载的数据不足一页时，表示已无更多数据
                this.hasMore = false
              }
            }
          })
        } else if (this.name == 'myAttion') {
          this.$commonGet('knowledge', 'favorCatalogyList').then(res => {
            if (res.code == 200) {
              this.tabLand = res?.result ?? []
              this.isLoading = false
              if (this.tabLand && Array.isArray(this.tabLand) && this.tabLand.length) {
                this.tabLand.unshift({
                  name: '全部',
                  id: 0
                })
                this.activeTab = this.tabLand[0].name
                this.avtiveTabIndex = 0
                this.loadAttenList(this.tabLand[this.avtiveTabIndex].id)
              }
            }
          })
        }
      }
    },
    //跳转事项详情
    toDetail(val, type) {
      const query = {
        id: val.id,
        type: type
      }
      this.$router.push({
        path: '/knowledgeCenter/knowledgeView',
        query: query
      })
    },
    toList() {
      this.$router.push({
        path: '/knowledgeCenter/knowledgeList'
      })
    },
    computedFileLength(dataObject) {
      let totalLength = 0
      // 检查fileAttachList属性是否存在并累加长度
      if (dataObject && dataObject.fileAttachList && Array.isArray(dataObject.fileAttachList)) {
        totalLength += dataObject.fileAttachList.length
      }
      // 检查immediatelyDisplayList属性是否存在并累加长度
      if (dataObject && dataObject.immediatelyDisplayList && Array.isArray(dataObject.immediatelyDisplayList)) {
        totalLength += dataObject.immediatelyDisplayList.length
      }
      // 返回两个数组长度的和
      return totalLength
    },
    handleScroll() {
      const container = this.$refs.scrollContainer
      const { scrollTop, clientHeight, scrollHeight } = container
      // 判断是否滚动到底部，留有小余量以触发动作
      if (scrollTop + clientHeight >= scrollHeight - 20) {
        if (!this.isLoading && this.hasMore) this.page++
        if (this.name == 'myAttion') this.loadAttenList(this.tabLand[this.avtiveTabIndex].id)
        else this.loadData()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.my-component {
  width: 100%;
  height: 100%;
  &::v-deep .el-tabs__header {
    margin: 0 15px 0 15px;
  }
  &::v-deep .el-tabs__nav-wrap.is-scrollable {
    padding: 0 30px 0 0;
    .el-tabs__nav-prev {
      left: auto;
      right: 15px;
    }
  }
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  padding: 0 20px;
  // margin-top: 10px;
  .header-left {
    display: flex;
    align-items: center;
    i {
      color: #409eff;
      margin: 0 10px 0 15px;
    }
    :hover.header-setting {
      cursor: pointer;
    }
  }
  .header-title {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
  }

  .more-btn {
    color: #409eff;
    font-size: 14px;
  }
}

.list-container {
  padding: 5px 15px 15px 15px;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  // max-height: 300px;
}
.loading {
  text-align: center;
}
.list-item {
  margin: 10px 0;
  gap: 5px;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  .item-title {
    line-height: 20px;
  }
  &:hover {
    cursor: pointer;
    .item-title {
      color: #409eff;
    }
  }
}
.list-item-noclick {
  margin: 10px 0;
  gap: 5px;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  .item-title {
    line-height: 20px;
  }
}

.item-title {
  margin-bottom: 4px;
  font-size: 16px;
  .icon {
    margin-left: 10px;
    color: #7f7f7f;
  }
}

.item-details {
  display: flex;
  justify-content: space-around;
  .item-tags {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    white-space: nowrap; /* 不换行 */
    overflow: hidden; /* 隐藏超出部分 */
    text-overflow: clip; /* 防止默认的省略号显示，可选 */
    height: 20px;
    .placeholder {
      width: 1px;
      height: 100%;
      color: transparent;
    }
    .item-tag {
      height: 20px;
      margin-right: 5px;
      font-size: 12px;
      border-radius: 5px !important;
      background-color: #f2f4f6;
      color: #808182;
      border: none;
      flex-shrink: 0; // label 不收缩，长度为内容长度
      & + .item-tag {
        margin-left: 5px;
      }
    }
  }
  .item-author-time {
    width: 330px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    font-size: 13px;
    color: #7f7f7f;
    overflow: hidden;
    .item-author,
    .item-time {
      margin-right: 8px;
    }
  }
}
.noList {
  width: 100%;
  height: 100%;
  display: flex;
  /* 主轴方向上的对齐方式，让内容居中 */
  justify-content: center;
  /* 交叉轴方向上的对齐方式，让内容居中 */
  align-items: center;
  /* 保证图片和文字都在同一行，图片之后的文字自然跟随 */
  flex-direction: column;
  .image {
    /* 图片宽高为父元素一半 */
    max-width: 30%;
    max-height: 30%;
    /* 保持图片原始宽高比 */
    object-fit: cover;
  }
  .textDiv {
    margin-top: 10px; /* 在图片和文字之间添加一点间距 */
    font-size: 14px;
    text-align: center; /* 文字居中 */
    .toListSpan {
      &:hover {
        cursor: pointer;
        color: #409eff;
      }
    }
  }
}
.has-tabland {
  height: calc(100% - 70px);
}
</style>
