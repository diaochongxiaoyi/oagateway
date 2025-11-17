<template>
  <div ref="chartContainer" :style="{ width: '100%', height: '100%' }"></div>
</template>

<script>
import * as echarts from 'echarts'
export default {
  name: 'static-circle',
  props: {
    numerator: Number,
    denominator: Number
  },
  data() {
    return {
      chartInstance: null
    }
  },
  watch: {
    numerator: {
      handler() {
        this.updateChart()
      }
      // immediate: true
    },
    denominator: {
      handler() {
        this.updateChart()
      }
      // immediate: true
    }
  },
  mounted() {
    this.initChart()
  },
  beforeDestroy() {
    if (this.chartInstance) {
      this.chartInstance.dispose()
    }
  },
  methods: {
    initChart() {
      this.chartInstance = echarts.init(this.$refs.chartContainer)
      this.updateChart()
    },
    updateChart() {
      const option = {
        series: [
          {
            type: 'pie',
            radius: ['55%', '85%'],
            avoidLabelOverlap: false,
            label: {
              show: false
            },
            emphasis: {
              label: {
                show: false
              }
            },
            data: [
              { value: this.numerator.toFixed(2), name: 'Numerator', itemStyle: { color: '#8ABFD6' } },
              { value: (this.denominator - this.numerator).toFixed(2), name: 'Denominator', itemStyle: { color: 'gray' } }
            ]
          }
        ],
        graphic: {
          elements: [
            {
              type: 'text',
              right: '54%', // 文本居中
              top: '45%', // 文本居中
              style: {
                text: `${this.numerator}`, // 分子
                textAlign: 'center', // 文本水平居中
                fill: '#1890FF', // 分子颜色
                fontSize: 10,
                textVerticalAlign: 'middle' // 文本垂直居中
              }
            },
            {
              type: 'text',
              left: '48%', // 文本居中
              top: '45%', // 稍微下移以避免重叠
              style: {
                text: `/${this.denominator}`, // 分母
                textAlign: 'center', // 文本水平居中
                fill: 'gray', // 分母颜色
                fontSize: 12,
                textVerticalAlign: 'middle' // 文本垂直居中
              }
            }
          ]
        }
      }

      this.chartInstance.setOption(option)
    }
  }
}
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 100%;
}
</style>
