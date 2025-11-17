<template>
  <div class="db-design-wrap" style="overflow: auto">
    <!-- <div :id="'chart' + config.id" style="width: 100%; height: 400px"></div> -->
    <div class="stock-card">
      <el-row v-for="hq in hqData" :key="hq.code">
        <!-- :style="{ color: hq.value >= 0 ? upColor : downColor, width: '100%' }"
        style="margin-top: 20px"
      > -->
        <el-col :span="2">
          <br />
        </el-col>
        <el-col :span="8" class="center-col">
          <br />
          <br />
          <br />
          <el-row>
            <p class="value-title">{{ hq.name + '(' + hq.code + ')' }}</p>
          </el-row>
          <el-row style="margin-top: 10px">
            <span class="value">{{ hq.now }} <span class="rate">CNY</span></span>
          </el-row>
          <el-row>
            <p class="rate" :style="{ color: hq.value >= 0 ? upColor : downColor }">
              <i :class="hq.value >= 0 ? 'el-icon-caret-top' : 'el-icon-caret-bottom'" style="font-size: 14px"></i>{{ hq.rate }}
            </p>
          </el-row>
        </el-col>
        <!-- <el-col :span="6"> {{ '现价：' + hq.now }}<i :class="hq.value >= 0 ? 'el-icon-top' : 'el-icon-down'"></i> </el-col> -->
        <!-- <el-col :span="6"> {{ '涨跌：' + hq.value }}<i :class="hq.value >= 0 ? 'el-icon-top' : 'el-icon-down'"></i> </el-col> -->
        <!-- <el-col :span="4">
          <p class="value-title">{{ '(' + hq.code + ')' }}</p>
          <p class="rate" :style="{ color: hq.value >= 0 ? upColor : downColor, marginTop: '12px' }">
            <i :class="hq.value >= 0 ? 'el-icon-caret-top' : 'el-icon-caret-bottom'" style="font-size: 14px"></i>{{ hq.rate }}
          </p>
        </el-col> -->
        <el-col :span="2">
          <br />
        </el-col>
        <el-col :span="12">
          <el-image
            class="stock-image"
            :src="'https://hqgbpic.eastmoney.com/mrchart/' + hq.code + '1.gif'"
            fit="fill"
            draggable="false"
            @click="jumpToSign(hq.code)"
          />
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import { adapers } from './adapers'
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
      upColor: '#FF0000', //增长颜色
      upBorderColor: '#8A0000',
      downColor: '#008000', // 下跌颜色
      downBorderColor: '#008F28',
      // klineData: [], //k线图数据
      // hourData: [], //charts表格小时数据
      // xData: [],
      // culomnColor: [], //颜色
      // culomnValue: []
      hqData: {
        value: 0,
        now: 0
      },
      timer: null
    }
  },
  async mounted() {
    await this.initData()
    // 数据刷新
    this.timer = setInterval(() => {
      this.initData()
    }, this.config.customize.interval * 1000)
  },

  beforeDestroy() {
    clearInterval(this.timer)
    this.timer = null
  },
  methods: {
    async initData() {
      const adaper = adapers.tencent
      const codes = this.config.customize.stockCodes.map(item => {
        return item.value
      })
      this.hqData = await adaper.hq(codes.join(','))
    },
    jumpToSign(code) {
      const link = 'https://finance.sina.com.cn/realstock/company/' + 'sh' + code + '/nc.shtml'
      window.open(link, '_blank')
    }
    // initEcharts() {
    //   const option = {
    //     title: {
    //       text: this.config.customize.title + '---股票代码：' + this.config.customize.subTitle,
    //       left: 0
    //     },
    //     tooltip: {
    //       trigger: 'axis',
    //       axisPointer: {
    //         type: 'cross' //十字准星指示器
    //       },
    //       borderWidth: 1,
    //       borderColor: '#ccc',
    //       padding: 10,
    //       textStyle: {
    //         color: '#000'
    //       },
    //       formatter: function (param) {
    //         param = param[0]
    //         return [
    //           '时间: ' + param.data[6] + '<hr size=1 style="margin: 3px 0">',
    //           '价格: ' + param.data[1] + '<br/>',
    //           '涨跌额: ' + param.data[2] + '<br/>',
    //           '成交量: ' + param.data[3] + '<br/>',
    //           '涨跌幅: ' + param.data[4] + '<br/>'
    //         ].join('')
    //       }
    //     },

    //     visualMap: {
    //       type: 'piecewise',
    //       show: false, //不展示map，只应用对应颜色划分逻辑
    //       seriesIndex: 1, //指定取哪个系列的数据
    //       dimension: 2,
    //       // 定义每一段的颜色
    //       pieces: [
    //         {
    //           value: -1,
    //           color: this.downColor
    //         },
    //         {
    //           value: 1,
    //           color: this.upcolor
    //         }
    //       ]
    //     },
    //     // 图像位置配置
    //     grid: [
    //       {
    //         left: '10%',
    //         right: '10%',
    //         height: '50%'
    //       },
    //       {
    //         left: '10%',
    //         right: '10%',
    //         top: '65%',
    //         height: '18%'
    //       }
    //     ],
    //     // 横坐标数据
    //     xAxis: [
    //       // 折线图
    //       {
    //         type: 'category',
    //         data: this.xData,
    //         boundaryGap: false,
    //         axisLine: { onZero: false },
    //         splitLine: { show: false }
    //       },
    //       // 柱状图
    //       {
    //         type: 'category',
    //         gridIndex: 1, //x 轴所在的 grid 的索引，默认位于第一个 grid。
    //         data: this.xData,
    //         boundaryGap: false,
    //         axisLine: { onZero: false },
    //         axisTick: { show: false },
    //         splitLine: { show: false },
    //         axisLabel: { show: false }
    //       }
    //     ],
    //     // 纵坐标配置
    //     yAxis: [
    //       {
    //         scale: true,
    //         splitArea: {
    //           show: true
    //         }
    //       },
    //       {
    //         scale: true,
    //         gridIndex: 1, // y 轴所在的 grid 的索引，默认位于第一个 grid
    //         splitNumber: 2,
    //         axisLabel: { show: false },
    //         axisLine: { show: false },
    //         axisTick: { show: false },
    //         splitLine: { show: false }
    //       }
    //     ],
    //     dataZoom: [
    //       {
    //         type: 'inside',
    //         xAxisIndex: [0, 1],
    //         start: 50, //展示的数据范围，默认为50%-100%
    //         end: 100
    //       },
    //       {
    //         show: true,
    //         xAxisIndex: [0, 1],
    //         type: 'slider',
    //         top: '90%',
    //         start: 50, //展示的数据范围，默认为50%-100%
    //         end: 100
    //       }
    //     ],
    //     series: [
    //       {
    //         type: 'line',
    //         data: this.hourData,
    //         symbol: 'none', //无标记图案
    //         lineStyle: {
    //           width: 1
    //         }
    //       },
    //       {
    //         name: 'Volume',
    //         type: 'bar',
    //         xAxisIndex: 1,
    //         yAxisIndex: 1,
    //         data: this.culomnValue
    //       }
    //     ]
    //   }
    //   const myChart = echarts.init(document.getElementById('chart' + this.config.id))
    //   myChart.setOption(option)
    //   //随着屏幕大小调节图表
    //   window.addEventListener('resize', () => {
    //     myChart.resize()
    //   })
    // },
    // // 横坐标数据处理
    // initxData() {
    //   for (let i = 0; i < this.klineData.length; i++) {
    //     this.xData[i] = this.klineData[i].time
    //   }
    //   this.initCulomnColor()
    // },
    // // 初始化交易数据和交易柱状图颜色参数
    // initCulomnColor() {
    //   this.culomnColor[0] = this.klineData[0].increase > 0 ? 1 : -1
    //   this.culomnValue[0] = [0, this.klineData[0].volume, -1]
    //   for (let i = 1; i < this.klineData.length; i++) {
    //     this.culomnColor[i] = this.klineData[i].price > this.klineData[i - 1].price ? 1 : -1
    //     this.culomnValue[i] = [i, this.klineData[i].volume, this.culomnColor[i]]
    //   }
    // },
    // // 数据计算以及拆分，将json数据转为数组数据
    // splitData(jsonData) {
    //   const hourData = []
    //   for (let i = 0; i < jsonData.length; i++) {
    //     hourData.push([
    //       i,
    //       jsonData[i].price,
    //       jsonData[i].increase,
    //       jsonData[i].volume,
    //       jsonData[i].rate,
    //       jsonData[i].amount,
    //       jsonData[i].time
    //     ])
    //   }
    //   return hourData
    // }
  }
}
</script>
<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
.stock-card {
  // background: url('../../assets/images/stockBG.jpg') no-repeat;
  // background-size: cover;
  height: 100%;
  width: 100%;
  min-width: 450px;
  min-height: 180px;
  .value-title {
    height: 21px;
    font-size: 16px;
    font-family: Microsoft YaHei, Microsoft YaHei;
    font-weight: 400;
    color: #999999;
    line-height: 22px;
    -webkit-background-clip: text;
  }
  .name {
    text-align: center;
    height: 16px;
    font-size: 14px;
    font-family: Microsoft YaHei, Microsoft YaHei;
    font-weight: 400;
    color: #999999;
    line-height: 17px;
    -webkit-background-clip: text;
  }
  .value {
    height: 37px;
    font-size: 28px;
    font-family: Microsoft YaHei, Microsoft YaHei;
    font-weight: 400;
    color: #333333;
    line-height: 22px;
    -webkit-background-clip: text;
  }
  .rate {
    height: 16px;
    font-size: 14px;
    font-family: Microsoft YaHei, Microsoft YaHei;
    font-weight: 400;
    color: #999999;
    line-height: 22px;
    -webkit-background-clip: text;
  }
  .stock-image {
    width: 90%;
    height: 90%;
  }
}
</style>
