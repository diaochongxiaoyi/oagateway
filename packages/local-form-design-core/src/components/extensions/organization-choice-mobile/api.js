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
  organizationRootByOrgType: BASE_URL + '/org/getOrganListMulOrgan'
}

export function organizationRootByOrgType(params) {
  return trRequestCacheGet(apis.organizationRootByOrgType, params)
}

export function organizationPageList(params) {
  return trRequestCacheGet(apis.organizationPageList, params)
}
