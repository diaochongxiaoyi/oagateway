// 组件配置转化
import _ from 'lodash'
import { setModules, dataModules } from '@/designModule/js/utils/configImport'
import { stringToFunction } from '../utils/evalFunctions'
import plotList from '@/designModule/G2Plots/plotList'
import { commonGet } from '@/utils/common-request'
export default {
  // 初始化页面数据
  async initLayout({ commit, dispatch }, param) {
    // 直接使用async函数返回Promise，无需手动创建Promise
    const _apis = param.id ? 'getDesignLayoutId' : 'getDesignLayout'
    const data = await commonGet('designManage', _apis, param)
    const pageInfo = handleResData(data.result)

    // 同步获取系统信息（等待完成后再继续）
    const systemInfo = await commonGet('designManage', 'getSystemByUserName', {})
    console.log('systemInfo', systemInfo)
    const navConfig = data.result?.pageConfig?.navConfig ?? {}
    localStorage.setItem('navConfig', navConfig.config)
    console.log(JSON.parse(navConfig.config))
    console.log('setNavConfig')

    // 改变页面数据
    console.log('pageInfo2', pageInfo)
    commit('changePageInfo', pageInfo)
    commit('changeZIndex', pageInfo.chartList)

    commit('saveTimeLine', '初始化')
    return true // 相当于原resolve(true)
  }
}

// 处理后端返回的数据
export function handleResData(data) {
  let pageInfo = {}
  if (!data.chartList) {
    data.chartList = []
  }
  if (data.pageConfig) {
    if (data.pageConfig.layoutType && data.pageConfig.layoutIndex) {
      pageInfo = data
    } else {
      pageInfo = data
      pageInfo.pageConfig.layoutType = '0'
      pageInfo.pageConfig.layoutIndex = -1
    }
  } else {
    pageInfo = {
      ...data,
      pageConfig: {
        w: 1920,
        h: 1080,
        bgColor: '#F5F7FA', // 背景色
        bg: '', // 背景图
        customTheme: 'light',
        opacity: 100,
        layoutType: '0',
        layoutIndex: -1,
        navConfig: {
          id: null,
          config: null,
          code: null
        }
      }
    }
  }
  pageInfo.pageConfig.refreshConfig = _.cloneDeep(pageInfo.pageConfig.refreshConfig) || []
  let originalConfig = {}
  pageInfo.chartList.forEach((chart, index, arr) => {
    if (!['customComponent', 'remoteComponent'].includes(chart.type)) {
      originalConfig = { option: { ...setModules[chart.type] }, ...dataModules[chart.type] }
      // 如果没有版本号，或者版本号修改了则需要进行旧数据兼容
      if (!chart.version || chart.version !== originalConfig.version) {
        chart = compatibility(chart, originalConfig)
      } else if (!chart.option) {
        chart.option = _.cloneDeep(setModules[chart.type])
      }
      if (!chart.commonConfigVersion || chart.commonConfigVersion !== originalConfig.commonConfigVersion) {
        arr[index] = { ...originalConfig, ...chart }
      }
    } else {
      originalConfig = plotList?.find(plot => plot.name === chart.name)
      if (chart.option) {
        chart.option = stringToFunction(chart.option)
      }
      // 如果是自定义组件，且没配数据集，就给前端的模拟数据
      if (!chart?.dataSource?.businessKey) {
        chart.option.data = plotList?.find(plot => plot.name === chart.name)?.option?.data
      }
      // 如果没有版本号，或者版本号修改了则需要进行旧数据兼容
      if (!chart.version || (originalConfig && chart.version !== originalConfig?.version)) {
        chart = compatibility(chart, originalConfig)
      }
      if (!chart.commonConfigVersion || chart.commonConfigVersion !== originalConfig.commonConfigVersion) {
        arr[index] = { ...originalConfig, ...chart }
      }
    }
    chart.key = chart.code
    chart.i = chart.code
  })
  console.log('pageInfo1', pageInfo.chartList)
  // pageInfo.chartList = _.cloneDeep(pageInfo.chartList)
  // 存储修改后的配置
  localStorage.setItem('pageInfo', JSON.stringify(pageInfo))
  return pageInfo
}
// 组件属性兼容
function compatibility(config, originalConfig) {
  const newConfig = config
  newConfig.version = originalConfig.version
  newConfig.dataSource = objCompare(newConfig.dataSource, originalConfig.dataSource)
  newConfig.customize = objCompare(newConfig.customize, originalConfig.customize)
  newConfig.option = { ...objCompare(newConfig.option, originalConfig.option), displayOption: originalConfig.option.displayOption }
  newConfig.setting = arrCompare(newConfig.setting, originalConfig.setting)
  return newConfig
}
// 对象比较
function objCompare(obj1, obj2) {
  const keys1 = obj1 ? Object.keys(obj1) : []
  const keys2 = obj2 ? Object.keys(obj2) : []
  // 交集
  const intersection =
    keys1?.filter(function (v) {
      return keys2.indexOf(v) > -1
    }) || []
  // 差集
  const differenceSet =
    keys2?.filter(function (v) {
      return keys1.indexOf(v) === -1
    }) || []
  const obj = {}
  for (const item of intersection) {
    obj[item] = obj1[item]
  }
  for (const item of differenceSet) {
    obj[item] = obj2[item]
  }
  return obj
}
// 数组比较
function arrCompare(list1, list2) {
  const fieldList = list1?.map(item => item.field) || []
  const list =
    list2?.map(item => {
      let value = null
      // 如果存在交集
      if (fieldList.includes(item.field)) {
        // 保留旧数据的value
        // console.log(list1.filter(j => j.field === item.field))
        value = list1.filter(j => {
          return j.field === item.field
        })[0].value
      } else {
        // 不存在交集，直接覆盖
        value = item.value
      }
      return {
        ...item,
        value
      }
    }) || []
  return list
}
