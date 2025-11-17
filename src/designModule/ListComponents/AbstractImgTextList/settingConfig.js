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
        label: '标题',
        enable: true
      },
      {
        // 指标
        label: '作者',
        enable: true
      },
      {
        // 指标
        label: '发布时间',
        enable: true
      },
      {
        // 指标
        label: '来源',
        enable: true
      },
      {
        label: '内容',
        enabel: true
      },
      {
        // 指标
        label: '跳转地址',
        enable: true
      },
      {
        // 指标
        label: '图片来源',
        enable: true
      },
      {
        // 指标
        label: '图片标题',
        enable: true
      },
      {
        // 指标
        label: '上架状态',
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
  type: 'abstractImgTextList',
  root: {
    version: '2024120401',
    contribution: false
  },
  customize: {
    //刷新时间
    interval: 3,
    //标题
    listTitle: '摘要图文',
    //分割线
    ifBottomLine: true,
    //圆点
    ifCircle: false,
    //分屏线显示
    triggerShow: false,
    //分屏线宽度
    triggerWidth: 5,
    //分屏宽度最小值
    triggerWidthMin: 20,
    //分屏宽度最大值
    triggerWidthMax: 80,
    //分屏透明
    triggerOpacity: 0.9,
    //分屏方向
    triggerDirection: 'row',
    //分屏线颜色
    triggerColor: '#000000',
    //图标
    icon: '',
    //是否自动播放
    autoplay: true,
    //走马灯触发方式
    trigger: 'hover',
    //适配方式图片缩放
    fitMethod: 'none',
    //图片来源
    imgSelect: '0',
    //upload上传图片
    imageList: [],
    //接收的上次返回的data
    resData: null,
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
    evenRowBackgroundColor: '',
    // 表格是否需要边框
    // border: false,
    //列表状态
    statusList: [],
    //列表状态是否显示
    statusShow: false,
    //标题是否显示
    titleShow: false,
    //列表状态选择标题
    statusTitleList: []
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
