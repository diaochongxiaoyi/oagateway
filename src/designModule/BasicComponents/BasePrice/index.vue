<template>
  <div class="db-design-wrap" style="overflow: auto">
    <div class="stock-card">
      <el-row>
        <el-col :span="2">
          <br />
        </el-col>
        <el-col :span="8" class="center-col">
          <br />
          <el-row>
            <p class="value-title">
              {{ hqData.name + '(' + hqData.code + ')'
              }}<i class="el-icon-edit-outline" style="color: rgb(0, 122, 255)" @click="showEditDialog"></i>
            </p>
          </el-row>
          <el-row style="margin-top: 10px">
            <span class="value">{{ hqData.now }} <span class="rate">CNY</span></span>
          </el-row>
          <el-row>
            <p class="rate" :style="{ color: hqData.value >= 0 ? upColor : downColor }">
              <i :class="hqData.value >= 0 ? 'el-icon-caret-top' : 'el-icon-caret-bottom'" style="font-size: 14px"></i>{{ hqData.rate }}
            </p>
          </el-row>
        </el-col>
        <el-col :span="2">
          <br />
          <br />
        </el-col>
        <el-col :span="12">
          <el-image
            class="stock-image"
            :src="'https://image.sinajs.cn/newchart/v5/futures/mins/' + hqData.code + '.gif'"
            fit="fill"
            draggable="false"
            @click="jumpToSign(hqData.code)"
          />
          <p class="tips">以上数据来源于新浪财经</p>
        </el-col>
      </el-row>
    </div>
    <setting-dialog ref="settingDialogRef" @confirm="changeCode"></setting-dialog>
  </div>
</template>

<script>
import commonMixins from '@/designModule/js/mixins/commonMixins'
import paramsMixins from '@/designModule/js/mixins/paramsMixins'
import linkageMixins from '@/designModule/js/mixins/linkageMixins'
import SettingDialog from './components/SettingDialog.vue'
import API from './api.js'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'

export default {
  name: 'index',
  components: {
    SettingDialog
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
      upColor: '#FF0000', //增长颜色
      upBorderColor: '#8A0000',
      downColor: '#008000', // 下跌颜色
      downBorderColor: '#008F28',
      hqData: {
        code: 'CU0',
        name: '沪铜连续',
        rate: 0,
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
    showEditDialog() {
      this.$refs.settingDialogRef.show()
    },
    async initData() {
      const url = 'http://hq.sinajs.cn/list=' + this.hqData.code
      trRequestGet(API.sina, { url: url }, { hideLoading: true }).then(resp => {
        let str = ''
        for (const key in resp) {
          str += resp[key]
        }
        const codeMatch = str.match(/hq_str_(\w+)=/)
        const code = codeMatch ? codeMatch[1] : this.hqData.code
        const dataStr = str.match(/="([^"]+)"/)[1]
        const dataArray = dataStr.split(',')
        const futureData = {
          name: dataArray[0], // 期货名称
          code: code, // 期货代码
          open: parseFloat(dataArray[2]), // 开盘价
          high: parseFloat(dataArray[3]), // 最高价
          low: parseFloat(dataArray[4]), // 最低价
          close: parseFloat(dataArray[5]), // 收盘价
          volume: parseInt(dataArray[13]), // 成交量
          amount: parseInt(dataArray[14]), // 成交额
          date: dataArray[17], // 日期
          lastPrice: parseFloat(dataArray[19]), // 最新价
          change: parseFloat(dataArray[27]) // 涨跌幅
        }
        this.hqData = {
          name: this.hqData.name || futureData.name,
          code: futureData.code,
          rate: futureData.change.toFixed(2),
          value: futureData.change,
          now: futureData.lastPrice
        }
      })
    },
    jumpToSign(code) {
      const link = 'https://finance.sina.com.cn/futures/quotes/' + code + '.shtml'
      window.open(link, '_blank')
    },
    changeCode(val) {
      this.hqData = {
        name: val.showName,
        code: val.futuresCode,
        rate: 0,
        value: 0,
        now: 0
      }
      this.initData()
    }
  }
}
</script>
<style lang="scss" scoped>
@import '../../assets/style/chartStyle.scss';
.stock-card {
  height: 100%;
  width: 100%;
  min-width: 450px;
  min-height: 180px;
  margin-top: 20px;
  position: relative; // 添加这一行
  .value-title {
    height: 21px;
    font-size: 16px;
    font-family: Microsoft YaHei, Microsoft YaHei;
    font-weight: 400;
    color: #999999;
    line-height: 22px;
    -webkit-background-clip: text;
  }
  .tips {
    right: 40px;
    height: 21px;
    font-size: 10px;
    font-family: Microsoft YaHei, Microsoft YaHei;
    font-weight: 400;
    color: #999999;
    line-height: 22px;
    -webkit-background-clip: text;
    text-align: right; // 添加这一行
    position: absolute; // 添加这一行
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
.db-design-wrap {
  height: 100%;
  overflow: auto;
}
</style>
