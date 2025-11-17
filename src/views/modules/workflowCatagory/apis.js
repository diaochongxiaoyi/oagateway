/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-04-24 11:47:19
 */
import { trRequestGet, trRequestPost, trRequestCacheGet } from '@jxcc/tr-plugin-request'
import { getDictServiceCode } from './context'
const BASE_URL = '/gateway/user'
const apis = {
  // 字典类型 集合查询
  dictTypeList: BASE_URL + '/dictType/list',
  // 字典类型 保存
  dictTypeSave: BASE_URL + '/dictType/save',
  // 字典类型 修改
  dictTypeUpdateById: BASE_URL + '/dictType/updateById',
  // 字典类型 删除
  dictTypeDelFlagById: BASE_URL + '/dictType/delFlagById/{id}',
  // 字典数据分页列表
  dictDataPageQuery: BASE_URL + '/dictData/pageQuery',
  // 字典数据集合查询
  dictDataList: BASE_URL + '/dictData/list',
  // 字典数据 根据ID查询记录
  dictDataGetOneById: BASE_URL + '/dictData/getOneById/{id}',
  // 字典数据 删除
  dictDataDelFlagById: BASE_URL + '/dictData/delFlagById/{id}',
  // 字典数据 保存
  dictDataSave: BASE_URL + '/dictData/save',
  // 字典数据 修改
  dictDataUpdateById: BASE_URL + '/dictData/updateById',

  // 查询用户拥有的系统
  systemnameSystemList: BASE_URL + '/systemname/systemList'
}

// 兼容字典组件 挂在在不用的服务
const compatDictApiUrl = url => {
  const serviceCode = getDictServiceCode()
  if (serviceCode) {
    return url.replace('user', serviceCode)
  } else {
    return url
  }
}

// 字典类型 集合查询
export const dictTypeList = params => {
  return trRequestGet(compatDictApiUrl(apis.dictTypeList), params)
}

// 字典类型 保存
export const dictTypeSave = data => {
  return trRequestPost(compatDictApiUrl(apis.dictTypeSave), data)
}

// 字典类型 修改
export const dictTypeUpdateById = data => {
  return trRequestPost(compatDictApiUrl(apis.dictTypeUpdateById), data)
}

// 字典类型 删除
export const dictTypeDelFlagById = data => {
  return trRequestPost(compatDictApiUrl(apis.dictTypeDelFlagById), data)
}

// 字典数据分页列表
export const dictDataPageQuery = params => {
  return trRequestGet(compatDictApiUrl(apis.dictDataPageQuery), params)
}

// 字典数据 保存
export const dictDataSave = data => {
  return trRequestPost(compatDictApiUrl(apis.dictDataSave), data)
}

// 字典数据 修改
export const dictDataUpdateById = data => {
  return trRequestPost(compatDictApiUrl(apis.dictDataUpdateById), data)
}

// 字典数据 删除
export const dictDataDelFlagById = data => {
  return trRequestPost(compatDictApiUrl(apis.dictDataDelFlagById), data)
}

// 字典数据集合查询
export const dictDataList = params => {
  return trRequestCacheGet(compatDictApiUrl(apis.dictDataList), params)
}

/**
 * 根据系统code查询系统
 * 系统code不传默认查询自己拥有的
 * 除了admin以外，其他用户不允许查base admin和systemadmin查询所有系统
 * /systemname/systemList?sysCode=partyConstructionSystem
 * @param {*} params
 */
export const systemnameSystemList = (params, cache = false) => {
  return trRequestGet(apis.systemnameSystemList, params, { cache })
}
