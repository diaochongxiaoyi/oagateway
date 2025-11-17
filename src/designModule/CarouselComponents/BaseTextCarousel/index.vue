<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-10 09:04:29
-->
<template>
  <div class="db-design-wrap">
    <!-- <el-row style="padding-top: 5px; padding-bottom: 5px">
      <i :class="config.customize.icon" style="margin-left: 20px"></i>
      <span style="font-size: 16px; padding-left: 20px; font-weight: 700">{{ config.customize.title }}</span>
      <span style="font-size: 11px; padding-left: 20px">{{ config.customize.subTitle }}</span>
    </el-row> -->
    <el-tabs v-model="activeName" style="margin: 0px 15px" class="base-text-tabs" @tab-click="handleClick">
      <el-tab-pane v-for="(item, index) in showContent" :key="index">
        <div slot="label" style="display: flex; flex-direction: column" :class="{ tabselect: index == activeName }">
          <span style="height: 40px; font-size: 38px; padding: 2px">{{ index + 1 }}</span>
          <i v-if="index == activeName" style="flex: 1; text-align: center; display: block" class="el-icon-arrow-up"></i>
        </div>
      </el-tab-pane>
    </el-tabs>
    <el-carousel
      ref="elTextCarousel"
      style="height: calc(100% - 110px); width: calc(100% - 30px); margin: 5px 15px"
      :autoplay="config.customize.autoplay"
      :interval="config.customize.interval * 1000"
      @change="setTab"
    >
      <el-carousel-item
        v-for="(item, index) in showContent"
        :key="index"
        style="display: flex; flex-direction: column; padding: 10px; border: 1px solid #f2f2f2"
      >
        <el-row style="font-size: 11px; color: #7f7f7f">
          <span style="margin-right: 5px"><i class="el-icon-date"></i></span>
          <span>{{ item.date }}</span>
        </el-row>
        <el-row style="padding: 5px 0px; border-bottom: 1px solid #aaaaaa" :title="item.title">{{ item.title }}</el-row>
        <div style="font-size: 14px; color: #aaaaaa; margin-top: 5px" :title="item.text">{{ item.text }}</div>
      </el-carousel-item>
    </el-carousel>
  </div>
</template>
<script>
import _ from 'lodash'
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
      activeName: '0',
      content: []
    }
  },
  computed: {
    // 把预置图片和接口获取图片做合并
    showContent() {
      if (this.config.option.data instanceof Array) {
        return [...this.config.option.data, ...this.config.customize.textList]
      } else {
        return [...this.config.customize.textList]
      }
    }
  },
  watch: {},
  created() {},
  mounted() {},
  methods: {
    setTab(index) {
      this.activeName = String(index)
    },
    handleClick(tab) {
      this.$refs.elTextCarousel.setActiveItem(tab.index)
    },
    dataFormatting(config, data) {
      if (!_.isEqual(JSON.stringify(config.customize.resData), JSON.stringify(data.result.content)))
        config.customize.resData = _.cloneDeep(data.result.content)
      let dataList = ''
      console.log(data)
      const content = data.result.content
      if (content instanceof Array) {
        dataList = content.map(item => {
          return {
            title: item[config.dataSource.metricFieldList[0]],
            text: item[config.dataSource.metricFieldList[1]],
            date: item[config.dataSource.metricFieldList[2]]
          }
        })
      } else {
        dataList = {
          title: content[config.dataSource.metricFieldList[0]],
          text: content[config.dataSource.metricFieldList[1]],
          date: content[config.dataSource.metricFieldList[2]]
        }
      }
      config.option = {
        ...config.option,
        data: dataList
      }
      console.log('config', config)
      return config
    }
  }
}
</script>

<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
.tabselect {
  color: #409eff;
}
.base-text-tabs ::v-deep .el-tabs__content {
  height: auto;
}
::v-deep .el-tabs__item {
  height: 60px;
}
::v-deep .el-carousel__container {
  height: 100%;
  width: 100%;
  position: relative;
}
::v-deep .el-carousel {
  height: 100%;
  width: 100%;
  position: relative;
  .el-carousel__indicators {
    width: 100%;
    display: flex;
    margin-bottom: 10px;
    justify-content: flex-end;
  }
}
</style>
