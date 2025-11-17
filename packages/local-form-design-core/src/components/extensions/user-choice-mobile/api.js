/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-10 19:34:06
 */
import { trRequestCacheGet } from '@jxcc/tr-plugin-request'
const BASE_URL = '/gateway/user'

const apis = {
  // 组织查询基础接口
  organizationPageList: BASE_URL + '/org/getorgList',
  // 根据组织类型查询组织树根节点,
  organizationRootByOrgType: BASE_URL + '/org/getOrganListMulOrgan',
  // 根据组织获取用户列表
  getUserByOrg: BASE_URL + '/user/orgposUserlist',
  // 用户列表 用于回显
  userList: BASE_URL + '/user/list'
}

export function organizationRootByOrgType(params) {
  return trRequestCacheGet(apis.organizationRootByOrgType, params)
}

export function organizationPageList(params) {
  return trRequestCacheGet(apis.organizationPageList, params)
}

export function getUserByOrg(params) {
  return trRequestCacheGet(apis.getUserByOrg, params)
}

export function userList(params) {
  return trRequestCacheGet(apis.userList, params)
}
