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
        <div
          v-for="(item, index) in config.option.data"
          :key="item.id"
          class="card-list"
          :class="{ 'card-bottom-line': config.customize.ifBottomLine }"
        >
          <el-row justify="end" style="vertical-align: middle">
            <el-col v-if="config.customize.ifCircle" :span="1">
              <div style="display: flex; align-items: center; justify-content: center; height: 16px; line-height: 16px">
                <div class="circle"></div>
              </div>
            </el-col>
            <el-col :span="config.customize.ifCircle ? 22 : 24">
              <div :title="item.abstract" style="line-height: 18px" class="content-title" @click="handleJumpView(item)">
                <span v-if="item.ifTop && index == 0" style="color: #ff9845; font-size: 18px">[置顶]</span>
                {{ item.abstract }}
              </div>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col class="content-title" :span="4" justify="end">
              <div :title="item.author" @click="handleJumpView(item)">
                {{ item.author }}
              </div>
            </el-col>
            <el-col class="content-title" :span="8">
              <div :title="item.createTime" @click="handleJumpView(item)">
                {{ item.createTime }}
              </div>
            </el-col>
            <el-col class="content-title" :span="6">
              <div :title="item.source" @click="handleJumpView(item)">
                {{ item.source }}
              </div>
            </el-col>
            <el-col v-if="item.viewNumber" class="content-title" :span="4">
              <div :title="item.viewNumber" @click="handleJumpView(item)">
                <i class="el-icon-view"></i>
                {{ item.viewNumber }}
              </div>
            </el-col>
          </el-row>
        </div>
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
  computed: {},
  watch: {
    'config.option.data': function (val) {
      // if (val && val[0] && val[0].title) this.config.customize.titleShow = true
      // else this.config.customize.titleShow = false
      // console.log('this.config.customize.titleShow', this.config.customize.titleShow)
    }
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
    dataFormatting(config, data) {
      console.log('config', config)
      console.log('data', data)
      console.log('this.config', this.config)
      let dataList = ''
      // let dataListIndex=content.map(item=>data.result.keys.indexOf(item.))
      const content = data.result.content
      // const content = this.testData
      // if (content instanceof Array) {
      //   dataList = content.map(item => {
      //     const temp = {
      //       abstract: item['abstract'],
      //       author: item['author'],
      //       createTime: item['createTime'],
      //       source: item.source,
      //       viewNumber: item.viewNumber
      //     }
      //     return temp
      //   })
      // } else {
      //   dataList = {
      //     description: content[0],
      //     id: content[1],
      //     createTime: content[2],
      //     source: content[3],
      //     viewNumber: content[4]
      //   }
      // }
      if (content instanceof Array) {
        dataList = content.map(item => {
          const temp = {
            abstract: item[config.dataSource.metricFieldList[0]],
            author: item[config.dataSource.metricFieldList[1]],
            createTime: item[config.dataSource.metricFieldList[2]],
            source: item[config.dataSource.metricFieldList[3]],
            viewNumber: item[config.dataSource.metricFieldList[4]],
            url: item[config.dataSource.metricFieldList[5]],
            ifTop: item[config.dataSource.metricFieldList[6]]
          }
          return temp
        })
      } else {
        dataList = [
          {
            abstract: content[config.dataSource.metricFieldList[0]],
            author: content[config.dataSource.metricFieldList[1]],
            createTime: content[config.dataSource.metricFieldList[2]],
            source: content[config.dataSource.metricFieldList[3]],
            viewNumber: content[config.dataSource.metricFieldList[4]],
            url: content[config.dataSource.metricFieldList[5]],
            ifTop: content[config.dataSource.metricFieldList[6]]
          }
        ]
      }
      if (config.dataSource.metricFieldList[6]) {
        const indexTop = dataList.findIndex(item => item.ifTop === true)
        if (indexTop >= 0) dataList.splice(0, 1, ...dataList.splice(indexTop, 1, dataList[0]))
        else {
          dataList.forEach(item => {
            item.ifTop = false
          })
        }
        // dataList.unshift(dataList.findIndex(item=>item.ifTop===true))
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
  padding: 0 20px 20px;
  background: #fff;
  margin-bottom: 15px;
  box-sizing: border-box;
  position: relative;
  overflow-y: auto;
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
    padding: 15px 0;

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
