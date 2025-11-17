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
  type: 'baseCalendar',
  root: {
    version: '2023110601'
  },
  customize: {
    interval: 3
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
