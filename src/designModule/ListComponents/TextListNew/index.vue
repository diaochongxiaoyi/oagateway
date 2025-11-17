<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-14 14:09:25
-->
<template>
  <div class="db-design-wrap">
    <div class="card">
      <div v-if="config.option.data && config.option.data.length > 0">
        <el-row
          v-for="(item, index) in config.option.data"
          :key="item.id"
          class="card-list"
          :class="[{ 'card-bottom-line': config.customize.ifBottomLine }, { active: nowIndex === index }]"
          @mouseenter.native="moveFlag && changIndex(index)"
          @mouseleave.native="changFlag()"
        >
          <el-image
            v-show="nowIndex === index"
            :src="item.imgUrl"
            :fit="config.customize.fitMethod"
            @click.native="handleJumpView(item)"
          ></el-image>
          <div class="item-right">
            <div :title="item.title" class="item-title" @click="handleJumpView(item)">
              <span class="item-index">
                {{ index + 1 }}
              </span>
              {{ item.title }}
            </div>
            <div v-show="nowIndex === index" :title="item.description" class="item-description" @click="handleJumpView(item)">
              {{ item.description }}
            </div>
          </div>
        </el-row>
      </div>
      <div v-else>
        <img src="../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
      </div>
    </div>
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
      nowIndex: 0,
      moveFlag: true,
      interval: null
    }
  },
  computed: {},
  watch: {
    'config.customize.ifInterval': function (val) {
      if (val) this.startTimeOut()
      else this.stopTimeOut()
    }
  },
  created() {},
  mounted() {},
  methods: {
    changIndex(val) {
      this.nowIndex = val
      this.moveFlag = false
    },
    changFlag() {
      this.moveFlag = true
    },
    startTimeOut() {
      if (this.interval != null) {
        //判断计时器是否为空
        clearInterval(this.interval)
        this.interval = null
      }
      this.interval = setInterval(this.carouselAuto, this.config.customize.interval * 1000) //启动计时器，调用overs函数，
    },
    carouselAuto() {
      this.nowIndex++
      if (this.nowIndex >= this.config.option.data.length) this.nowIndex = 0
    },
    stopTimeOut() {
      clearInterval(this.interval)
      this.interval = null
    },
    handleJumpView(item) {
      if ((item.url ?? '') !== '') {
        window.open(item.url)
      } else {
        this.$message.error('跳转路径未配置，无法跳转')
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
            { file: content[i][config.dataSource.metricFieldList[2]], ext: 1 },
            { responseType: 'blob', timeout: 0, hideLoading: true }
          ).then(res => {
            const blob = new Blob([res.data], { type: 'image/jpeg' })
            const temp = {
              title: content[i][config.dataSource.metricFieldList[0]],
              description: content[i][config.dataSource.metricFieldList[1]],
              imgUrl: window.URL.createObjectURL(blob),
              url: content[i][config.dataSource.metricFieldList[3]]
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
            title: content[config.dataSource.metricFieldList[0]],
            description: content[config.dataSource.metricFieldList[1]],
            imgUrl: window.URL.createObjectURL(blob),
            url: content[config.dataSource.metricFieldList[3]]
          }
          dataList.push(temp)
        })
      }
      config.option = {
        ...config.option,
        data: dataList
        // data: config.customize.displayDirection == 'row' ? this.getExhibitorsData(dataList, 3) : dataList
      }
      console.log('data', config.option.data)
      return config
    }
  }
}
</script>
<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';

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
  padding-top: 0px;
  overflow: hidden auto;
  background: #fff;
  margin-bottom: 15px;
  box-sizing: border-box;
  position: relative;

  .num-box {
    display: inline-block;
    background: #409eff;
    border-radius: 10px;
    padding: 2px 10px;
    color: #fff;
    font-size: 14px;
  }

  .card-list {
    padding: 12px 0;
    transition: all 1s;
    transform: none;
    // border-bottom: 1px solid #e9e9e9;
    .el-image {
    }
    .item-right {
      .item-title {
        height: 21px;
        line-height: 21px;
        font-size: 16px;
        font-family: Microsoft YaHei, Microsoft YaHei;
        font-weight: 400;
        color: #333333;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 1;
        cursor: pointer;
        .item-index {
          color: #fff;
          font-size: 14px;
          display: inline-block;
          text-align: center;
          vertical-align: middle;
          width: 20px;
          height: 20px;
          background: #3e7bfa;
          border-radius: 0px 0px 0px 0px;
          opacity: 0.7;
          margin-right: 5px;
        }
      }
      .item-description {
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }
    }
  }
  .active {
    display: flex;
    width: 100%;
    box-sizing: border-box;
    transform: scale(1);
    .el-image {
      width: 150px;
      height: 80px;
      left: 0;
      border-radius: 10px 10px 10px 10px;
      opacity: 1;
      cursor: pointer;
    }
    .item-right {
      height: 100%;
      flex: 1;
      right: 0;
      position: relative;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 8px;
      .item-title {
        position: relative;
        background-color: transparent;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 1;
        text-align: left;
        cursor: pointer;
        .item-index {
          width: 20px;
          height: 20px;
          background: rgba(255, 91, 91, 0.7);
          border-radius: 0px 0px 0px 0px;
          opacity: 1;
          margin-right: 10px;
        }
      }
      .item-description {
        position: relative;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        cursor: pointer;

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

  .card-list:last-child {
    border: none;
    padding-bottom: 0;
  }
  .card-bottom-line {
    border-bottom: 1px solid #e9e9e9;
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
    font-size: 14px;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #999999;
    line-height: 14px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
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
