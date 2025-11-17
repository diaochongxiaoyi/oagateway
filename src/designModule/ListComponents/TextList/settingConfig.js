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
    ...displayOption,
    // 设置dataType为2可拉取新闻
    dataType: 2,
    newsPageNum: 10,
    newsType: 'lm',
    newsSource: '',
    // 设置hasKnowladge为true可拉取知识中心
    hasKonwledge: true,
    konwledgeType: 'ml',
    konwledgeSource: '',
    metricField: {
      label: '指标',
      enable: false,
      multiple: false // 是否多选
    },
    metricFieldList: [
      {
        // 指标
        label: '内容',
        enable: true
      },
      {
        // 指标
        label: '跳转地址',
        enable: true
      },
      {
        // 指标
        label: '来源',
        enable: true
      },
      {
        label: '发布时间',
        enabel: true
      },
      {
        // 指标
        label: '状态',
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
  type: 'textList',
  root: {
    version: '2025010201',
    contribution: false
  },
  customize: {
    //标题
    listTitle: '文本列表',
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
