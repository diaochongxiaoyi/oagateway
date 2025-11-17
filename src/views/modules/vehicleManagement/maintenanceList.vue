<template>
  <div>
    <tr-search-form
      ref="searchForm"
      label-width="100px"
      :list-types="formOption.listTypes"
      :form-items="formOption.formItems"
      :data="formDate"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <div class="paddinglr30">
      <div class="card-container-wrapper">
        <div v-for="(item, index) in topDiv" :key="index" class="card-container">
          <el-card shadow="hover" class="card">
            <div class="card-content">
              <span class="card-label">{{ item.label }}</span>
              <span class="card-number">{{ item.number }}</span>
            </div>
          </el-card>
        </div>
      </div>
      <div class="tabs-with-button"></div>
      <div class="right-controls">
        <el-radio-group v-model="formatDate.r1" size="mini">
          <el-radio-button v-for="item in timeType" :key="item.value" :label="item.label"></el-radio-button>
        </el-radio-group>
        <el-date-picker
          v-model="formatDate.d1"
          class="date-picker"
          type="daterange"
          range-separator="至"
          value-format="yyyy-MM-dd"
          placeholder="选择日期"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleDateChange('r1', 'd1')"
        >
        </el-date-picker>
      </div>
      <div ref="echart1" class="echart1" style="width: 1200px; height: 400px"></div>
      <div class="divider"></div>
      <div class="right-controls">
        <el-radio-group v-model="formatDate.r2" size="mini">
          <el-radio-button v-for="item in timeType" :key="item.value" :label="item.label"></el-radio-button>
        </el-radio-group>
        <el-date-picker
          v-model="formatDate.d2"
          class="date-picker"
          type="daterange"
          range-separator="至"
          value-format="yyyy-MM-dd"
          placeholder="选择日期"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleDateChange('r2', 'd2')"
        >
        </el-date-picker>
      </div>
      <div ref="echart2" class="echart1" style="width: 1200px; height: 400px"></div>
      <div class="divider"></div>
      <div class="right-controls">
        <el-radio-group v-model="formatDate.r3" size="mini">
          <el-radio-button v-for="item in timeType" :key="item.value" :label="item.label"></el-radio-button>
        </el-radio-group>
        <el-date-picker
          v-model="formatDate.d3"
          class="date-picker"
          type="daterange"
          range-separator="至"
          value-format="yyyy-MM-dd"
          placeholder="选择日期"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleDateChange('r3', 'd3')"
        >
        </el-date-picker>
      </div>
      <div ref="echart3" class="echart1" style="width: 1200px; height: 400px"></div>
    </div>
  </div>
</template>

<script>
import * as echarts from 'echarts'

export default {
  name: 'maintenance-list',
  data() {
    return {
      formDate: {
        useDriverTimeEnd: '',
        useDriverTimeStart: '',
        useVehicleTimeStart: '',
        useVehicleTimeEnd: '',
        vehicleMaintenanceAmountTimeEnd: '',
        vehicleMaintenanceAmountTimeStart: '',
        vehicleMaintenanceTimeEnd: '',
        vehicleMaintenanceTimeStart: ''
      },
      formatDate: {
        d1: '',
        r1: '',
        d2: '',
        r2: '',
        d3: '',
        r3: '',
        d4: '',
        r4: ''
      },
      // tabs 选中项
      topDiv: [
        {
          label: '维保次数',
          value: 'first',
          number: 0
        },
        {
          label: '维保金额',
          value: 'second',
          number: 0
        },
        {
          label: '个人出车',
          value: 'third',
          number: 0
        }
      ],
      timeType: [
        {
          label: '今日',
          value: 'today'
        },
        {
          label: '本周',
          value: 'week'
        },
        {
          label: '本月',
          value: 'month'
        },
        {
          label: '全年',
          value: 'year'
        }
      ],
      activeName: 'first',
      formOption: {
        formData: {},
        listTypes: {
          sysCodeList: [],
          vehicleList: [],
          driverList: []
        },
        formItems: [
          {
            label: '所属组织',
            prop: 'ownerOrgId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织',
              clearable: true
            }
          },
          {
            label: '时间范围',
            prop: 'dataStatisticsTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },

      // 表格加载状态
      loading: false
    }
  },
  watch: {
    'formatDate.r1'(newVal) {
      this.updateDateRange(newVal, 'd1')
    },
    'formatDate.r2'(newVal) {
      this.updateDateRange(newVal, 'd2')
    },
    'formatDate.r3'(newVal) {
      this.updateDateRange(newVal, 'd3')
    }
  },
  async mounted() {
    await this.loadData()
    this.getListBySysCodeList()
  },
  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['vehicle_message'] }).then(res => {
        if (res.code === 200) {
          this.formOption.listTypes.sysCodeList = res.result
        }
      })
    },
    handleDateChange(radioKey, timeKey) {
      this.formatDate[radioKey] = ''
      // this.formatDate[timeKey] = []
      this.changeData()
    },
    updateDateRange(newVal, dateKey) {
      const now = new Date()
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay() + 1))
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const startOfYear = new Date(now.getFullYear(), 0, 1)
      const today = new Date()

      const formatDate = date =>
        date
          .toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          })
          .replace(/\//g, '-')

      if (newVal === '今日') {
        this.formatDate[dateKey] = [formatDate(today), formatDate(today)]
      } else if (newVal === '本周') {
        this.formatDate[dateKey] = [formatDate(startOfWeek), formatDate(today)]
      } else if (newVal === '本月') {
        this.formatDate[dateKey] = [formatDate(startOfMonth), formatDate(today)]
      } else if (newVal === '全年') {
        this.formatDate[dateKey] = [formatDate(startOfYear), formatDate(today)]
      }
      this.changeData()
      this.loadData()
    },
    changeData() {
      this.formDate.selfMaintenanceTimeEnd = this.formatDate.d2 ? this.formatDate.d2[1] : ''
      this.formDate.selfMaintenanceTimeStart = this.formatDate.d2 ? this.formatDate.d2[0] : ''
      this.formDate.dataStatisticsTimeStart = this.formatDate.d1 ? this.formatDate.d1[0] : ''
      this.formDate.dataStatisticsTimeEnd = this.formatDate.d1 ? this.formatDate.d1[1] : ''

      this.formDate.selfMaintenanceAmountTimeEnd = this.formatDate.d3 ? this.formatDate.d3[1] : ''
      this.formDate.selfMaintenanceAmountTimeStart = this.formatDate.d3 ? this.formatDate.d3[0] : ''
    },
    formSearchClick() {
      this.loadData()
    },
    formResetClick() {
      this.formDate = {
        useDriverTimeEnd: '',
        useDriverTimeStart: '',
        useVehicleTimeStart: '',
        useVehicleTimeEnd: '',
        vehicleMaintenanceAmountTimeEnd: '',
        vehicleMaintenanceAmountTimeStart: '',
        vehicleMaintenanceTimeEnd: '',
        vehicleMaintenanceTimeStart: ''
      }
      this.formatDate = {
        d1: '',
        r1: '',
        d2: '',
        r2: '',
        d3: '',
        r3: '',
        d4: '',
        r4: ''
      }
      this.loadData()
    },
    // 获取表格数据
    async loadData() {
      this.loading = true
      delete this.formDate.dataStatisticsTime
      this.$commonPost('vehicle', 'maintenanceList', this.formDate).then(res => {
        if (res.code === 200) {
          this.eChartData = res.result
          this.topDiv[0].number = res.result.maintenanceNum || 0
          this.topDiv[1].number = res.result.maintenanceAmount || 0
          this.topDiv[2].number = res.result.useVehicleNum || 0
          this.initEchart1()
          this.initEchart2()
          this.initEchart3()
          this.loading = false
        }
      })
    },

    handleButtonClick() {
      // 按钮点击事件处理逻辑
      console.log('新增按钮被点击')
    },
    initEchart1() {
      const echartDom = this.$refs.echart1
      const myChart = echarts.init(echartDom)

      const option = {
        title: {
          text: '本人出车次数'
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        grid: {
          left: '0%', // 图表居左
          right: '10%',
          bottom: '10%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: this.eChartData.selfDriverList.map(item => item.x),
          axisLabel: {
            interval: 0,
            rotate: 45,
            width: 1000 // 固定宽度
          }
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '次数',
            type: 'bar',
            data: this.eChartData.selfDriverList.map(item => item.y),
            barWidth: '30px', // 固定每个柱子的宽度
            itemStyle: {
              color: '#409eff'
            }
          }
        ]
      }

      myChart.setOption(option)
    },
    initEchart2() {
      const echartDom = this.$refs.echart2
      const myChart = echarts.init(echartDom)

      const option = {
        title: {
          text: '本人维保次数'
        },
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          left: '0%',
          right: '10%',
          bottom: '10%',
          containLabel: true,
          backgroundColor: '#f5f7fa' // 设置背景色
        },
        xAxis: {
          type: 'category',
          data: this.eChartData.selfMaintenanceList.map(item => item.x)
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '全部',
            type: 'bar',
            data: this.eChartData.selfMaintenanceList.map(item => item.y),
            barWidth: '30px', // 固定每个柱子的宽度
            itemStyle: {
              color: '#409eff'
            }
          },
          {
            name: '例行保养',
            type: 'bar',
            data: this.eChartData.selfMaintenanceList.map(item => item.y1),
            barWidth: '30px', // 固定每个柱子的宽度
            itemStyle: {
              color: '#67C23A'
            }
          },
          {
            name: '故障维修',
            type: 'bar',
            data: this.eChartData.selfMaintenanceList.map(item => item.y2),
            barWidth: '30px', // 固定每个柱子的宽度
            itemStyle: {
              color: '#F7BA2A'
            }
          }
        ]
      }

      myChart.setOption(option)
    },
    initEchart3() {
      const echartDom = this.$refs.echart3
      const myChart = echarts.init(echartDom)

      const option = {
        title: {
          text: '本人维保金额(元)'
        },
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          left: '0%',
          right: '10%',
          bottom: '10%',
          containLabel: true,
          backgroundColor: '#f5f7fa' // 设置背景色
        },
        xAxis: {
          type: 'category',
          data: this.eChartData.selfMaintenanceAmountList.map(item => item.x)
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '全部',
            type: 'bar',
            data: this.eChartData.selfMaintenanceAmountList.map(item => item.y),
            barWidth: '30px', // 固定每个柱子的宽度
            itemStyle: {
              color: '#409eff'
            }
          },
          {
            name: '例行保养',
            type: 'bar',
            data: this.eChartData.selfMaintenanceAmountList.map(item => item.y1),
            barWidth: '30px', // 固定每个柱子的宽度
            itemStyle: {
              color: '#67C23A'
            }
          },
          {
            name: '故障维修',
            type: 'bar',
            data: this.eChartData.selfMaintenanceAmountList.map(item => item.y2),
            barWidth: '30px', // 固定每个柱子的宽度
            itemStyle: {
              color: '#F7BA2A'
            }
          }
        ]
      }

      myChart.setOption(option)
    }
  }
}
</script>

<style scoped>
.card-container-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  margin-bottom: 20px;
  background-color: #f0f2f5;
  padding: 20px;
  border-radius: 10px;
}

.card-container {
  flex: 1 1 250px;
  max-width: 250px;
}

.card {
  width: 100%;
  border-radius: 10px;
  overflow: hidden;
  background-color: #ffffff;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s;
}

.card:hover {
  transform: translateY(-5px);
}

.card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 15px;
  text-align: center;
}

.card-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.card-number {
  font-size: 20px;
  color: #409eff;
}

.paddinglr30 {
  padding-left: 30px;
  padding-right: 30px;
}

.tabs-with-button {
  display: flex;
  align-items: center;
}

.el-tabs {
  flex: 1;
}

.right-controls {
  float: right;
}

.date-picker {
  margin-left: 20px;
}

.echart1 {
  height: 400px;
  width: 1200px;
  top: 30px;
}
.divider {
  height: 2px;
  background-color: #e0e0e0;
  margin: 20px 0;
  border-radius: 1px;
}
</style>
