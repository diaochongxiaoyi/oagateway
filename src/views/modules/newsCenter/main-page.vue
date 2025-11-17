<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-08-08 09:02:56
-->
<template>
  <div>
    <card-title-new :search="true" title="新闻主页" @handleSearch="handleSearch">
      <div class="tabs">
        <el-tabs v-model="activeTab" @tab-click="changeTab()">
          <el-tab-pane v-for="item in orgList" :key="item.snameL2" :label="item.snameL2" :name="item.id"></el-tab-pane>
          <!-- <el-tab-pane style="font-weight: bold" label="单位新闻" name="0"></el-tab-pane> -->
          <div class="container">
            <div v-if="headlineList.length" class="headlines">
              <img width="100px" :src="importantNotice" />
              <div>
                <div v-for="item in headlineList" :key="item.title" class="headline">
                  <div class="status-point"></div>
                  <span style="font-weight: 500" @click="pushDetail('tt', item)">{{ item.title }}</span>
                </div>
              </div>
            </div>
            <div>
              <news-carousel
                v-if="slides.length"
                :slides="slides"
                :interval="swiperFacts ? swiperFacts.fact * 1000 : 3000"
                :autoplay="swiperFacts ? swiperFacts.type === 'auto' : true"
              ></news-carousel>
            </div>
            <div class="flexStyle" style="height: 380px">
              <div class="flexItem borde-card">
                <main-recommend-article :summary="mainArticle" @getMore="pushDetail('zt', mainArticle)"></main-recommend-article>
              </div>
              <div class="flexItem">
                <banner-images
                  v-if="firstshortBlock.typeFlag === 'short'"
                  :slides="firstshortBlock.imageUrl"
                  :type="firstshortBlock.type"
                  :autoplay="false"
                ></banner-images>
                <text-list-component
                  v-if="firstshortBlock.typeFlag === 'noType'"
                  class="borde-card"
                  title="专题"
                  :data-list="firstshortBlock"
                  type="zt"
                ></text-list-component>
              </div>
            </div>
            <div class="flexStyle">
              <div
                v-for="(item, index) in shortBlock"
                :key="index"
                :class="[item.typeFlag === 'long' ? 'flexItemAll' : 'flexItemHalf item']"
              >
                <!-- <text-list-component v-if="Array.isArray(item)" :data-list="item" title="专题" type="special"></text-list-component> -->
                <banner-images
                  v-if="item.typeFlag === 'long' || item.typeFlag === 'short'"
                  :type="item.type"
                  :slides="item.imageUrl"
                ></banner-images>
                <text-list-component
                  v-if="item.typeFlag === 'noType'"
                  :id="item.id"
                  class="borde-card"
                  :data-list="Array.isArray(item) ? item : item.columnNews"
                  :title="Array.isArray(item) ? '专题' : item.name"
                  :type="Array.isArray(item) ? 'zt' : 'lm'"
                ></text-list-component>
              </div>
            </div>
          </div>
        </el-tabs>
      </div>
    </card-title-new>
  </div>
</template>

<script>
import noImg from '@/assets/images/noImg.png'
import CardTitleNew from '@/components/CardTitleNewStyle'
import newsCarousel from './common/newsCarousel.vue'
import mainRecommendArticle from './common/mainRecommendArticle.vue'
import bannerImages from './common/shortImages.vue'
import textListComponent from './common/textListComponent.vue'
export default {
  name: 'all-news',
  components: {
    CardTitleNew,
    newsCarousel,
    mainRecommendArticle,
    bannerImages,
    textListComponent
  },
  data() {
    return {
      activeTab: '',
      importantNotice: require('@/assets/images/importantNotice.png'),
      shortBlock: [], //把轮播和主题和栏目拼一起的新闻
      firstshortBlock: [], //主推旁边的第一个短块新闻
      headlineList: [],
      swiperFacts: {},
      slides: [],
      mainArticle: {},
      shortImageList: [],
      orgList: []
    }
  },
  async created() {
    await this.getUserUnitList()
    await this.newhomePage()``
  },
  methods: {
    async getUserUnitList() {
      return this.$commonPost('newsCenter', 'getUserUnitList').then(res => {
        if (res.code === 200) {
          res.result.forEach(item => {
            item.id = item.id.toString() // 确保 id 是字符串类型
          })
          this.orgList = res.result || []
          if (this.orgList.length > 0) {
            this.activeTab = localStorage.getItem('activeTab') || this.orgList[this.orgList.length - 1].id
          }
        }
      })
    },
    async newhomePage() {
      this.firstshortBlock = []
      this.shortBlock = []
      this.$commonGet('newsCenter', 'newhomePage', { ownerOrganIds: this.activeTab }).then(res => {
        if (res.code === 200) {
          this.headlineList = res.result.headNews
          res.result.swiperNews.map(item => {
            if (item.coverFile) {
              item.imageUrl = item.coverFile[0].filePath
            } else {
              item.imageUrl = noImg
            }
          })
          res.result.topicVos.map(item => {
            if (item.coverFile) {
              item.imageUrl = item.coverFile[0].filePath
            } else {
              item.imageUrl = noImg
            }
          })

          res.result.bannerVos.forEach(item => {
            // 获取 imageModels 中每个 images[0].filePath 的值
            item.imageUrl = item.imageModels.map(model => ({
              imageUrl: model.images[0].filePath,
              config: model
            }))
          })
          res.result.columnVos.forEach(item => {
            // 获取 imageModels 中每个 images[0].filePath 的值
            item.imageUrl = item.columnNews.map(model => {
              if (model.coverFile) {
                model.imageUrl = model.coverFile[0].filePath
              } else {
                model.imageUrl = noImg
              }
            })
          })
          res.result.topicVos.map(item => {
            if (item.coverFile) {
              item.imageUrl = item.coverFile[0].filePath
            } else {
              item.imageUrl = noImg
            }
          })
          this.slides = res.result.swiperNews
          this.swiperFacts = res.result.swiper_facts
          this.mainArticle = res.result.recommendNews ? res.result.recommendNews[0] : {}
          const arr = [res.result.topicVos || [], ...(res.result.columnVos || [])]
          res.result.bannerVos.forEach(banner => {
            const index = banner.locIndex
            if (index >= 0 && index < arr.length) {
              arr.splice(index, 0, banner)
            } else {
              arr.push(banner)
            }
          })
          arr.forEach(item => {
            if (!item.type) {
              item.typeFlag = 'noType'
            } else {
              if (item.type === 'long_single' || item.type === 'long_swiper') {
                item.typeFlag = 'long'
              } else {
                item.typeFlag = 'short'
              }
            }
          })

          this.shortBlock = arr
          if (this.shortBlock[0].typeFlag === 'long') {
            this.firstshortBlock = []
          } else {
            this.firstshortBlock = this.shortBlock[0]
            this.shortBlock.shift()
          }
        }
      })
    },
    pushDetail(val, param) {
      console.log(val, param)
      if (val === 'tt' || val === 'zt') {
        this.$router.push({
          path: '/newsCenter/myNews/view',
          query: {
            id: param.id
          }
        })
        // window.open('/newsCenter/myNews/view?id=' + param.id, '_blank')
      }
    },
    changeTab(val) {
      this.newhomePage()
      localStorage.setItem('activeTab', this.activeTab)
    },
    handleSearch(val) {
      if (val === '') {
        this.$message.warning('请输入检索内容')
        return
      }
      // window.open('/newsCenter/allNews?keyWord=' + this.searchInput, '_blank')
      this.$router.push({
        path: '/newsCenter/allNews',
        query: {
          keyWord: val
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.flexStyle {
  display: flex;
  width: 100%;
  margin-bottom: 20px;
  flex-wrap: wrap;
  .flexItem {
    flex: 1;
  }
  .flexItem:not(:last-child) {
    margin-right: 10px; /* 只给第一个元素添加右边距 */
  }
  .item:nth-child(2n + 1) {
    margin-right: 10px;
  }
  .flexItemHalf {
    width: calc(50% - 5px);
    height: 380px;
    margin-bottom: 10px;
  }
  .flexItemAll {
    width: 100%;
  }
}
.headlines {
  display: flex;
  padding: 10px 0px;
  .headline {
    margin-left: 30px;
    display: flex;
    align-items: center;
    gap: 20px;
    font-size: 16px;
    line-height: 32px;
    &:hover {
      color: #409ef4;
      cursor: pointer;
    }
    .status-point {
      display: inline-block;
      width: 10px;
      height: 10px;

      background: #999;
      border-radius: 50%;
    }
    .iconImg {
      width: 16px;
      height: 16px;
    }
  }
}
.tabs {
  padding: 20px 28px 0 28px;
}
.borde-card {
  border: 1px solid #f3f3f3;
  border-radius: 4px;
}
::v-deep .el-tabs__nav-wrap::after {
  display: none;
}
</style>
