/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-09 14:46:39
 */
import { commonConfig, displayOption } from '../../js/config'

export const settingConfig = {
  // 设置面板属性的显隐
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
  type: 'baseImgCarousel',
  root: {
    version: '2024143601'
  },
  customize: {
    url: '',
    radius: 0,
    opacity: 1,
    title: '图片轮播',
    subTitle: '图片轮播',
    imageList: [],
    // 图片的标题
    // imageTitleList: [],
    autoplay: true,
    interval: 3,
    //适配方式图片缩放
    fitMethod: 'none',
    icon: ''
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
