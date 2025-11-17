<template>
  <card-title title="轮播图管理">
    <div class="custom-carousel">
      <div class="padding20">
        <span style="font-size: 14px">所属组织：</span
        ><el-select v-model="ownerOrganId" placeholder="请选择" @change="changeOrg">
          <el-option v-for="item in sysCodeList" :key="item.orgId" :label="item.orgName" :value="item.orgId"> </el-option>
        </el-select>
      </div>
      <el-carousel :autoplay="baseInfo.swiper_facts.type === 'auto'" trigger="click" height="200px" class="left-carousel">
        <el-carousel-item v-for="item in newsList" :key="item.filePath">
          <div class="carousel-content">
            <div class="carousel-image">
              <img :src="item.filePath" alt="Image" />
            </div>
            <div class="carousel-text">
              <h1>{{ item.title }}</h1>
              <p v-html="item.newsContent"></p>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>
    <div style="margin-top: 20px">
      <tr-block-form ref="baseInfoForm" label-width="auto" :data="baseInfo" :span-size="1" :form-items="baseForm.formItems">
        <template #wzxs>
          <el-radio-group v-model="baseInfo.news_facts.type">
            <el-radio label="fixed">固定最新文章数</el-radio>
            <el-radio label="hot">热度时限</el-radio>
          </el-radio-group>
          <el-input-number
            v-model="baseInfo.news_facts.fact"
            style="margin-left: 20px"
            :precision="0"
            :step="1"
            :min="1"
            :max="20"
            label="描述文字"
          ></el-input-number>
          {{ baseInfo.news_facts.type === 'fixed' ? '条' : '小时' }}
        </template>
        <template #lbfs>
          <el-radio-group v-model="baseInfo.swiper_facts.type">
            <el-radio label="auto">自动轮播</el-radio>
            <el-radio label="manu">手动轮播</el-radio>
          </el-radio-group>

          <el-input-number
            v-show="baseInfo.swiper_facts.type === 'auto'"
            v-model="baseInfo.swiper_facts.fact"
            style="margin-left: 20px"
            :precision="0"
            :step="1"
            :min="1"
            :max="20"
            label="描述文字"
          ></el-input-number>
          <span v-show="baseInfo.swiper_facts.type === 'auto'" style="margin-left: 5px">秒</span>
        </template>
      </tr-block-form>
      <div class="footer">
        <el-button @click="cancel">返 回</el-button>
        <el-button type="primary" @click="submit">保 存</el-button>
      </div>
    </div>
  </card-title>
</template>
<script>
import noImg from '@/assets/images/noImg.png'
import CardTitle from '@/components/CardTitleNewStyle.vue'
import src from 'vue-contextmenujs/src'
export default {
  name: 'carousel-manage',
  components: {
    CardTitle
  },
  data() {
    return {
      sysCodeList: [],
      ownerOrganId: '',

      baseForm: {
        formItems: [
          {
            label: '文章显示',
            slotName: 'wzxs',
            span: 2
          },
          {
            label: '轮播方式',
            slotName: 'lbfs',
            span: 1
          }
        ]
      },
      newsList: [{ filePath: noImg, title: 'XXXXX', newsContent: 'xxxx' }],

      baseInfo: {
        news_facts: {
          type: 'fixed',
          fact: 1
        },
        swiper_facts: {
          type: 'auto',
          fact: 1
        }
      }
    }
  },
  async mounted() {
    await this.getListBySysCodeList()
    this.getList()
  },
  methods: {
    async getListBySysCodeList() {
      return this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['news_center'] }).then(res => {
        if (res.code === 200) {
          this.sysCodeList = res.result
          if (res.result.length) {
            this.ownerOrganId = res.result[0].orgId
          }
        }
      })
    },
    changeOrg() {
      this.getList()
    },
    getList() {
      this.$commonGet('newsCenter', 'newEditCarouse', { ownerOrganId: this.ownerOrganId }).then(res => {
        if (res.code === 200) {
          res.result.newsList.map(item => {
            item.filePath = item.coverFile ? item.coverFile[0].filePath : noImg
          })
          this.newsList = res.result.newsList
          this.baseInfo = res.result.configValue
            ? JSON.parse(res.result.configValue)
            : {
                news_facts: { type: 'fixed', fact: 1 },
                swiper_facts: { type: 'auto', fact: 1 }
              }
          console.log(this.baseInfo, 1)
        }
      })
    },
    submit() {
      console.log(this.baseInfo, 1212)
      const param = {
        ownerOrganId: this.ownerOrganId,

        configKey: 'NEWS_SWIPER_CONFIG',
        configValue: JSON.stringify(this.baseInfo)
      }
      this.$commonPost('newsCenter', 'newEditCarouse', param).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.getList()
        }
      })
    },
    cancel() {
      this.$router.go(-1)
    }
  }
}
</script>
<style scoped lang="scss">
.left-carousel {
  height: 200px;
  padding: 0 20px;
}
.right-text {
  margin-left: 20px;
  h1 {
    margin-top: 0;
  }
}
.footer {
  margin-top: 30px;
  text-align: center;
}
.custom-carousel .carousel-content {
  display: flex;
  width: 100%; /* Full width of the carousel item */
  /* 移除 align-items: center; 以避免垂直居中 */
}

.custom-carousel .carousel-image {
  width: 400px; /* Fixed width for the image */
  flex-shrink: 0; /* Prevent image from shrinking */
}

.custom-carousel .carousel-image img {
  width: 100%;
  height: auto;
  display: block;
}

.custom-carousel .carousel-text {
  flex-grow: 1; /* Fill the remaining space */
  padding-left: 20px; /* Optional: Add some spacing between image and text */
  box-sizing: border-box;
  /* 移除或调整任何可能影响文本垂直位置的样式 */
}

.custom-carousel .carousel-text p {
  margin: 0;
  font-size: 18px;
  line-height: 1.5;
  color: #333; /* Adjust color as needed */
  /* 可以添加其他样式，如 margin-top 或 padding-top，来调整文本与顶部的间距 */
}

/* Optional: Customize the carousel arrows, indicators, etc. */
.el-carousel__arrow {
  background-color: rgba(0, 0, 0, 0.5);
  color: #fff;
  border-radius: 50%;
}

.el-carousel__arrow:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

/* Optional: Ensure the carousel item takes the full height */
.el-carousel__item {
  height: 100%;
  display: flex;
  //   align-items: center;
}
</style>
