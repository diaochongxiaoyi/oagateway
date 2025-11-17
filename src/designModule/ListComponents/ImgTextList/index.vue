<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-14 14:09:25
-->
<template>
  <div class="db-design-wrap">
    <div class="card">
      <el-carousel
        v-if="config.customize.displayDirection == 'row'"
        :interval="config.customize.interval * 1000"
        indicator-position="none"
        arrow="always"
      >
        <!-- 轮播项 -->
        <el-carousel-item v-for="(cardList, index) in content" :key="index" class="el-carousel-item" :style="displayDirectionCss">
          <div
            v-for="(item, index2) in cardList"
            :key="index2"
            class="card-list"
            :class="config.customize.displayDirection"
            @click="handleJumpView(item)"
          >
            <el-image :src="item.imgUrl" :fit="config.customize.fitMethod"></el-image>
            <div class="columnRight">
              <span class="titleSpan" :style="spanZindexCss" :title="item.imgTitle">{{ item.imgTitle }}</span>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
      <template v-if="config.customize.displayDirection == 'column'">
        <div
          v-for="item in content"
          :key="item.id"
          class="card-list"
          :class="config.customize.displayDirection"
          @click="handleJumpView(item)"
        >
          <el-image :src="item.imgUrl" :fit="config.customize.fitMethod"></el-image>
          <div class="columnRight">
            <span class="titleSpan" :style="spanZindexCss" :title="item.imgTitle">{{ item.imgTitle }}</span>
            <span v-if="config.customize.displayDirection == 'column'" class="desSpan" :title="item.description">{{
              item.description
            }}</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
<script>
import _ from 'lodash'
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
import { async } from '@jxcc/tr-plugin-request'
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
      dataList: [],
      dataListLabel: ['abstract', 'author', 'createTime', 'source', 'viewNumber'],
      testData: [
        {
          abstract: '飒飒飞洒范德萨打发的说法是',
          author: '作者1',
          createTime: '2013-11-17',
          source: '网易新闻',
          viewNumber: 500
        },
        {
          abstract: '撒旦发射点犯得上大师傅',
          author: '作者2',
          createTime: '2013-11-18',
          source: '腾讯新闻',
          viewNumber: 30
        }
      ]
    }
  },
  computed: {
    spanZindexCss() {
      return {
        '--bottom': this.config.customize.titleShow == '0' ? '-40px' : 0,
        '--bgc': this.config.customize.titleShow == '0' ? 'transparent' : 'rgba(85, 85, 85, 0.76)',
        '--color': this.config.customize.titleShow == '0' ? '#000' : '#fff',
        '--height': this.config.customize.titleShow == '0' ? '40px' : 'auto',
        '--line-height': this.config.customize.titleShow == '0' ? '20px' : 'normal',
        '--clamp-col': this.config.customize.titleShow == '0' ? '2' : '1'
      }
    },
    displayDirectionCss() {
      return {
        '--gap':
          this.config.customize.flexMethod == 1 && this.config.customize.displayDirection == 'row'
            ? this.config.customize.gap + 'px'
            : 'unset',
        '--flex-grow': this.config.customize.flexMethod == 1 && this.config.customize.displayDirection == 'row' ? 1 : 0,
        '--height': this.config.customize.height + 'px',
        '--width': this.config.customize.width + 'px',
        '--max-width': this.config.customize.flexMethod == 1 ? 'calc(100%/3)' : 'none',
        '--flex-direction': this.config.customize.displayDirection,
        '--card-list-top': this.config.customize.displayDirection == 'row' ? '50%' : 0,
        '--transform': this.config.customize.displayDirection == 'row' ? 'translateY(-50%)' : 'none'
      }
    },
    fixGap() {
      if (this.config.customize.flexMethod == 1) {
        return {
          gap: this.config.customize.gap
        }
      } else {
        return {}
      }
    },
    content() {
      return this.config.customize.displayDirection == 'row' ? this.getExhibitorsData(this.config.option.data, 3) : this.config.option.data
    }
  },
  watch: {
    config: function (val) {}
  },
  created() {},
  mounted() {},
  methods: {
    getExhibitorsData(data, len) {
      const dataList = [] //获取到数据
      for (let i = 0; i < data.length; i += len) {
        dataList.push(data.slice(i, i + len))
      }
      return dataList
    },
    handleJumpView(item) {
      if ((item.clickUrl ?? '') !== '') {
        window.open(item.clickUrl)
      } else {
        this.$message.error('跳转路径未配置，无法跳转')
      }
    },
    async blobImage(dataList, content, config) {
      for await (const item of content) {
        let temp = null
        if (item[config.dataSource.metricFieldList[0]]) {
          const res = await this.$commonGet(
            'common',
            'downloadFile',
            { file: item[config.dataSource.metricFieldList[0]], ext: 1 },
            { responseType: 'blob', timeout: 0, hideLoading: true }
          )
          const blob = new Blob([res.data], { type: 'image/jpeg' })
          temp = {
            imgUrl: window.URL.createObjectURL(blob),
            imgTitle: item[config.dataSource.metricFieldList[1]],
            clickUrl: item[config.dataSource.metricFieldList[2]],
            description: item[config.dataSource.metricFieldList[3]]
          }
        } else {
          temp = {
            imgUrl: item[config.dataSource.metricFieldList[0]],
            imgTitle: item[config.dataSource.metricFieldList[1]],
            clickUrl: item[config.dataSource.metricFieldList[2]],
            description: item[config.dataSource.metricFieldList[3]]
          }
        }

        dataList.push(temp)
      }
      this.dataList = dataList
      config.option = {
        ...config.option,
        // data: dataListNew
        data: config.customize.displayDirection == 'row' ? this.getExhibitorsData(dataList, 3) : dataList
      }
    },
    async dataFormatting(config, data) {
      const dataList = []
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
              imgUrl: window.URL.createObjectURL(blob),
              imgTitle: content[i][config.dataSource.metricFieldList[1]],
              clickUrl: content[i][config.dataSource.metricFieldList[2]],
              description: content[i][config.dataSource.metricFieldList[3]]
            }
            dataList.push(temp)
          })
        }
      } else {
        await this.$commonGet(
          'common',
          'downloadFile',
          { file: content[config.dataSource.metricFieldList[0]], ext: 1 },
          { responseType: 'blob', timeout: 0, hideLoading: true }
        ).then(res => {
          const blob = new Blob([res.data], { type: 'image/jpeg' })
          const temp = {
            imgUrl: window.URL.createObjectURL(blob),
            imgTitle: content[config.dataSource.metricFieldList[1]],
            clickUrl: content[config.dataSource.metricFieldList[2]],
            description: content[config.dataSource.metricFieldList[3]]
          }
          dataList.push(temp)
        })
      }
      console.log('dataList', dataList)
      this.dataList = _.cloneDeep(dataList)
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
.el-carousel-item {
  display: flex;
  justify-content: start;
  gap: var(--gap);
  flex-direction: var(--flex-direction);
}
::v-deep .el-carousel__container {
  height: 100%;
  width: 100%;
  position: relative;
  .el-carousel__arrow--left {
    left: 0;
  }
  .el-carousel__arrow--right {
    right: 0;
  }
  .el-carousel__arrow {
    height: 20%;
    width: 20px;
    border-radius: 0%;
    background-color: rgba(31, 45, 61, 0.55);
  }
}
::v-deep .el-carousel {
  height: 100%;
  width: 100%;
  position: relative;
  overflow: hidden;
  .el-carousel__indicators {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 30px;
    display: block;
    background-color: gray;
  }
}
.circle {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: gray;
}
.more {
  font-size: 14px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #999999;
  line-height: 14px;
  cursor: pointer;
  width: 100%;
  display: flex;
  justify-content: flex-end;
  position: absolute;
  top: 40px;
  z-index: 2;
}
.card {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 20px;
  padding-top: 0;
  overflow: hidden auto;
  background: #fff;
  padding-bottom: 15px;
  box-sizing: border-box;
  position: relative;
  .card-head {
    line-height: 16px;
    display: flex;
    justify-content: start;
    align-items: center;
    padding-bottom: 20px;
  }

  .card-title {
    display: inline-block;
    font-size: 16px;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 16px;
    margin: 0 8px;
  }

  .card-content {
    flex: 1;
    overflow: hidden;

    &:hover {
      overflow-y: auto;
    }
  }

  .num-box {
    display: inline-block;
    background: #409eff;
    border-radius: 10px;
    padding: 2px 10px;
    color: #fff;
    font-size: 14px;
  }

  .row {
    width: var(--width);
    max-width: var(--max-width);
    height: var(--height);
    .el-image {
      height: 100%;
      width: 100%;
    }
    .titleSpan {
      left: 0px;
      width: 100%;
      height: var(--height);
    }
  }
  .column {
    display: flex;
    max-height: 101px;
    width: 100%;
    margin: 12px 14px 12px 12px;
    .el-image {
      width: 150px;
      height: 80px;
      left: 0;
      border-radius: 10px 10px 10px 10px;
      opacity: 1;
    }
    .columnRight {
      height: 100%;
      flex: 1;
      right: 0;
      position: relative;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 8px;
      .titleSpan {
        position: relative;
        background-color: transparent;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 1;
        text-align: left;
        // 设计样式
        font-size: 16px;
        font-family: Microsoft YaHei, Microsoft YaHei;
        font-weight: 400;
        color: #333333;
        -webkit-background-clip: text;
      }
      .desSpan {
        position: relative;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;

        //设计样式
        font-size: 12px;
        font-family: Microsoft YaHei, Microsoft YaHei;
        font-weight: 400;
        color: #999999;
        line-height: 22px;
        -webkit-background-clip: text;
      }
    }
  }
  .card-list {
    position: relative;
    top: var(--card-list-top);
    transform: var(--transform);
    flex-shrink: 1;
    flex-basis: auto;
    flex-grow: var(--flex-grow);

    .titleSpan {
      position: absolute;
      bottom: var(--bottom);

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
      &:hover {
        cursor: pointer;
      }
    }
    .el-image:hover {
      cursor: pointer;
    }
    ::v-deep .el-col {
      margin-top: 5px;
      font-size: 14px;
      font-family: PingFangSC-Regular, PingFang SC;
      color: #999999;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
  .card-bottom-line {
    border-bottom: 1px solid #e9e9e9;
  }
  .card-list:last-child {
    border: none;
    padding-bottom: 0;
  }

  .card-flex-list {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 25px;
  }

  .card-table-list {
    height: 22px;
    padding: 4px 0;
    margin-top: 25px;
    box-sizing: border-box;
  }

  .hint {
    display: inline-block;
    width: 56px;
    height: 22px;
    line-height: 22px;
    text-align: center;
    background: #f5f5f5;
    border-radius: 2px;
    font-size: 10px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    margin-right: 10px;
  }

  .content-title {
    font-size: 16px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 16px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    &:hover {
      cursor: pointer;
      color: #409eff;
    }
  }

  .content-title-disabled {
    cursor: not-allowed;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .content-subtitle {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    width: 320px;
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #999999;
    line-height: 14px;
    white-space: nowrap;

    span {
      display: inline-block;
      margin-top: 10px;
      //margin-right: 40px;
    }
  }
}
.empty_icon {
  width: 130px;
  height: 122px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin-top: 20px;
}
</style>
