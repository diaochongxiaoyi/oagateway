<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-11-05 09:06:08
-->
<template>
  <div class="search-and-list">
    <div class="search-and-list">
      <div class="list-section">
        <div class="left">
          <card-title-new :title="title">
            <div class="list-content">
              <div class="title-content">
                <div class="content-left">
                  <h2 class="contentcolor">{{ data.title }}</h2>
                  <div class="dd">
                    <div class="left-dd backcolor">导读</div>
                    <div class="dd-content contentcolor">{{ data.guideText }}</div>
                  </div>
                </div>
                <el-image class="img" :src="data.coverFile ? data.coverFile[0].filePath : noImg"></el-image>
              </div>
              <div class="bottom-content">
                <div class="left-content">
                  <div class="list-content">
                    <li v-for="(item, index) in data.topicNews" :key="index" class="list-content-item">
                      <img :src="item.imageUrl" alt="" />
                      <div class="list-content-item-right" @click="pushDeatil(item.id, 'xw')">
                        <div class="list-content-item-title">{{ item.title }}</div>
                        <div class="list-content-item-content" v-html="item.contentAbstract"></div>
                        <div class="list-content-item-time">{{ item.publishTime }}</div>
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
                <!-- <div class="right">
                  <div class="right-1">
                    <div class="right-title">推荐新闻</div>
                    <div class="right-content">
                      <li v-for="(item, index) in items" :key="index">
                        <span class="right-index">{{ index + 1 }}</span
                        ><span style="cursor: pointer" @click="pushDeatil(item.id, 'xw')">{{ item.title }}</span>
                      </li>
                    </div>
                  </div>
                  <div class="right-2">
                    <div class="right-title">推荐专题</div>
                    <div class="right-content">
                      <li v-for="(item, index) in itemsTopic" :key="index" style="cursor: pointer" @click="pushDeatil(item.id, 'zt')">
                        <div>{{ item.title }}</div>
                        <div class="right-top">
                          <img class="img" :src="item.imageUrl" alt="" />
                          <div class="list-content-item-content">{{ item.guideText }}</div>
                          <div></div>
                        </div>
                      </li>
                    </div>
                  </div>
                </div> -->
              </div>
              <!-- <li v-for="(item, index) in data" :key="index" class="list-content-item">
              <img :src="item.imageUrl" alt="" />
              <div class="list-content-item-right" @click="pushDeatil(item.id, 'zt')">
                <div class="list-content-item-title">{{ item.title }}</div>
                <div class="list-content-item-content">{{ item.guideText }}</div>
                <div class="list-content-item-time">{{ item.createTime }}</div>
              </div>
            </li> -->
            </div>
          </card-title-new>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import noImg from '@/assets/images/noImg.png'
import CardTitleNew from '@/components/CardTitleNewStyle'
export default {
  name: 'view',
  components: {
    CardTitleNew
  },
  data() {
    return {
      point3: require('@/assets/images/point3.png'),
      items: [],
      title: '',
      itemsTopic: [],
      activeTab: '',
      data: []
    }
  },
  watch: {
    // 监听路由的变化
    $route(to, from) {
      // ... 执行你的逻辑，比如根据路由变化更新数据
      if (to.path === from.path) {
        this.newhomeRecommend()
        this.loadData()
        this.newhomeRecommendTopic()
      }
    }
  },
  mounted() {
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
      this.$commonGet('newsCenter', 'newhomeTopicDetail', { id: this.$route.query.id }).then(res => {
        if (res.code == 200 && res.result) {
          res.result.topicNews &&
            res.result.topicNews.map(item => {
              if (item.coverFile) {
                item.imageUrl = item.coverFile[0].filePath
              } else {
                item.imageUrl = noImg
              }
            })
          this.title = '新闻专题'
          this.data = res.result
        } else {
          this.data = []
        }
      })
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
  // display: flex;
}
.half {
  width: calc(100vw - 200px - 390px);
}
.all {
  width: calc(100vw - 390px);
}
.left {
  // padding: 10px;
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
  .title-content {
    display: flex;
    padding: 20px 30px;
    border-bottom: 10px solid #f1f1f1;
    .content-left {
      width: calc(100% - 360px - 30px);
      margin-right: 30px;
      .contentcolor {
        // color: #2e74b5;
      }
      .dd {
        height: 140px;

        margin-top: 20px;
        background: rgb(242, 242, 242);
        display: flex;

        .left-dd {
          height: 100%;
          width: 70px;
          font-size: 15px;
          font-weight: 800;
          display: flex;
          justify-content: center; /* 水平居中 */
          align-items: center; /* 垂直居中 */
          writing-mode: vertical-rl;
          text-orientation: upright;
          letter-spacing: 1em; /* 增加字符间距，可根据需要调整 */
          line-height: 2em; /* 增加行间距，可根据需要调整 */
          width: 80px;
        }
        .dd-content {
          width: 110%;
          padding: 20px;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 4; /* 限制为3行 */
          overflow: hidden;
          text-overflow: ellipsis;
          line-height: 1.5;
          max-height: 7.4em; /* 3行高度，行高的3倍 */
        }
        .contentcolor {
          line-height: 1.5;
          // color: #2e74b5;
        }
        .backcolor {
          color: #fff;
          background: #2e74b5;
        }
      }
    }
    .img {
      width: 360px;
      height: 200px;
    }
  }
  .list-content-item {
    display: flex;
    height: 100px;
    gap: 30px;
    margin-top: 20px;
    margin-right: 10px;
    img {
      width: 150px;
    }
    .list-content-item-right {
      margin-top: 10px;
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

.bottom-content {
  display: flex;
  padding: 0 0 0 20px;
  .left-content {
    width: 100%;
  }
}
.right1 {
  padding-bottom: 0 !important;
  border-left: 10px solid #f1f1f1;
  .rightList {
    border: none;
  }
  .list1 {
    border-bottom: 10px solid #f1f1f1;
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
}
</style>
