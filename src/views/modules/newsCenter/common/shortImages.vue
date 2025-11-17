<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-08-09 08:50:15
-->
<template>
  <div class="image-carousel">
    <el-carousel
      v-if="type === 'short_swiper' || type === 'long_swiper'"
      :interval="interval"
      :autoplay="autoplay"
      :height="carouselHeight"
      indicator-position="outside"
      arrow="hover"
    >
      <el-carousel-item v-for="(slide, index) in slides" :key="index">
        <div class="carousel-image" :style="{ backgroundImage: `url(${slide.imageUrl})`, height: '100%' }" @click="pushDetail(slide)"></div>
      </el-carousel-item>
    </el-carousel>
    <el-image
      v-else
      style="cursor: pointer"
      :style="{ height: type === 'short_single' ? '338px' : '200px' }"
      :src="slides[0].imageUrl"
      @click="pushDetail(slides[0])"
    >
      <div slot="error" class="image-slot">
        <i class="el-icon-picture-outline"></i>
      </div>
    </el-image>
  </div>
</template>

<script>
import { Carousel, CarouselItem } from 'element-ui'

export default {
  name: 'short-images',
  components: {
    [Carousel.name]: Carousel,
    [CarouselItem.name]: CarouselItem
  },
  props: {
    slides: {
      type: Array,
      required: true
    },
    config: {
      type: Object,
      default: () => {}
    },
    autoplay: {
      type: Boolean,
      default: true
    },
    type: {
      type: String,
      default: ''
    },
    interval: {
      type: Number,
      default: 5000 // 默认轮播间隔时间
    },
    carouselHeight: {
      type: String,
      default: '200px' // 默认轮播高度
    }
  },
  mounted() {},
  methods: {
    pushDetail(val) {
      if (val.config.locType === 'column') {
        //栏目
        // window.open(`/newsCenter/cloumns/list?id=${val.config.locValue}&name=${val.config.locLabel}`, '_blank')
        this.$router.push({
          path: '/newsCenter/cloumns/list',
          query: {
            id: val.config.locValue,
            name: val.config.locLabel
          }
        })
      } else if (val.config.locType === 'topic') {
        // window.open('/newsCenter/thema/view?id=' + val.config.locValue, '_blank')
        this.$router.push({
          path: '/newsCenter/thema/view',
          query: {
            id: val.config.locValue
          }
        })
        //专题
      } else if (val.config.locType === 'news') {
        //文章
        // window.open('/newsCenter/myNews/view?id=' + val.config.locValue, '_blank')
        this.$router.push({
          path: '/newsCenter/myNews/view',
          query: {
            id: val.config.locValue
          }
        })
      } else {
        this.$message.warning('请用浏览器自行打开：val.config.locLabel')
        // window.open(val.config.locLabel, '_blank')
        //第三方
      }
      console.log(val, 10101)
    }
  }
}
</script>

<style scoped>
.image-carousel {
  width: 100%;
  margin-bottom: 10px;
  position: relative;
}

.carousel-image {
  width: 100%;
  height: 100%;
  cursor: pointer;
  background-size: cover;
  background-position: center;
}

/* 样式调整 */
::v-deep .el-carousel__indicators {
  justify-content: center;
  position: absolute;
  width: 100%;
  z-index: 9999;
  left: 0;
  bottom: 0;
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

/* 隐藏箭头 */
/* ::v-deep .el-carousel__arrow {
  display: none;
} */
</style>
