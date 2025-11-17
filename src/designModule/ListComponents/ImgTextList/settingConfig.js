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
    newsSource: '',
    ...displayOption,
    metricField: {
      label: '指标',
      enable: false,
      multiple: false // 是否多选
    },
    newsPageNum: 10,
    //指标列表
    metricFieldList: [
      {
        // 指标
        label: '图片地址',
        enable: true
      },
      {
        // 指标
        label: '图片标题',
        enable: true
      },
      {
        label: '跳转地址',
        enabel: true
      },
      {
        label: '描述',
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
  type: 'imgTextList',
  root: {
    version: '2023071101',
    contribution: false
  },
  customize: {
    //刷新时间
    interval: 100,
    //标题
    listTitle: '图文列表',
    //图标
    icon: '',
    //适配方式图片缩放
    fitMethod: 'none',
    //间距
    gap: 20,
    height: 130,
    width: 184,
    //文字显示
    titleShow: '2',
    //适配方式间距
    flexMethod: '1',
    //图片排列方式
    displayDirection: 'row',
    //每组个数
    listNum: 3,
    //图片大小
    size: '1',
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
