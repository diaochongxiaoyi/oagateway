/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-08-22 14:04:33
 */
import { trRequestGet, trRequestPost, trRequestPut, trRequestCacheGet } from '@jxcc/tr-plugin-request'
const baseUrl = '/oaportal/oaCommon'
const apis = {
  // ======接口注册======
  // 接口注册 列表 GET
  apiList: baseUrl + '/api/pageQuery',
  // 接口注册 新增 POST
  apiSave: baseUrl + '/api/save',
  // 接口注册 修改 POST
  apiUpdate: baseUrl + '/api/updateById',
  // 接口注册 详情 GET
  apiDetail: baseUrl + '/api/{id}',
  // 接口注册 删除 POST
  apiDel: baseUrl + '/api/delete/{id}',
  // 接口注册 根据ID查询记录
  apiGetOneById: baseUrl + '/api/getOneById/{id}',

  // ======用户注册======
  // 用户注册 创建密钥 POST
  userCreateSecret: baseUrl + '/user/create/secret',
  // 用户删除 POST
  userDel: baseUrl + '/user/delete/{id}',
  // 用户列表 GET
  userList: baseUrl + '/user/pageQuery',
  // 用户保存 POST
  userSave: baseUrl + '/user/save',
  // 用户修改 POST
  userUpdate: baseUrl + '/user/updateById',
  // 用户详情 GET
  userDetail: baseUrl + '/user/{id}',

  /****** 日志查询 ******/
  // 日志列表
  logList: baseUrl + '/esLog/pageQuery',
  // 解析执行接口
  analysisExecute: baseUrl + '/internal/parseExecute'
}

export const userList = params => {
  return trRequestGet(apis.userList, params)
}
export const logList = params => {
  return trRequestGet(apis.logList, params)
}

export const apiList = params => {
  return trRequestGet(apis.apiList, params)
}
export const apiDel = id => {
  return trRequestPost(apis.apiDel, { id })
}

export const apiDetail = params => {
  return trRequestGet(apis.apiDetail, params)
}

export const apiSave = data => {
  return trRequestPost(apis.apiSave, data)
}

export const apiUpdate = data => {
  return trRequestPost(apis.apiUpdate, data)
}

export const apiGetOneById = params => {
  return trRequestGet(apis.apiGetOneById, params)
}

export const analysisExecute = data => {
  return trRequestPost(apis.analysisExecute, data)
}

const userApis = {
  // 查询用户拥有的系统
  systemnameSystemList: '/gateway/user/systemname/systemList',
  //根据类型获取字典列表
  dictDataList: '/gateway/user/dictData/list',
  // 查询系统已分配的业务实体 不分页  /api/busiorg/listName?sysid=14
  systemOrgListAll: '/gateway/user/busiorg/listName'
}

/**
 * 根据系统code查询系统
 * 系统code不传默认查询自己拥有的
 * 除了admin以外，其他用户不允许查base admin和systemadmin查询所有系统
 * /systemname/systemList?sysCode=partyConstructionSystem
 * @param {*} params
 */
export const systemnameSystemList = (params = {}, cache = false) => {
  return trRequestGet(userApis.systemnameSystemList, params, { cache })
}

// 字典数据集合查询
export const dictDataList = params => {
  return trRequestCacheGet(userApis.dictDataList, params)
}

/**
 * 查询系统已分配的业务实体 不分页  /api/busiorg/listName?sysid=14
 * @param {*} params
 * @returns
 */
export const systemOrgListAll = (params, cache = false) => {
  return trRequestGet(userApis.systemOrgListAll, params, { cache })
}
