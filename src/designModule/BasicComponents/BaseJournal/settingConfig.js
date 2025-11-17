/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-31 15:52:37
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
  type: 'baseJournal',
  root: {
    version: '2025032001'
  },
  customize: {
    interval: 3,
    id: ''
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
