<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-09 14:12:35
-->
<template>
  <div class="db-design-wrap">
    <!-- <el-row style="padding-top: 5px; padding-bottom: 5px">
      <i :class="config.customize.icon" style="margin-left: 20px; font-size: 28px"></i>
      <span style="font-size: 28px; padding-left: 20px; font-weight: 500">{{ config.customize.title }}</span>
      <span style="font-size: 18px; padding-left: 20px">{{ config.customize.subTitle }}</span>
    </el-row> -->
    <!-- :border="this.config.customize.border" -->
    <!-- 轮播组件 -->
    <el-carousel
      :autoplay="config.customize.autoplay"
      style="height: calc(100% - 0px)"
      :interval="config.customize.interval * 1000"
      :indicator-position="content.length > 1 ? 'outside' : 'none'"
    >
      <!-- 轮播项 -->
      <el-carousel-item v-for="item in content" :key="item.src">
        <!-- 图片 -->
        <el-image
          v-loading="item.loading"
          :src="item.src"
          :fit="config.customize.fitMethod"
          style="width: 100%; position: relative; height: calc(100% - 0px)"
          draggable="false"
        >
        </el-image>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>

<script>
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
export default {
  name: 'index',
  mixins: [paramsMixins, commonMixins, linkageMixins],
  props: {
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      updateKey: 0,
      imageList: []
    }
  },
  computed: {
    // 把预置图片和接口获取图片做合并
    content() {
      if (this.config.option.data instanceof Array) {
        return [...this.config.option.data, ...this.imageList]
      } else {
        return [...this.imageList]
      }
    }
  },
  watch: {
    'config.customize.imageList': {
      handler(newVal) {
        this.setImageUrl(newVal)
      },
      immediate: true
    }
  },
  created() {},
  mounted() {
    console.log(this.imageList)
  },
  methods: {
    async setImageUrl(val) {
      // 若有图片删减则全量获取
      if (this.imageList.length > val.length) {
        this.imageList = []
      } else {
        for (let i = 0; i < val.length; i++) {
          if (!this.imageList[i] || this.imageList[i].id !== val[i].id) {
            const res = await this.$commonGet(
              'common',
              'downloadFile',
              { file: val[i].fileUri || val[i].filePath },
              { responseType: 'blob', timeout: 0, hideLoading: true }
            )
            const temp = { ...val[i] }
            const blob = new Blob([res.data], { type: 'image/jpeg' })
            temp.src = window.URL.createObjectURL(blob)
            temp.loading = false
            this.imageList.splice(i, 1, temp)
          }
        }
      }
    },
    async dataFormatting(config, data) {
      let dataList = []
      const content = data.result.content
      if (content instanceof Array) {
        for (let i = 0; i < content.length; i++) {
          await this.$commonGet(
            'common',
            'downloadFile',
            { file: content[i][config.dataSource.metricFieldList[0]], ext: 1 },
            { responseType: 'blob', timeout: 0, hideLoading: true }
          ).then(res => {
            const blob = new Blob([res.data], { type: 'image/jpeg' })
            const temp = {
              src: window.URL.createObjectURL(blob)
            }
            dataList.push(temp)
          })
        }
      } else {
        dataList = {
          src: content[config.dataSource.metricFieldList[0]]
        }
      }
      config.option = {
        ...config.option,
        data: dataList
      }
      return config
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
::v-deep .el-carousel__container {
  height: 100%;
  width: 100%;
  position: relative;
}
::v-deep .el-carousel {
  height: 100%;
  width: 100%;
  position: relative;
  overflow: hidden;
  .el-carousel__indicators {
    position: absolute;
    bottom: 0px;
    left: 0;
    width: 100%;
    height: 30px;
    // display: block;
    background-color: rgba(85, 85, 85, 0);
    display: flex;
    // margin-bottom: 10px;
    justify-content: flex-end;
    // transform: translate(-50%, -50%);
    // justify-content: flex-end;
    .el-carousel__indicator {
      flex: 0 1 auto;
      .el-carousel__button {
        border-radius: 50%;
        width: 6px;
        height: 6px;
      }
    }
  }
}
</style>
