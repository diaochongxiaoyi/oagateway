<template>
  <div class="carousel-with-content">
    <el-carousel
      style="width: 100%"
      :interval="interval"
      :autoplay="autoplay"
      :type="type"
      arrow="hover"
      :height="carouselHeight"
      indicator-position="outside"
    >
      <el-carousel-item v-for="(slide, index) in slides" :key="index">
        <div class="carousel-slide" @click="pushDetail(slide)">
          <div class="carousel-image" :style="{ backgroundImage: `url(${slide.imageUrl})` }"></div>
          <div class="carousel-content">
            <div class="ellipsis">{{ slide.title }}</div>
            <p class="content" v-html="slide.contentAbstract"></p>
          </div>
        </div>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script>
import { Carousel, CarouselItem } from 'element-ui'

export default {
  name: 'news-carousel',
  components: {
    [Carousel.name]: Carousel,
    [CarouselItem.name]: CarouselItem
  },
  props: {
    slides: {
      type: Array,
      required: true
    },
    autoplay: {
      type: Boolean,
      default: true
    },
    interval: {
      type: Number,
      default: 5000 // 默认轮播间隔时间
    },
    type: {
      type: String,
      default: 'slide' // 默认轮播类型
    },
    carouselHeight: {
      type: String,
      default: '200px' // 默认轮播高度
    }
  },
  methods: {
    pushDetail(val) {
      console.log(val, 101)
      // window.open('/newsCenter/myNews/view?id=' + val.id, '_blank')
      this.$router.push({
        path: '/newsCenter/myNews/view',
        query: {
          id: val.id
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.carousel-with-content {
  margin: 20px 0;
  padding: 20px 0 10px 0;
  border: 1px solid #f1f1f1;
  display: flex;
  width: 100%;
  position: relative;
}

.carousel-slide {
  cursor: pointer;
  display: flex;
  height: 100%;
}

.carousel-image {
  width: 30%;
  height: 100%;
  background-size: cover;
  background-position: center;
}

.carousel-content {
  width: 70%;
  overflow: hidden;

  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: start;
}

.carousel-content h2 {
  margin-bottom: 10px;
  height: 35px;
  text-align: center;
}

.carousel-content p {
  color: #666;
  flex: 1;
}

/* 样式调整 */

::v-deep .el-carousel__indicators {
  bottom: 10px;
  justify-content: center;
}

::v-deep .el-carousel__indicator {
  margin: 0 5px;
}

::v-deep .el-carousel__button {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

::v-deep .el-carousel__button.is-active {
  background-color: #333;
}
.ellipsis {
  height: 45px;
  font-weight: bold;
  font-size: 20px;
  white-space: nowrap; /* 禁止换行 */
  text-overflow: ellipsis; /* 超出部分显示省略号 */
}
.content {
  line-height: 1.5;
  display: -webkit-box; /* 使用 flexbox 以实现多行文本裁剪 */
  -webkit-line-clamp: 5; /* 限制显示的行数 */
  -webkit-box-orient: vertical; /* 设置盒子方向为纵向 */
  overflow: hidden; /* 隐藏超出的文本 */
  text-overflow: ellipsis; /* 超出时显示省略号 */
}
</style>
