<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-14 14:09:25
-->
<template>
  <div class="db-design-wrap">
    <div class="title">
      <div class="card-bottom-line">
        <div class="lefttit">
          <img :src="point3" alt="" />
          <span>{{ title }} </span>
        </div>
        <el-button style="font-size: 16px" type="text" @click="toList">更多</el-button>
      </div>
    </div>
    <div class="card">
      <div v-if="dataList && Array.isArray(dataList) && dataList.length > 0">
        <el-row
          v-for="(item, index) in dataList"
          :key="item.id"
          class="card-list"
          :class="[{ 'card-bottom-line': ifBottomLine }, { active: nowIndex === index }]"
          @mouseenter.native="moveFlag && changIndex(index)"
          @mouseleave.native="changFlag()"
        >
          <el-image v-show="nowIndex === index" :src="item.imageUrl" :fit="fitMethod" @click.native="handleJumpView(item)"></el-image>
          <div class="item-right">
            <div :title="item.title" class="item-title" @click="handleJumpView(item)">
              <span class="item-index">
                {{ index + 1 }}
              </span>
              <span v-show="item.hasRead === 0" class="new">NEW</span> {{ item.title }}
              <span v-if="item.topFlag" style="font-size: 12px; color: blue">[置顶]</span>
            </div>
            <div
              v-show="nowIndex === index"
              :title="item.description"
              class="item-description"
              @click="handleJumpView(item)"
              v-html="item.contentAbstract || item.guideText"
            ></div>
          </div>
        </el-row>
      </div>
      <div v-else>
        <img src="../../../../assets/images/home_empty.png" alt="" class="empty_icon" style="width: 130px; height: 122px" />
      </div>
    </div>
  </div>
</template>
<script>
import _ from 'lodash'
import dayjs from 'dayjs'
export default {
  name: 'text-list-component',
  props: {
    type: {
      type: String,
      //colums为新闻专题类型，special为专题列表类型
      default: ''
    },
    id: {
      type: Number,
      default: null
    },
    title: {
      type: String,
      default: ''
    },
    //列表是否轮播
    ifInterval: {
      type: Boolean,
      default: false
    },
    //轮播间隔
    intervalTime: {
      type: Number,
      default: 0
    },
    dataList: {
      type: Array,
      default: () => []
    },
    ifBottomLine: {
      //是否显示底部下划线
      type: Boolean,
      default: true
    },
    fitMethod: {
      //图片显示模式，默认为contain
      type: String,
      default: 'contain'
    }
  },
  data() {
    return {
      point3: require('@/assets/images/point3.png'),
      nowIndex: 0,
      moveFlag: true,
      interval: null
    }
  },
  computed: {},
  watch: {
    ifInterval: function (val) {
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
      this.interval = setInterval(this.carouselAuto, this.intervalTime * 1000) //启动计时器，调用overs函数，
    },
    carouselAuto() {
      this.nowIndex++
      if (this.nowIndex >= this.dataList.length) this.nowIndex = 0
    },
    stopTimeOut() {
      clearInterval(this.interval)
      this.interval = null
    },
    toList() {
      if (this.type === 'zt') {
        this.$router.push({
          path: '/newsCenter/thema/list',
          query: {
            id: 'zt',
            name: this.title
          }
        })
        // window.open('/newsCenter/thema/list?id=zt', '_blank')
      } else {
        console.log(this.id, 991)
        this.$router.push({
          path: '/newsCenter/cloumns/list',
          query: {
            id: this.id,
            name: this.title
          }
        })
        // window.open(`/newsCenter/cloumns/list?id=${this.id}&name=${this.title}`, '_blank')
        // if (this.id) {
        //   this.$router.push({
        //     path: `/newsCenter/columnsList`,
        //     query: {
        //       id: this.id
        //     }
        //   })
        // } else {
        //   this.$message.warning('未传入跳转栏目的id')
        // }
      }
    },
    handleJumpView(item) {
      if (this.type === 'zt') {
        this.$router.push({
          path: '/newsCenter/thema/view',
          query: {
            id: item.id
          }
        })
        // window.open('/newsCenter/thema/view?id=' + item.id, '_blank')
      } else {
        this.$router.push({
          path: '/newsCenter/myNews/view',
          query: {
            id: item.id
          }
        })
        // window.open('/newsCenter/myNews/view?id=' + item.id, '_blank')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.db-design-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0);
  border-radius: 4px;
  box-sizing: border-box;
  .title {
    padding: 10px 20px;
    padding-bottom: 0;
    .card-bottom-line {
      padding-bottom: 10px;
      display: flex;
      justify-content: space-between;
    }
    .lefttit {
      height: 28px;
      font-weight: 500;
      line-height: 28px;
      font-size: 18px;
      display: flex;
      align-items: center;
    }
    img {
      width: 6px;
      height: 20px;
      margin-right: 10px;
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
  font-size: 13px;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #999999;
  line-height: 13px;
  cursor: pointer;
  width: 100%;
  display: flex;
  justify-content: flex-end;
  position: absolute;
  top: 40px;
  z-index: 2;
}
.card {
  display: flex;
  flex-direction: column;
  padding: 0 20px;
  padding-top: 0;
  overflow: hidden auto;
  background: #fff;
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
    padding: 7px 0;
    // transition: all 1s;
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
    border-top: 1px solid #f1f1f1;
    border-bottom: 1px solid #f1f1f1;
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
          background: #2673c2;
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

  .card-bottom-line {
    // border-bottom: 1px solid #e9e9e9;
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
.new {
  color: red;
  font-size: 10px;
  font-weight: 400;
  vertical-align: top;
  margin-left: 2px;
}
</style>
