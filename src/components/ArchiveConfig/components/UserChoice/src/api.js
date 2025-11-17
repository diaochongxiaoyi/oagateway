/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-08-21 10:34:42
 */
const baseUrl = '/gateway/user'
import { trRequestGet, trRequestCacheGet } from '@jxcc/tr-plugin-request'

const apis = {
  // 基础平台的字典查询
  getDict: baseUrl + '/commonDictData/pageQuery',
  //查询系统已分配组织类型
  systemOrgType: baseUrl + '/systemname/getSystemOrganType',
  userListSort: baseUrl + '/user/getListSort'
}

export default apis

/**
 *  根据用户id查询用户信息
 * /user/getListSort?ids=4,5,3,6,1,8,19,11&organType=administrative_organ
 * @param {*} ids
 * @param {*} organType 不传没有组织和职位信息
 * @returns
 */
export const userListSort = (ids, organType) => {
  return trRequestGet(apis.userListSort, { ids, organType })
}
