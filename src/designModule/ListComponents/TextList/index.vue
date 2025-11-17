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
          v-for="item in config.option.data"
          :key="item.id"
          class="card-list"
          :class="{ 'card-bottom-line': config.customize.ifBottomLine }"
        >
          <el-col v-if="config.customize.ifCircle" :span="1">
            <div style="display: flex; align-items: center; justify-content: center; height: 16px">
              <div class="circle"></div>
            </div>
          </el-col>
          <el-col :span="2">
            <el-tag v-show="item.state" :class="stateColor(item.state)">{{ item.state }}</el-tag>
          </el-col>
          <el-col :span="config.customize.ifCircle ? (item.state ? 14 : 16) : item.state ? 15 : 17">
            <div class="content-title" :title="item.text" @click="handleJumpView(item)">
              {{ item.text }}
            </div>
          </el-col>
          <el-col :span="3">
            <div :title="item.source" class="content-subtitle" @click="handleJumpView(item)">
              {{ item.source }}
            </div>
          </el-col>
          <el-col :span="3">
            <div :title="formatTime(item.createTime)" class="content-subtitle" @click="handleJumpView(item)">
              {{ item.createTime ? formatTime(item.createTime) : item.createTime }}
            </div>
          </el-col>
        </el-row>
      </div>
      <div v-else>
        <img src="../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
      </div>
    </div>
  </div>
</template>
<script>
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
import dayjs from 'dayjs'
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
      tag_bg: ['bg1', 'bg2', 'bg3', 'bg4', 'bg5']
    }
  },
  computed: {},
  watch: {
    'config.option.data': function (val) {}
  },
  created() {},
  mounted() {},
  methods: {
    stateColor(val) {
      if (val == '紧急') return this.tag_bg[0]
      else if (val == '热门') return this.tag_bg[1]
      else if (val == '头条') return this.tag_bg[2]
      else if (val == '最新') return this.tag_bg[3]
      else return this.tag_bg[4]
    },
    formatTime(date) {
      return dayjs(date).format('YYYY-MM-DD')
    },

    handleJumpView(item) {
      if ((item.url ?? '') !== '') {
        window.open(item.url, '_self')
      } else {
        this.$message.error('跳转路径未配置，无法跳转')
      }
    },
    dataFormatting(config, data) {
      let dataList = ''
      const content = data.result.content
      if (content instanceof Array) {
        dataList = content.map(item => {
          const temp = {
            text: item[config.dataSource.metricFieldList[0]],
            url: item[config.dataSource.metricFieldList[1]],
            source: item[config.dataSource.metricFieldList[2]],
            createTime: item[config.dataSource.metricFieldList[3]],
            state: item[config.dataSource.metricFieldList[4]]
          }
          return temp
        })
      } else {
        dataList = {
          text: content[config.dataSource.metricFieldList[0]],
          url: content[config.dataSource.metricFieldList[1]],
          source: content[config.dataSource.metricFieldList[2]],
          createTime: content[config.dataSource.metricFieldList[3]],
          state: content[config.dataSource.metricFieldList[4]]
        }
      }

      if (config.dataSource.metricFieldList[4]) {
        dataList.sort((star, next) => {
          // 按type的指定顺序排序
          const order = ['紧急', '热门', '头条', '最新', '资讯', '']
          return order.indexOf(star.state) - order.indexOf(next.state)
        })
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
  .card-head {
    line-height: 16px;
    display: flex;
    justify-content: start;
    align-items: center;
    padding-bottom: 20px;
    // border-bottom: 1px solid #e9e9e9;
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
    padding: 15px 0;
    // border-bottom: 1px solid #e9e9e9;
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
.bg1 {
  color: #fd0000;
  background-color: rgba(253, 0, 0, 0.2);
  border-color: rgba(253, 0, 0, 0.5);
}
.bg2 {
  color: #fd7302;
  background-color: rgba(253, 115, 2, 0.2);
  border-color: rgba(253, 115, 2, 0.5);
}
.bg3 {
  color: #30ff02;
  background-color: rgba(48, 255, 2, 0.2);
  border-color: rgba(48, 255, 2, 0.5);
}
.bg4 {
  color: #01e1ff;
  background-color: rgba(1, 247, 255, 0.2);
  border-color: rgba(1, 247, 255, 0.5);
}
.bg5 {
  color: #888888;
  background-color: rgba(136, 136, 136, 0.2);
  border-color: rgba(136, 136, 136, 0.5);
}
</style>
