<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-14 14:09:25
-->
<template>
  <div class="db-design-wrap">
    <div class="card">
      <test-split
        v-if="config.option.data && config.option.data.length > 0"
        :direction="config.customize.triggerDirection"
        :min="config.customize.triggerWidthMin"
        :max="config.customize.triggerWidthMax"
        :trigger-length="config.customize.triggerWidth"
        :pane-length-percent.sync="paneLengthPercent"
        :trigger-show="config.customize.triggerShow"
        :color="config.customize.triggerColor"
        :opacity="config.customize.triggerOpacity"
      >
        <template #one>
          <div style="width: 100%; height: 100%; padding-right: 3px">
            <el-carousel
              :autoplay="config.customize.autoplay"
              :trigger="config.customize.trigger"
              :interval="config.customize.interval * 1000"
              indicator-position="outside"
              arrow="never"
              style="overflow: hidden"
            >
              <!-- 轮播项 -->
              <el-carousel-item v-for="(item, index) in config.option.data" :key="index" class="el-carousel-item">
                <span v-if="item.imgTitle" @click="handleJumpView(item)">{{ item.imgTitle }}</span>
                <el-image
                  style="width: 100%; height: 100%"
                  :fit="config.customize.fitMethod"
                  :src="
                    config.customize.imgSelect == '1' && config.customize.imageList[index] && config.customize.imageList[index].length > 0
                      ? config.customize.imageList[index][0].filePath
                      : item.imgUrl
                  "
                ></el-image>
              </el-carousel-item>
            </el-carousel>
          </div>
        </template>
        <template #two>
          <div style="overflow-y: auto; overflow-x: hidden; height: 100%; width: 100%; padding-left: 3px">
            <div v-if="config.option.data && config.option.data.length > 0">
              <div
                v-for="(item, index) in config.option.data"
                :key="index"
                class="card-list"
                :class="{ 'card-bottom-line': config.customize.ifBottomLine }"
              >
                <el-row justify="end" style="vertical-align: middle" :gutter="4">
                  <el-col v-if="config.customize.ifCircle" :span="1">
                    <div style="display: flex; align-items: center; justify-content: center; height: 16px; line-height: 16px">
                      <div class="circle"></div>
                    </div>
                  </el-col>
                  <el-col v-if="config.customize.statusShow" :span="2">
                    <div class="content-title" @click="handleJumpView(item)">
                      <span style="color: #4c8cf6; background-color: #ecf3fe; font-size: 16px">{{ item.status }}</span>
                    </div>
                  </el-col>
                  <el-col :span="config.customize.ifCircle ? 9 : 10">
                    <div class="content-title" :title="item.title" @click="handleJumpView(item)">
                      {{ item.title }}
                    </div>
                  </el-col>
                  <el-col :span="3">
                    <div :title="item.source" @click="handleJumpView(item)">
                      {{ item.source }}
                    </div>
                  </el-col>
                  <el-col :span="4">
                    <div :title="item.author" @click="handleJumpView(item)">
                      {{ item.author }}
                    </div>
                  </el-col>
                  <el-col :span="4">
                    <div :title="item.createTime" @click="handleJumpView(item)">
                      {{ item.createTime }}
                    </div>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24" justify="end">
                    <div :title="item.description" @click="handleJumpView(item)">
                      {{ item.description }}
                    </div>
                  </el-col>
                </el-row>
              </div>
            </div>
            <div v-else>
              <img src="../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
            </div>
          </div>
        </template>
      </test-split>

      <!-- <div style="display: flex; height: calc(100% - 37px)">
        <div style="width: 40%">
          <el-carousel
            :autoplay="config.customize.autoplay"
            :trigger="config.customize.trigger"
            :interval="config.customize.interval * 1000"
            indicator-position="outside"
            arrow="never"
            style="overflow: hidden"
          >
            <el-carousel-item v-for="(item, index) in config.option.data" :key="index" class="el-carousel-item">
              <span>{{ item.imgTitle }}</span>
              <el-image
                style="width: 100%; height: 100%"
                :fit="config.customize.fitMethod"
                :src="
                  config.customize.imgSelect == '1' && config.customize.imageList[index] && config.customize.imageList[index].length > 0
                    ? config.customize.imageList[index][0].filePath
                    : item.imgUrl
                "
              ></el-image>
            </el-carousel-item>
          </el-carousel>
        </div>
        <div style="width: 60%; overflow-y: auto; overflow-x: hidden">
          <div v-if="config.option.data && config.option.data.length > 0">
            <div
              v-for="(item, index) in config.option.data"
              :key="index"
              class="card-list"
              :class="{ 'card-bottom-line': config.customize.ifBottomLine }"
            >
              <el-row justify="end" style="vertical-align: middle" :gutter="4">
                <el-col v-if="config.customize.ifCircle" :span="1">
                  <div style="display: flex; align-items: center; justify-content: center; height: 16px; line-height: 16px">
                    <div class="circle"></div>
                  </div>
                </el-col>
                <el-col :span="2">
                  <div class="content-title" @click="handleJumpView(item)">
                    <span style="color: #4c8cf6; background-color: #ecf3fe; font-size: 16px">在架</span>
                  </div>
                </el-col>
                <el-col :span="config.customize.ifCircle ? 9 : 10">
                  <div class="content-title" @click="handleJumpView(item)">
                    {{ item.title }}
                  </div>
                </el-col>
                <el-col :span="3">
                  <div @click="handleJumpView(item)">
                    {{ item.source }}
                  </div>
                </el-col>
                <el-col :span="4">
                  <div @click="handleJumpView(item)">
                    {{ item.author }}
                  </div>
                </el-col>
                <el-col :span="4">
                  <div @click="handleJumpView(item)">
                    {{ item.createTime }}
                  </div>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24" justify="end">
                  <div @click="handleJumpView(item)">
                    {{ item.description }}
                  </div>
                </el-col>
              </el-row>
            </div>
          </div>
          <div v-else>
            <img src="../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
          </div>
        </div>
      </div> -->
    </div>
  </div>
</template>
<script>
import _ from 'lodash'
import { formatDate } from '@/utils/filters'
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
import TestSplit from '@/components/TestSplit.vue'
export default {
  name: 'index',
  components: {
    TestSplit
  },
  mixins: [paramsMixins, commonMixins, linkageMixins],
  props: {
    config: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      paneLengthPercent: 40,
      dataListLabel: ['abstract', 'author', 'createTime', 'source', 'viewNumber'],
      resData: null,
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
  computed: {},
  watch: {
    'config.option.data': function (val) {}
  },
  created() {},
  mounted() {},
  methods: {
    handleJumpView(item) {
      if ((item.url ?? '') !== '') {
        window.open(item.url)
      } else {
        this.$message.error('跳转路径未配置，无法跳转')
      }
    },
    async blobImage(dataList, content, config) {
      for await (const item of content) {
        let temp = null
        if (item[config.dataSource.metricFieldList[6]]) {
          const res = await this.$commonGet(
            'common',
            'downloadFile',
            { file: item[config.dataSource.metricFieldList[6]], ext: 1 },
            { responseType: 'blob', timeout: 0, hideLoading: true }
          )
          const blob = new Blob([res.data], { type: 'image/jpeg' })
          temp = {
            title: item[config.dataSource.metricFieldList[0]],
            author: item[config.dataSource.metricFieldList[1]],
            createTime: item[config.dataSource.metricFieldList[2]]
              ? formatDate(item[config.dataSource.metricFieldList[2]], 'MM-DD')
              : undefined,
            source: item[config.dataSource.metricFieldList[3]],
            description: item[config.dataSource.metricFieldList[4]],
            url: item[config.dataSource.metricFieldList[5]],
            imgUrl: window.URL.createObjectURL(blob),
            imgTitle: item[config.dataSource.metricFieldList[7]],
            status: item[config.dataSource.metricFieldList[8]]
          }
        } else {
          temp = {
            title: item[config.dataSource.metricFieldList[0]],
            author: item[config.dataSource.metricFieldList[1]],
            createTime: item[config.dataSource.metricFieldList[2]]
              ? formatDate(item[config.dataSource.metricFieldList[2]], 'MM-DD')
              : undefined,
            source: item[config.dataSource.metricFieldList[3]],
            description: item[config.dataSource.metricFieldList[4]],
            url: item[config.dataSource.metricFieldList[5]],
            imgUrl: item[config.dataSource.metricFieldList[6]],
            imgTitle: item[config.dataSource.metricFieldList[7]],
            status: item[config.dataSource.metricFieldList[8]]
          }
        }

        dataList.push(temp)
      }
      config.option = {
        ...config.option,
        data: dataList
      }
    },
    async dataFormatting(config, data) {
      console.log(_.isEqual(JSON.stringify(config.customize.resData), JSON.stringify(data.result.content)))
      if (!_.isEqual(JSON.stringify(config.customize.resData), JSON.stringify(data.result.content)))
        config.customize.resData = _.cloneDeep(data.result.content)
      const dataList = []
      const content = data.result.content
      if (content instanceof Array) {
        for (let i = 0; i < content.length; i++) {
          await this.$commonGet(
            'common',
            'downloadFile',
            { file: content[i][config.dataSource.metricFieldList[6]], ext: 1 },
            { responseType: 'blob', timeout: 0, hideLoading: true }
          ).then(res => {
            const blob = new Blob([res.data], { type: 'image/jpeg' })
            const temp = {
              title: content[i][config.dataSource.metricFieldList[0]],
              author: content[i][config.dataSource.metricFieldList[1]],
              createTime: content[i][config.dataSource.metricFieldList[2]]
                ? formatDate(content[i][config.dataSource.metricFieldList[2]], 'MM-DD')
                : undefined,
              source: content[i][config.dataSource.metricFieldList[3]],
              description: content[i][config.dataSource.metricFieldList[4]],
              url: content[i][config.dataSource.metricFieldList[5]],
              imgUrl: window.URL.createObjectURL(blob),
              imgTitle: content[i][config.dataSource.metricFieldList[7]],
              status: content[i][config.dataSource.metricFieldList[8]]
            }
            dataList.push(temp)
            if (temp.title) config.customize.titleShow = true
            else config.customize.titleShow = false
          })
        }
      } else {
        this.$commonGet(
          'common',
          'downloadFile',
          { file: content[config.dataSource.metricFieldList[6]], ext: 1 },
          { responseType: 'blob', timeout: 0, hideLoading: true }
        ).then(res => {
          const blob = new Blob([res.data], { type: 'image/jpeg' })
          const temp = {
            title: content[config.dataSource.metricFieldList[0]],
            author: content[config.dataSource.metricFieldList[1]],
            createTime: content[config.dataSource.metricFieldList[2]]
              ? formatDate(content[config.dataSource.metricFieldList[2]], 'MM-DD')
              : undefined,
            source: content[config.dataSource.metricFieldList[3]],
            description: content[config.dataSource.metricFieldList[4]],
            url: content[config.dataSource.metricFieldList[5]],
            imgUrl: window.URL.createObjectURL(blob),
            imgTitle: content[config.dataSource.metricFieldList[7]],
            status: content[config.dataSource.metricFieldList[8]]
          }
          dataList.push(temp)
        })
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

.el-carousel-item {
  display: flex;
  justify-content: space-between;
  span {
    position: absolute;
    bottom: 0px;
    left: 0px;
    width: 100%;
    height: 30px;
    padding: 0px 2px 0px 2px;
    background-color: rgba(85, 85, 85, 0.76);
    box-sizing: border-box;
    font-family: 'Arial', sans-serif;
    color: #ffffff;
    line-height: 30px;
    z-index: 2;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    &:hover {
      cursor: pointer;
    }
  }
  // gap: 20px;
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
  overflow: hidden;
  .el-carousel__indicators {
    position: absolute;
    bottom: 30px;
    left: 0;
    width: 100%;
    height: 30px;
    display: flex;
    // transform: translate(-50%, -50%);
    justify-content: flex-end;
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
  background: #fff;
  margin-bottom: 15px;
  box-sizing: border-box;
  position: relative;
  overflow: hidden;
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

  .card-list {
    padding: 10px 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    div {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-bottom: 2px;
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
