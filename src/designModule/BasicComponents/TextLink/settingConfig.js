/*
 * @description: 跳转配置
 * @Date: 2022-09-02 09:32:00
 * @Author: xingheng
 */

import { commonConfig } from '@/designModule/js/config'

export const settingConfig = {
  displayOption: {
    dataAllocation: {
      // 是否存在数据配置
      enable: false
    }
  }
}
const customConfig = {
  type: 'textLink',
  root: {
    version: '2023071101',
    contribution: false
  },
  customize: {
    //是否显示圆点
    ifCircle: true,
    //显示模式
    showModel: 'mix',
    //是否显示分割线
    ifBottomLine: true,
    //列间距
    columnGap: 20,
    //行间距
    rowGap: 20,
    //字体大小
    fontSize: 14,
    //字体颜色
    fontColor: '#999898',
    //圆点颜色
    circleColor: '#808080',
    //圆点大小
    circleSize: 10,
    linkList: [
      {
        name: '模块1',
        url: 'http://www.jxcc.com',
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        iconColor: '#007aff' // 图标颜色
      },
      {
        name: '模块2',
        url: 'http://www.jxcc.com',
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        iconColor: '#007aff' // 图标颜色
      },
      {
        name: '模块3',
        url: 'http://www.jxcc.com',
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        iconColor: '#007aff' // 图标颜色
      },
      {
        name: '模块4',
        url: 'http://www.jxcc.com',
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        iconColor: '#007aff' // 图标颜色
      }
    ]
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
