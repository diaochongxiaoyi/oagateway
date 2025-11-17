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
  type: 'iconLink',
  root: {
    version: '2024110501',
    contribution: false
  },
  customize: {
    row: 0,
    linkList: [
      {
        name: '模块1',
        url: 'http://www.jxcc.com',
        referenceBiz: '',
        referenceName: '',
        moduleType: 2,
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        icon: '17A发送', // 图标
        iconColor: '#fffff' // 图标颜色
      },
      {
        name: '模块2',
        url: 'http://www.jxcc.com',
        referenceBiz: '',
        referenceName: '',
        moduleType: 2,
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        icon: '17A发送', // 图标
        iconColor: '#ffffff' // 图标颜色
      },
      {
        name: '模块3',
        url: 'http://www.jxcc.com',
        referenceBiz: '',
        referenceName: '',
        moduleType: 2,
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        icon: '17A发送', // 图标
        iconColor: '#007aff' // 图标颜色
      },
      {
        name: '模块4',
        url: 'http://www.jxcc.com',
        referenceBiz: '',
        referenceName: '',
        moduleType: 2,
        target: '_blank', // _blank:新窗口打开，_self:当前窗口打开
        icon: '17A发送', // 图标
        iconColor: '#007aff' // 图标颜色
      }
    ]
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
