/*
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-19 10:29:10
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2023-12-20 11:13:10
 * @FilePath: \dash-board-ui\packages\BasicComponents\BaseCarousel\settingConfig.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { commonConfig, displayOption } from '@/designModule/js/config'

export const settingConfig = {
  data: null,
  // 设置面板属性的显隐
  displayOption: {
    dataAllocation: {
      // 是否存在数据配置
      enable: false
    }
  }
}
const customConfig = {
  type: 'baseMenu',
  root: {
    version: '2023103001',
    contribution: false,
    navTitle: false
  },
  customize: {
    backgroundColor: 'rgba(46, 145, 249, 1)',
    backgroundType: 'color',
    backgroundImage: [],
    showAside: true,
    logo: [],
    title: {
      text: '显示名称',
      fontSize: '24',
      fontWeight: '400',
      color: '#fff'
    },
    welcome: {
      text: '欢迎欢迎',
      fontSize: '14',
      fontWeight: '300',
      color: 'rgba(255, 255, 255, 1)'
    },
    textColor: 'rgba(255, 255, 255, 0.8)',
    menuColor: 'rgba(84, 92, 100, 1)',
    activeTextColor: 'rgba(255, 255, 255, 1)'
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
