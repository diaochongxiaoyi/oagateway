/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-14 14:22:23
 */
import { commonConfig, displayOption } from '@/designModule/js/config'

export const settingConfig = {
  data: [],
  color: '',
  displayOption: {
    // 设置dataType为2可拉取新闻
    dataType: 2,
    newsType: 'lm',
    newsPageNum: 10,
    newsSource: '',
    ...displayOption,
    metricField: {
      label: '指标',
      enable: false,
      multiple: false // 是否多选
    },
    metricFieldList: [
      {
        label: '标题',
        enabel: true
      },
      {
        label: '描述',
        enabel: true
      },
      {
        // 指标
        label: '图片地址',
        enable: true
      },
      {
        label: '跳转地址',
        enabel: true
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
  // 设置dataType为2可拉取新闻
  dataType: 2,
  type: 'textListNew',
  root: {
    version: '2024120401',
    contribution: false
  },
  customize: {
    //是否自动循环
    ifInterval: false,
    //刷新时间
    interval: 3,
    //标题
    listTitle: '文本列表new',
    //适配方式图片缩放
    fitMethod: 'fill',
    //分割线
    ifBottomLine: true,
    //圆点
    ifCircle: false,
    //图标
    icon: '',
    // 表格头部高度
    headerHeight: 38,
    // 表格头部背景颜色
    headerBackgroundColor: '#fafafa',
    // 表格头部字体颜色
    headerFontColor: '#909399',
    // 表格头部字体大小
    headerFontSize: 14,
    // 表格主体背景颜色
    bodyBackgroundColor: '',
    // 表格主体字体颜色
    bodyFontColor: '#606266',
    // 表格主体字体大小
    bodyFontSize: 14,
    // 表格是否需要斑马纹
    stripe: false,
    // 表格奇数行背景颜色
    oddRowBackgroundColor: '',
    // 表格偶数行背景颜色‘
    evenRowBackgroundColor: ''
    // 表格是否需要边框
    // border: false,
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
