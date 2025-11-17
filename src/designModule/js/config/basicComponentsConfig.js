/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 16:32:22
 */
import listComponents from '@/designModule/js/config/listComponentsConfig'
import linkComponents from '@/designModule/js/config/linkComponentsConfig'
import carouselComponents from '@/designModule/js/config/carouselComponentsConfig'
import _ from 'lodash'
import getComponentConfig from '@/designModule/js/utils/getComponentConfig'
// 批量引入配置文件
import { setModules, dataModules } from '@/designModule/js/utils/configImport'
import { commonGet, commonPost } from '@/utils/common-request'
import { transType } from '@/utils/transType.js'
import { cloneDeep } from 'lodash'

const typeList = [
  'baseWorkMessage',
  'baseCalendar',
  'basePrice',
  'baseRate',
  'baseSearch',
  'baseWeather',
  'baseStockChart',
  'bigNumber',
  'baseJournal',
  // 'multipleNumberChart',
  'picture',
  // 'timeCountDown',
  'currentTime',
  // 'digitalFlop',
  // 'tables',
  // 'dashboardScrollRanking',
  'video',
  'baseBottom'
]
let basicConfigList = []
basicConfigList = typeList.map(type => {
  return getComponentConfig(type)
})
basicConfigList = basicConfigList.map(item => {
  return basicComponentsConfig(item)
})

// 生成基本配置
export function basicComponentsConfig(item) {
  return {
    option: _.cloneDeep(setModules[item.type]),
    ..._.cloneDeep(dataModules[item.type]),
    ...item
  }
}
export default basicConfigList
function getFirstType(type) {
  switch (type) {
    case 'LBZJ':
      return listComponents
    case 'LUZJ':
      return carouselComponents
    case 'KJFS':
      return linkComponents
  }
}
export async function getUtilBasicConfigList(param) {
  const typeList = []
  let basicConfigList = []
  const params = {
    pageSize: 100,
    pageNum: 1,
    organizationId: param.organizationId,
    parentType: param.typeList
  }
  await commonGet('designManage', 'getAllComponentsList', params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  }).then(res => {
    if (res.code === 200) {
      const _data = res.result?.rows || []
      if (_data) {
        _data.forEach(item => {
          const obj = {}
          obj.componentId = item.id
          obj.componentCode = item.code
          obj.name = item.name
          obj.type = transType(item.type)
          obj.logoUrl = item.logoUrl
          if (item.config) {
            obj.dataSource = JSON.parse(item.config)?.dataSource
            obj.customize = JSON.parse(item.config)?.customize
            if (JSON.parse(item.config)?.titleConfig) {
              obj.titleConfig = JSON.parse(item.config)?.titleConfig
            }
            if (JSON.parse(item.config)?.styleConfig) {
              obj.styleConfig = JSON.parse(item.config)?.styleConfig
            }
            // 赋值options
            if (JSON.parse(item.config)?.option) {
              obj.option = JSON.parse(item.config)?.option
            }

            if (JSON.parse(item.config)?.type === 'iframeChart') {
              obj.url = JSON.parse(item.config)?.url
            }
          }
          typeList.push(obj)
        })
        basicConfigList = typeList.map(item => {
          return { ...getComponentConfig(item.type), ...item }
        })

        basicConfigList = basicConfigList.map(item => {
          return basicComponentsConfig(item)
        })
        const componentsFilter = getFirstType(param.typeList)
        componentsFilter.map(item => {
          basicConfigList.unshift(item)
        })
        console.log('basicConfigList', basicConfigList)
      }
    }
  })
  return Promise.resolve(basicConfigList)
}
