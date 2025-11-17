/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-14 15:08:18
 */
import { commonConfig, displayOption } from '../../js/config'

export const settingConfig = {
  data: [],
  // 设置面板属性的显隐
  displayOption: {
    ...displayOption,
    // dataAllocation: {
    //   // 是否存在数据配置
    //   enable: false
    // },
    // params: {
    //   enable: false
    // },
    dataAllocation: {
      // 是否存在数据配置
      enable: true
    },
    metricField: {
      label: '指标',
      enable: false,
      multiple: false // 是否多选
    },
    metricFieldList: [
      {
        // 指标
        label: '标题',
        enable: true
      },
      {
        // 指标
        label: '内容',
        enable: true
      },
      {
        label: '时间',
        enable: true
      }
    ],
    dimensionField: {
      label: '维度', // 维度/查询字段
      enable: false,
      multiple: false // 是否多选
    }
  }
}
const customConfig = {
  type: 'baseTextCarousel',
  root: {
    version: '2023110601'
  },
  customize: {
    url: '',
    radius: 0,
    opacity: 1,
    icon: '',
    title: '文本轮播',
    subTitle: '文本轮播',
    textList: [],
    showList: [],
    //接收的上次返回的data
    resData: null,
    autoplay: true,
    interval: 3
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
