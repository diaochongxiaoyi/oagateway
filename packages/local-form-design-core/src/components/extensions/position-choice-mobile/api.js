/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-10 10:30:50
 */
import { trRequestCacheGet } from '@jxcc/tr-plugin-request'
const BASE_URL = '/gateway/user'

const apis = {
  // 组织查询基础接口
  organizationPageList: BASE_URL + '/org/getorgList',
  // 根据组织类型查询组织树根节点,
  organizationRootByOrgType: BASE_URL + '/org/getOrganListMulOrgan',
  // 职位列表查询 分页
  positionList: BASE_URL + '/position/list',
  // 根据职位id集合查询职位信息  用于数据回显
  positionListByIds: BASE_URL + '/position/listByIds'
}

export function organizationRootByOrgType(params) {
  return trRequestCacheGet(apis.organizationRootByOrgType, params)
}

export function organizationPageList(params) {
  return trRequestCacheGet(apis.organizationPageList, params)
}

export function positionListByIds(params) {
  return trRequestCacheGet(apis.positionListByIds, params)
}

export function positionList(params) {
  return trRequestCacheGet(apis.positionList, params)
}
