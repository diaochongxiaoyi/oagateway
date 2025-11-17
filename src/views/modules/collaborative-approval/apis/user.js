import { trRequestGet } from '@jxcc/tr-plugin-request'

const USER_GATE = '/gateway/user'
const userApis = {
  // 根据职位id集合查询
  positionListSort: USER_GATE + '/position/getListSort',
  // 用户列表查询
  userList: USER_GATE + '/list',
  // 获取管理员 ?sysCode=oaGateway
  getMainUserList: '/gateway/user/mainUserOrg/getListBySysCode',

  // 根据用户id集合查询用户集合
  userListSort: USER_GATE + '/user/getListSort',

  // 组织id集合转换为组织名称集合 /org/getListSort?ids=1,-1,5,4
  orgListSort: USER_GATE + '/org/getListSort'
}

export default userApis

/**
 * 根据职位id集合查询
 * @param {Object} params - 查询参数，可能包含职位id集合
 * @returns {Promise} 返回职位列表查询结果的Promise
 */
export const getPositionListSort = params => {
  return trRequestGet(userApis.positionListSort, params)
}

/**
 * 用户列表查询
 * @param {Object} params - 查询参数，可能包含筛选条件、分页信息等
 * @returns {Promise} 返回用户列表查询结果的Promise
 */
export const getUserList = params => {
  return trRequestGet(userApis.userList, params)
}

/**
 * 获取管理元
 * @param {String|Number} - 查询参数；sysCode
 * @returns {Promise} - 返回对应系统的管理员列表查询结果的Promise
 */
export const getMainUserList = sysCode => {
  return trRequestGet(userApis.getMainUserList, { sysCode })
}

// ids=4,5,3,6,1,8,19,11&organType=administrative_organ
/**
 *  根据用户id查询用户信息
 * /user/getListSort?ids=4,5,3,6,1,8,19,11&organType=administrative_organ
 * @param {*} ids
 * @param {*} organType 不传没有组织和职位信息
 * @returns
 */
export const userListSort = (ids, organType = 'administrative_organ') => {
  return trRequestGet(userApis.userListSort, { ids, organType })
}

/**
 *  根据职位id集合查询职位集合
 * /position/getListSort?ids=14523,14395,14521,14522
 * @param {*} ids
 * @returns
 */
export const positionListSort = ids => {
  return trRequestGet(userApis.positionListSort, { ids })
}

/**
 * 组织id集合转换为组织名称集合 /org/getListSort?ids=1,-1,5,4
 * @param {*} ids
 * @returns
 */
export const getOrgListSort = ids => {
  return trRequestGet(userApis.orgListSort, { ids })
}
