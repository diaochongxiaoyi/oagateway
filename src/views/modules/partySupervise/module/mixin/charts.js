/*
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-10-11 14:09:35
 * @LastEditors: yuanhairong && yuanhairong@jxcc.com
 * @LastEditTime: 2024-10-16 16:48:30
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/mixin/charts.js
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
 */
export default {
  methods: {
    itemPie(data) {
      const { total, yearNum, dynamicNum } = data
      const options = {
        title: {
          text: '事项总数',
          subtext: total,
          left: 'left'
        },
        tooltip: {
          trigger: 'item'
        },
        legend: {
          orient: 'vertical',
          left: 'right'
        },
        series: [
          {
            name: '',
            type: 'pie',
            radius: '50%',
            data: [
              { value: yearNum, name: '年度计划' },
              { value: dynamicNum, name: '动态事项' }
            ]
          }
        ]
      }
      return options
    },
    departmentBar(dataList) {
      const xAxis = dataList.map(item => item.orgName)
      const data = dataList.map(item => {
        return { value: item.orgItemTotal }
      })
      const [startValue, endValue] = [0, 2]
      const color = ['#8CFFD3', '#B99EFF', '#96CCFF', '#FFBD8E']
      const options = {
        title: {
          text: '责任部门',
          subtext: '',
          left: 'left'
        },
        xAxis: {
          type: 'category',
          data: xAxis
        },
        yAxis: {
          type: 'value'
        },
        // dataZoom: {
        //   show: false,
        //   startValue,
        //   endValue
        // },
        series: [
          {
            data: data.map((d, index) => {
              return {
                ...d,
                itemStyle: {
                  color: color[index]
                }
              }
            }),
            type: 'bar'
          }
        ]
      }
      return options
    },
    finishRateBar(data, xAxis = ['部门1', '部门2']) {
      const color = ['#96CCFF', '#FFBD8E', '#8CFFD3', '#B99EFF']
      const options = {
        title: {
          text: '总完成率',
          subtext: '',
          left: 'left'
        },
        xAxis: {
          type: 'category',
          data: xAxis
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            data: data.map((d, index) => {
              return {
                ...d,
                itemStyle: {
                  color: color[index]
                }
              }
            }),
            type: 'bar'
          }
        ]
      }
      return options
    }
  }
}
