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
  type: 'imageLink',
  root: {
    version: '2023071101',
    contribution: false
  },
  customize: {
    linkList: []
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
