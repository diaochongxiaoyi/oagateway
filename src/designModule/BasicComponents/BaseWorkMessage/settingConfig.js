/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-08 11:00:44
 */
import { commonConfig } from '../../js/config'

export const settingConfig = {
  // 设置面板属性的显隐
  displayOption: {
    dataAllocation: {
      // 是否存在数据配置
      enable: false
    }
  }
}
const customConfig = {
  type: 'baseWorkMessage',
  root: {
    version: '2023110601'
  },
  customize: {
    todo: true,
    done: true,
    message: true,
    notice: true,
    interval: 60
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
