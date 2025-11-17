<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-19 13:11:20
-->
<template>
  <div class="db-design-wrap">
    <!-- :border="this.config.customize.border" -->
    <!-- <el-row style="padding-top: 5px; padding-bottom: 5px">
      <i :class="config.customize.icon" style="margin-left: 20px; font-size: 28px"></i>
      <span style="font-size: 28px; padding-left: 20px; font-weight: 500">{{ config.customize.title }}</span>
      <span style="font-size: 18px; padding-left: 20px">{{ config.customize.subTitle }}</span>
    </el-row> -->
    <!-- <el-carousel
      :style="spanZindexCss"
      :autoplay="config.customize.autoplay"
      style="height: calc(100% - 0px)"
      :interval="config.customize.interval * 1000"
    >
      <el-carousel-item v-for="(item, index) in content" :key="item.src" style="display: flex; flex-direction: column">
        <el-image
          v-loading="item.loading"
          :src="item.src"
          :fit="config.customize.fitMethod"
          :style="{ width: '100%', position: 'relative', height: config.customize.titleShow === '0' ? 'calc(100% - 30px)' : '100%' }"
          draggable="false"
        >
        </el-image>
        <span>{{ item.title ? item.title : config.customize.imageTitleList[index - config.option.data.length] }}</span>
      </el-carousel-item>
    </el-carousel> -->
    <div v-show="config.styleConfig.styleActive === 0" class="style-list-item">
      <el-carousel
        :style="spanZindexCss"
        :autoplay="config.customize.autoplay"
        style="height: calc(100% - 0px)"
        :interval="config.customize.interval * 1000"
      >
        <el-carousel-item v-for="(item, index) in content" :key="item.src" style="display: flex; flex-direction: column">
          <el-image
            v-loading="item.loading"
            :src="item.src"
            :fit="config.customize.fitMethod"
            :style="{ width: '100%', position: 'relative', height: config.customize.titleShow === '0' ? 'calc(100% - 30px)' : '100%' }"
            draggable="false"
          >
          </el-image>
          <span>{{ item.title ? item.title : config.customize.imageTitleList[index - config.option.data.length] }}</span>
        </el-carousel-item>
      </el-carousel>
    </div>
    <div v-show="config.styleConfig.styleActive === 1" class="style-list-item">
      <el-carousel
        :style="spanZindexCss"
        :autoplay="config.customize.autoplay"
        style="height: calc(100% - 0px)"
        :interval="config.customize.interval * 1000"
      >
        <el-carousel-item v-for="(item, index) in content" :key="item.src" style="display: flex; flex-direction: column">
          <el-image
            v-loading="item.loading"
            :src="item.src"
            :fit="config.customize.fitMethod"
            :style="{
              width: '50%',
              left: '20%',
              position: 'relative',
              height: config.customize.titleShow === '0' ? 'calc(100% - 30px)' : '100%'
            }"
            lazy
            draggable="false"
          >
          </el-image>
          <span>{{ item.title ? item.title : config.customize.imageTitleList[index - config.option.data.length] }}</span>
        </el-carousel-item>
      </el-carousel>
    </div>
  </div>
</template>
<script>
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
import { urlToBase64, base64toBlob } from '@/utils/index'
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
      // 存放预置图片
      imageList: []
    }
  },
  computed: {
    // 把预置图片和接口获取图片做合并
    content() {
      if (this.config.option.data instanceof Array) {
        const temp = [...this.config.option.data, ...this.imageList]
        console.log('content', temp)
        return [...this.config.option.data, ...this.imageList]
      } else {
        console.log('content', this.imageList)
        return [...this.imageList]
      }
    },
    spanZindexCss() {
      return {
        '--bottom': this.config.customize.titleShow == '0' ? '0px' : '0px',
        '--bgc': this.config.customize.titleShow == '0' ? 'rgba(85, 85, 85, 0.76)' : 'rgba(85, 85, 85, 0.76)',
        '--color': this.config.customize.titleShow == '0' ? '#000' : '#fff',
        '--height': this.config.customize.titleShow == '0' ? '30px' : '30px',
        '--line-height': this.config.customize.titleShow == '0' ? '25px' : '30px',
        '--clamp-col': this.config.customize.titleShow == '0' ? '2' : '1'
      }
    }
  },
  watch: {
    'config.customize.imageList': {
      handler(newVal, oldVal) {
        this.setImageUrl(newVal, oldVal)
      },
      immediate: true
    }
  },
  created() {},
  mounted() {},
  methods: {
    // async setImageUrl2(val, oldVal) {
    //   // 若预置有图片删减则全量获取
    //   // if (this.imageList.length > val.length) {
    //   //   this.imageList = []
    //   // }
    //   const tempList = new Array(val.length)
    //   const tempTitleList = new Array(val.length)
    //   for (let i = 0; i < val.length; i++) {
    //     const index = this.imageList.map(x => x.id).indexOf(val[i].id)
    //     if (index != -1) {
    //       tempList.splice(i, 1, this.imageList[index])
    //       tempTitleList.splice(i, 1, this.config.customize.imageTitleList[index])
    //       // this.$set(
    //       //   this.config.customize.imageTitleList,
    //       //   i,
    //       //   this.config.customize.imageTitleList.splice(index, 1, this.config.customize.imageTitleList[i])[0]
    //       // )
    //     } else {
    //       const res = await this.$commonGet(
    //         'common',
    //         'downloadFile',
    //         { file: val[i].fileUri || val[i].filePath },
    //         { responseType: 'blob', timeout: 0 }
    //       )
    //       tempTitleList.splice(i, 1, null)
    //       const temp = { id: val[i].id }
    //       const blob = new Blob([res.data], { type: 'image/jpeg' })
    //       temp.src = window.URL.createObjectURL(blob)
    //       temp.loading = false
    //       tempList.splice(i, 1, temp)
    //     }
    //   }
    //   this.imageList = JSON.parse(JSON.stringify(tempList))
    //   this.config.customize.imageTitleList = JSON.parse(JSON.stringify(tempTitleList))
    //   console.log('imageTitleList', this.config.customize.imageTitleList)
    // },
    async setImageUrl(val) {
      // 若预置有图片删减则全量获取
      if (this.imageList.length > val.length) {
        this.imageList = []
      }
      console.log('valimglist', val)
      console.log('imageTitleList', this.config.customize.imageTitleList)
      for (let i = 0; i < val.length; i++) {
        if (!this.imageList[i] || this.imageList[i].id !== val[i].id) {
          const res = await this.$commonGet(
            'common',
            'downloadFile',
            { file: val[i].fileUri || val[i].filePath },
            { responseType: 'blob', timeout: 0, hideLoading: true }
          )
          // 插入标题
          const temp = { title: this.config.customize.imageTitleList[i], id: val[i].id }
          const blob = new Blob([res.data], { type: 'image/jpeg' })
          temp.src = window.URL.createObjectURL(blob)
          temp.loading = false
          this.imageList.splice(i, 1, temp)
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
              src: window.URL.createObjectURL(blob),
              title: content[i][config.dataSource.metricFieldList[1]]
            }
            dataList.push(temp)
          })
        }
        // dataList = content.map(item => {
        //   // const base64 = urlToBase64(item[config.dataSource.metricFieldList[0]])
        //   // const blob = base64toBlob(base64)
        //   // const res = await this.$commonGet(
        //   //   'common',
        //   //   'downloadFile',
        //   //   { file: item[config.dataSource.metricFieldList[0]] },
        //   //   { responseType: 'blob', timeout: 0 }
        //   // )
        // })
      } else {
        dataList = {
          src: content[config.dataSource.metricFieldList[0]],
          title: content[config.dataSource.metricFieldList[1]]
        }
      }
      config.option = {
        ...config.option,
        data: dataList
      }
      console.log('data', config.option.data)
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
  span {
    // height: 50px;
    // position: relative;
    // color: #ffff;
    // background-color: gray;
    // line-height: 40px;
    // padding-left: 20px;
    position: absolute;
    bottom: var(--bottom);
    left: 0px;
    width: 100%;
    height: var(--height);
    padding: 0px 2px 0px 2px;
    background-color: var(--bgc);
    box-sizing: border-box;
    font-family: 'Arial', sans-serif;
    color: var(--color);
    text-align: center;
    line-height: var(--line-height);
    z-index: 2;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: var(--clamp-col);
  }
}
::v-deep .el-carousel {
  height: 100%;
  width: 100%;
  position: relative;

  .el-carousel__indicators {
    width: 100%;
    display: flex;
    // margin-bottom: 10px;
    justify-content: flex-end;
    bottom: var(--bottom);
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
