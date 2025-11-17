/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 16:32:21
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
  type: 'video',
  root: {
    version: '2023110601'
  },
  customize: {
    videoType: 'video/mp4',
    videoList: [],
    imageList: [],
    loop: false,
    autoplay: false
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
