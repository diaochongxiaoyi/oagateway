/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-11-07 16:22:57
 */
import { trRequestGet, trRequestPost, trRequestCacheGet } from '@jxcc/tr-plugin-request'
const BASR_URL = '/oaportal'
const apis = {
  // 字典类型 集合查询
  dictTypeList: BASR_URL + '/oaCommon/dictType/list',
  // 字典类型 保存
  dictTypeSave: BASR_URL + '/oaCommon/dictType/save',
  // 字典类型 修改
  dictTypeUpdateById: BASR_URL + '/oaCommon/dictType/updateById',
  // 字典类型 删除
  dictTypeDelFlagById: BASR_URL + '/oaCommon/dictType/delFlagById/{id}',
  // 字典数据分页列表
  dictDataPageQuery: BASR_URL + '/oaCommon/dictData/pageQuery',
  // 字典数据集合查询
  dictDataList: BASR_URL + '/oaCommon/commonDictData/getTreeByType',
  // 字典数据 根据ID查询记录
  dictDataGetOneById: BASR_URL + '/oaCommon/dictData/getOneById/{id}',
  // 字典数据 删除
  dictDataDelFlagById: BASR_URL + '/oaCommon/dictData/delFlagById/{id}',
  // 字典数据 保存
  dictDataSave: BASR_URL + '/oaCommon/dictData/save',
  // 字典数据 修改
  dictDataUpdateById: BASR_URL + '/oaCommon/dictData/updateById'
}
// 字典类型 集合查询
export const dictTypeList = params => {
  return trRequestGet(apis.dictTypeList, params)
}
// 字典类型 保存
export const dictTypeSave = data => {
  return trRequestPost(apis.dictTypeSave, data)
}
// 字典类型 修改
export const dictTypeUpdateById = data => {
  return trRequestPost(apis.dictTypeUpdateById, data)
}
// 字典类型 删除
export const dictTypeDelFlagById = data => {
  return trRequestPost(apis.dictTypeDelFlagById, data)
}
// 字典数据分页列表
export const dictDataPageQuery = params => {
  return trRequestGet(apis.dictDataPageQuery, params)
}
// 字典数据 保存
export const dictDataSave = data => {
  return trRequestPost(apis.dictDataSave, data)
}
// 字典数据 修改
export const dictDataUpdateById = data => {
  return trRequestPost(apis.dictDataUpdateById, data)
}
// 字典数据 删除
export const dictDataDelFlagById = data => {
  return trRequestPost(apis.dictDataDelFlagById, data)
}
// 字典数据集合查询
export const dictDataList = params => {
  return trRequestCacheGet(apis.dictDataList, params)
}
