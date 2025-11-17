/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 16:32:22
 */
import _ from 'lodash'
import getComponentConfig from '@/designModule/js/utils/getComponentConfig'
// 批量引入配置文件
import { setModules, dataModules } from '@/designModule/js/utils/configImport'
const typeList = [
  // 'texts',
  'textList',
  'textListNew',
  'abstractList',
  'imgTextList',
  'abstractImgTextList'
]
let listComponentsConfigList = []
listComponentsConfigList = typeList.map(type => {
  return getComponentConfig(type)
})
listComponentsConfigList = listComponentsConfigList.map(item => {
  return basicComponentsConfig(item)
})
// 生成基本配置
export function basicComponentsConfig(item) {
  return {
    ...item,
    option: _.cloneDeep(setModules[item.type]),
    ..._.cloneDeep(dataModules[item.type])
  }
}
export default listComponentsConfigList
