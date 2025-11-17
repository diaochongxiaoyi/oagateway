/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-19 13:11:20
 */
import { commonConfig, displayOption } from '../../js/config'

export const settingConfig = {
  // 设置面板属性的显隐
  displayOption: {
    ...displayOption,
    dataAllocation: {
      // 是否存在数据配置
      enable: true
    },
    params: {
      enable: false
    },
    metricField: {
      label: '指标',
      enable: false,
      multiple: false // 是否多选
    },
    metricFieldList: [
      {
        // 指标
        label: '图片',
        enable: true
      },
      {
        // 指标
        label: '文字',
        enable: true
      }
    ],
    dimensionField: {
      label: '维度', // 维度/查询字段
      enable: false,
      multiple: false // 是否多选
    },
    notShowRightSetting: true
  }
}
const customConfig = {
  type: 'baseCarousel',
  root: {
    version: '2024021901'
  },
  customize: {
    url: '',
    radius: 0,
    opacity: 1,
    title: '图文轮播',
    subTitle: '图文轮播',
    imageList: [],
    imageTitleList: [],
    autoplay: true,
    interval: 3,
    //适配方式图片缩放
    fitMethod: 'none',
    //文字显示
    titleShow: '2',
    icon: ''
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
