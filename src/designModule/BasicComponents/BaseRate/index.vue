<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-11 10:43:24
-->
<template>
  <div class="db-design-wrap">
    <div class="db-design">
      <strong style="font-size: 24px">{{ sourceCurrency }}兑{{ tagCurrency }}</strong>
      <div style="margin-top: 20px">
        {{ now }}
        <span :style="{ color: rate > 0 ? '#FF0000' : '#008000', marginLeft: '10px' }">{{ rate > 0 ? '+' : '' }}{{ rate }}</span>
        <span :style="{ color: rises > 0 ? '#FF0000' : '#008000', marginLeft: '10px' }">{{ rises > 0 ? '+' : '' }}{{ rises }}%</span>
      </div>
      <el-row style="margin-top: 20px">
        <el-col :span="3">
          <div style="display: flex; justify-content: center; align-items: center; height: 100%">
            <img style="width: 42px; height: 28px" :src="getFlag(sourceAbbreviation)" alt="国旗" />
          </div>
        </el-col>
        <el-col :span="21">
          <el-select v-model="sourceAbbreviation" placeholder="请选择目标货币" style="width: 80%" @change="changeSourceAmount">
            <el-option
              v-for="country in countries"
              :key="country.abbreviation"
              :label="`${country.name}/${country.abbreviation}`"
              :value="`${country.name}/${country.abbreviation}`"
            >
            </el-option>
          </el-select>
        </el-col>
      </el-row>
      <el-row style="margin-top: 20px">
        <el-col :span="3">
          <div style="display: flex; justify-content: center; align-items: center; height: 100%; margin-top: 5px">
            <span style="font-size: 17px">{{ getIcon(sourceAbbreviation) }}</span>
          </div>
        </el-col>
        <el-col :span="21">
          <el-input v-model="sourceAmount" placeholder="请输入金额" style="width: 80%" @input="changeSourceAmount" />
        </el-col>
      </el-row>
      <el-row style="margin-top: 20px">
        <el-col :span="3">
          <div style="display: flex; justify-content: center; align-items: center; height: 100%">
            <img style="width: 42px; height: 28px" :src="getFlag(tagAbbreviation)" alt="国旗" />
          </div>
        </el-col>
        <el-col :span="21">
          <el-select v-model="tagAbbreviation" placeholder="请选择目标货币" style="width: 80%" @change="changeTagAmount">
            <el-option
              v-for="country in countries"
              :key="country.abbreviation"
              :label="`${country.name}/${country.abbreviation}`"
              :value="`${country.name}/${country.abbreviation}`"
            >
            </el-option>
          </el-select>
        </el-col>
      </el-row>
      <el-row style="margin-top: 20px">
        <el-col :span="3">
          <div style="display: flex; justify-content: center; align-items: center; height: 100%; margin-top: 5px">
            <span style="font-size: 17px">{{ getIcon(tagAbbreviation) }}</span>
          </div>
        </el-col>
        <el-col :span="21">
          <el-input v-model="tagAmount" placeholder="请输入金额" style="width: 80%" @input="changeTagAmount" />
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script>
import API from '../BasePrice/api.js'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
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
      sourceCurrency: '美元',
      tagCurrency: '人民币',
      sourceAbbreviation: '美元/USD',
      tagAbbreviation: '人民币/CNY',
      sourceAmount: 1,
      tagAmount: 0,
      countries: [
        { name: '澳元', abbreviation: 'AUD', flag: require('./images/AUD.png'), icon: '$' },
        { name: '加元', abbreviation: 'CAD', flag: require('./images/CAD.png'), icon: '$' },
        { name: '人民币', abbreviation: 'CNY', flag: require('./images/CNY.png'), icon: '¥' },
        { name: '欧元', abbreviation: 'EUR', flag: require('./images/EUR.png'), icon: '€' },
        { name: '英镑', abbreviation: 'GBP', flag: require('./images/GBP.png'), icon: '£' },
        { name: '港币', abbreviation: 'HKD', flag: require('./images/HKD.png'), icon: '$' },
        { name: '日元', abbreviation: 'JPY', flag: require('./images/JPY.png'), icon: '¥' },
        { name: '澳门元', abbreviation: 'MOP', flag: require('./images/MOP.png'), icon: 'MOP$' },
        { name: '新西兰元', abbreviation: 'NZD', flag: require('./images/NZD.png'), icon: '$' },
        { name: '新加坡元', abbreviation: 'SGD', flag: require('./images/SGD.png'), icon: 'S$' },
        { name: '美元', abbreviation: 'USD', flag: require('./images/USD.png'), icon: '$' },
        { name: '瑞郎', abbreviation: 'CHF', flag: require('./images/CHF.png'), icon: '$' },
        { name: '马币', abbreviation: 'MYR', flag: require('./images/MYR.png'), icon: '$' },
        { name: '台币', abbreviation: 'TWD', flag: require('./images/TWD.png'), icon: '$' }
      ],
      timer: null,
      now: 0,
      rate: 0,
      rises: 0,
      flag: 0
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
      const source = this.sourceAbbreviation.split('/')[1]
      const tag = this.tagAbbreviation.split('/')[1]
      if (source === tag) {
        this.now = 1
        this.rate = 0
        this.rises = 0
        this.tagAmount = 1
        this.sourceAmount = 1
        this.sourceCurrency = this.sourceAbbreviation.split('/')[0]
        this.tagCurrency = this.tagAbbreviation.split('/')[0]
        return
      }
      const url = 'http://hq.sinajs.cn/list=' + source + tag
      trRequestGet(API.sina, { url: url }, { hideLoading: true }).then(resp => {
        let str = ''
        for (const key in resp) {
          str += resp[key]
        }
        const codeMatch = str.match(/hq_str_(\w+)=/)
        if (str.match(/="([^"]+)"/)) {
          const dataStr = str.match(/="([^"]+)"/)[1]
          const dataArray = dataStr.split(',')
          this.now = dataArray[8]
          this.rate = parseFloat((dataArray[8] - dataArray[3]).toFixed(4))
          this.rises = parseFloat(((dataArray[8] / dataArray[3] - 1) * 100).toFixed(4))
          if (this.flag === 0) {
            this.tagAmount = (this.sourceAmount * this.now).toFixed(4)
          } else {
            this.sourceAmount = (this.tagAmount / this.now).toFixed(4)
          }
        } else {
          this.now = 0
          this.rate = 0
          this.rises = 0
          this.tagAmount = 0
          this.$message.error('当前货币不支持直接兑换,请重新选择')
        }
      })
    },
    getFlag(value) {
      const abbreviation = value.split('/')[1]
      const country = this.countries.find(item => item.abbreviation === abbreviation)
      return country ? country.flag : ''
    },
    getIcon(value) {
      const abbreviation = value.split('/')[1]
      const country = this.countries.find(item => item.abbreviation === abbreviation)
      return country ? country.icon : ''
    },
    changeSourceAmount(value) {
      this.sourceCurrency = value.split('/')[0]
      this.flag = 0
      this.initData()
    },
    changeTagAmount(value) {
      this.tagCurrency = value.split('/')[0]
      this.flag = 1
      this.initData()
    }
  }
}
</script>

<style lang="scss" scoped>
.db-design-wrap {
  height: 100%;
  overflow: auto;
  .db-design {
    margin: 20px;
    display: flex;
    flex-direction: column;
  }
}
</style>
