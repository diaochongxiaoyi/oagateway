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
  type: 'favoriteWorkflow',
  root: {
    version: '2023120201',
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
    fontColor: '#36474f',
    //圆点颜色
    circleColor: '#808080',
    //圆点大小
    circleSize: 10
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
