/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 16:32:22
 */
import { dataConfig, settingConfig } from '../PlotRender/settingConfig'
import { mapData } from '@/designModule/BasicComponents/Map/settingConfig'
import _ from 'lodash'
import sortList from './plotListSort'
import { commonGet, commonPost } from '@/utils/common-request'
import { transType } from '@/utils/transType'
// 遍历 当前文件夹下的所有文件，找到中文.js文件，然后导出
const files = require.context('./', true, /[\u4e00-\u9fa5]+.js$/)
const plotList = getPlotList(files)
const customPlots = getCustomPlots()
// 获取plot配置
function getPlotList(files) {
  const configMapList = {}
  files.keys().forEach(key => {
    // ./折线图/基础折线图.js
    // 取到 "基础折线图"
    const configName = key.split('/')[2].replace('.js', '')
    configMapList[configName] = files(key).default
  })
  const plotList = []
  for (const configMapKey in configMapList) {
    const index = sortList.findIndex(item => item === configMapKey)
    const config = configMapList[configMapKey]

    plotList[index] = {
      category: configMapKey,
      name: config.name,
      title: config.title,
      version: config.version,
      icon: null,
      img: require(`@/designModule/G2Plots/images/componentLogo/${config.title}.png`),
      className: 'com.gccloud.dashboard.core.module.chart.components.CustomComponentChart',
      w: 8,
      h: 20,
      x: 0,
      y: 0,
      type: 'customComponent',
      chartType: config.chartType,
      option: {
        ...config.option,
        ..._.cloneDeep(settingConfig)
      },
      setting: config.setting, // 右侧面板自定义配置
      dataHandler: config.dataHandler, // 数据自定义处理js脚本
      optionHandler: config.optionHandler, // 配置自定义处理js脚本
      ..._.cloneDeep(dataConfig)
    }
  }
  return plotList
}
export function getCustomPlots() {
  const customList = window.DS_CONFIG?.customPlots || []

  const list = []
  customList.forEach(config => {
    list.push({
      category: config.category,
      name: config.name,
      title: config.title,
      icon: null,
      img: config.img,
      w: 12,
      h: 10,
      x: 0,
      y: 0,
      type: 'customComponent',
      chartType: config.chartType,
      option: {
        ...config.option,
        ..._.cloneDeep(settingConfig)
      },
      setting: config.setting, // 右侧面板自定义配置
      dataHandler: config.dataHandler, // 数据自定义处理js脚本
      optionHandler: config.optionHandler, // 配置自定义处理js脚本
      ..._.cloneDeep(dataConfig)
    })
  })
  return list
}

const plots = [...plotList, ...customPlots, mapData]
export default plots

export async function getChartBasicConfigList(param) {
  const typeList = []
  const params = {
    pageSize: 100,
    pageNum: 1,
    organizationId: param.organizationId,
    parentType: param.typeList
  }
  await commonGet('designManage', 'getAllComponentsList', params).then(res => {
    if (res.code === 200) {
      console.log('getAllComponentsList', res)
      const _data = res.result?.rows || []
      if (_data) {
        const plotsList = {}
        const _plots = [...plotList, ...customPlots, mapData]
        _plots.forEach(item => {
          plotsList[item.name] = item
        })
        _data.forEach(item => {
          let obj = { ...plotsList[transType(item.type)] }
          if (item.config) {
            obj = { ...obj, ...JSON.parse(item.config) }
          }
          obj.name = item.name
          obj.componentId = item.id
          obj.componentCode = item.code
          obj.logoUrl = item.logoUrl
          typeList.push(obj)
        })
        plots.map(item => {
          typeList.unshift(item)
        })
      }
    }
  })
  return Promise.resolve(typeList)
}
