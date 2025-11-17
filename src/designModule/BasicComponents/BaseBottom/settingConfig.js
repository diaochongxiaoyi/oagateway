/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-14 14:22:23
 */
import { commonConfig, displayOption } from '@/designModule/js/config'

export const settingConfig = {
  ...displayOption,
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
  type: 'baseBottom',
  root: {
    version: '2023103001',
    contribution: false,
    navTitle: false
  },
  customize: {
    // 背景颜色
    backgroundColor: 'rgba(255, 255, 255, 255)',
    // 字体颜色
    fontColor: 'rgba(179, 179, 179, 179)',
    //字体大小
    fontSize: '12',
    //字体样式
    fontFamily: 'Microsoft Yahei',
    //字体粗细
    fontWeight: '400',
    //高度
    height: '200',
    showAside: true,
    logo: {
      src: require('@/assets/images/logo.png')
    },
    baseInfoList: [
      { name: '版权所有', value: '江西铜业集团有限公司' },
      { name: 'Copyright', value: '2007 All Rights Reserved' },
      { name: '赣公网安备', value: '36068102000012' },
      { name: '赣ICP备', value: '05000788' },
      { name: '工商注册号', value: '3600001126406(1-1)' },
      { name: '地址', value: '中国 江西省贵溪市冶金大道' },
      { name: '电话', value: '0701-3777070' },
      { name: 'Email', value: 'jxcc@jxcc.com' }
    ]
    // linkInfoList: [
    //   { name: 'aaaaa', value: 'www.baidu.com' },
    //   { name: 'bbbbb', value: 'www.baidu.com' },
    //   { name: 'ccccccc', value: 'www.baidu.com' },
    //   { name: 'ddddd', value: 'www.baidu.com' },
    //   { name: 'eeeeee', value: 'www.baidu.com' }
    // ]
  }
}
export const dataConfig = {
  ...commonConfig(customConfig)
}
