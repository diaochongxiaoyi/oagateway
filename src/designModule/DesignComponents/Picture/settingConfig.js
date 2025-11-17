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
  type: 'picture',
  root: {
    version: '2023071101'
  },
  customize: {
    url: '',
    radius: 0,
    opacity: 1
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
