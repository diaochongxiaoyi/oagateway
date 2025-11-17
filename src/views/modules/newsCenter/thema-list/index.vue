<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-11-05 09:06:08
-->
<template>
  <card-title-new title="新闻专题" @handleSearch="handleSearch">
    <div class="search-and-list">
      <div class="list-section">
        <div class="left">
          <el-tabs v-model="activeTab" @tab-click="handleTabClick">
            <el-tab-pane label="集团专题" name="1"></el-tab-pane>
            <el-tab-pane label="单位专题" name="0"></el-tab-pane>
          </el-tabs>
          <div class="list-content">
            <li v-for="(item, index) in data" :key="index" class="list-content-item">
              <img :src="item.imageUrl" alt="" />
              <div class="list-content-item-right" @click="pushDeatil(item.id, 'zt')">
                <div class="list-content-item-title">{{ item.title }}</div>
                <div class="list-content-item-content">{{ item.guideText }}</div>
                <div class="list-content-item-time">{{ item.createTime }}</div>
              </div>
            </li>
          </div>
        </div>

        <div class="right1">
          <div class="rightList list1">
            <div class="rightTit">
              <img :src="point3" alt="" />
              <div class="right-title">推荐新闻</div>
            </div>
            <div class="right-content">
              <li v-for="(item, index) in items" :key="index" class="item">
                <div class="items">
                  <span class="right-index">{{ index + 1 }}</span
                  ><span style="cursor: pointer" @click="pushDeatil(item.id, 'xw')">{{ item.title }}</span>
                </div>
              </li>
            </div>
          </div>
          <div class="rightList">
            <div class="rightTit">
              <img :src="point3" alt="" />
              <div class="right-title">推荐专题</div>
            </div>
            <div class="right-content">
              <li v-for="(item, index) in itemsTopic" :key="index" style="cursor: pointer" @click="pushDeatil(item.id, 'zt')">
                <div class="right-top">
                  <img class="img" :src="item.imageUrl" alt="" />
                  <div class="list-content-item-content">{{ item.title }}</div>
                  <!-- <div class="list-content-item-content">{{ item.guideText }}</div> -->
                  <div></div>
                </div>
              </li>
            </div>
          </div>
        </div>
      </div>
    </div>
  </card-title-new>
</template>
<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
import noImg from '@/assets/images/noImg.png'
export default {
  name: 'view',
  components: {
    CardTitleNew
  },
  data() {
    return {
      point3: require('@/assets/images/point3.png'),
      items: [],
      itemsTopic: [],
      activeTab: '1',
      data: []
    }
  },
  mounted() {
    this.activeTab = localStorage.getItem('activeTab')
    this.newhomeRecommend()
    this.loadData()
    this.newhomeRecommendTopic()
  },
  methods: {
    pushDeatil(val, type) {
      if (type === 'zt') {
        this.$router.push({
          path: `/newsCenter/thema/view`,
          query: {
            id: val
          }
        })
      } else {
        this.$router.push({
          path: '/newsCenter/myNews/view',
          query: { id: val }
        })
      }
    },
    newhomeRecommendTopic() {
      this.$commonGet('newsCenter', 'newhomeRecommendTopic').then(res => {
        if (res.code === 200) {
          res.result.map(item => {
            if (item.coverFile) {
              item.imageUrl = item.coverFile[0].filePath
            } else {
              item.imageUrl = noImg
            }
          })
          this.itemsTopic = res.result
        }
      })
    },
    loadData(val) {
      const param = {
        groupFlag: localStorage.getItem('activeTab')
      }
      this.$commonGet('newsCenter', 'newhomeTopic', param).then(res => {
        if (res.code == 200 && res.result) {
          res.result.map(item => {
            if (item.coverFile) {
              item.imageUrl = item.coverFile[0].filePath
            } else {
              item.imageUrl = noImg
            }
          })
          this.data = res.result
        } else {
          this.data = []
        }
      })
    },
    handleTabClick(val) {
      localStorage.setItem('activeTab', this.activeTab)
      this.loadData()
    },
    newhomeRecommend() {
      this.$commonGet('newsCenter', 'newhomeRecommend').then(res => {
        if (res.code === 200) {
          this.items = res.result
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.search-and-list {
  display: flex;
  // flex-direction: column;
  height: 100%;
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
  width: calc(100vw - 200px - 390px);
}
.all {
  width: calc(100vw - 390px);
}
.left {
  padding: 10px;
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
  padding: 10px;
  background-color: #fff;
  .list-content-item {
    display: flex;
    height: 100px;
    gap: 30px;
    margin-bottom: 20px;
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
      .list-content-item-content {
        color: #7f7f7f;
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
.right-1 {
  height: 420px;
}
.right-top {
  display: flex;
  .img {
    width: 70px !important;
  }
  .list-content-item-content {
    display: flex;
    align-items: center; /* 垂直居中 */
    justify-content: flex-start; /* 水平对齐，可以根据需要调整 */
    margin-left: 30px;
    font-size: 16px;
    line-height: 1.2em;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
.right1 {
  border-left: 10px solid #f1f1f1;
  .rightList {
    border: none;
  }
  .list1 {
    border-bottom: 10px solid #f1f1f1;
  }
}
</style>
