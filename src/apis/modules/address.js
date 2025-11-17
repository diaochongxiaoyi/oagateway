/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-05-28 14:56:52
 */
const BASE_URL = '/gateway/user'
const MANAGE_URL = '/oaportal/oaManage'
export default {
  // 行政组织查询1
  getOrgList: BASE_URL + '/org/getorgList',
  // 根据用户ID列表查询用户资料
  listByUserIds: MANAGE_URL + '/userProfile/listByUserIds',

  // 行政组织查询2
  systemList: BASE_URL + '/systemname/systemList',
  // 根据用户ID列表查询用户资料
  // listByUserIds: MANAGE_URL + '/userProfile/listByUserIds',
  // 查询用户列表
  getUserInfoForData: BASE_URL + '/comprehensive/userList',
  // 查询分组1
  queryGroup: MANAGE_URL + '/addressBookUserGroup/listMyGroup',
  // 查询分组明细1
  queryGroupDetail: MANAGE_URL + '/addressBookUserGroup/listGroupUserIds/{groupId}',
  // 查询分组明细带用户信息1
  queryGroupUserDetail: MANAGE_URL + '/addressBookUserGroup/getGroup/{id}',
  // 查询组织分页1
  queryGroupByPage: MANAGE_URL + '/addressBookUserGroup/pageQuery',
  // 保存-修改分组1
  addGroup: MANAGE_URL + '/addressBookUserGroup/saveOrUpdate',
  // 删除分组1
  deleteGroup: MANAGE_URL + '/addressBookUserGroup/batchDeleteGroup',
  // 分组中删除用户1
  deleteUser: MANAGE_URL + '/addressBookUserGroup/deleteFromUserGroup',
  // 全量设置分组下用户
  setGroupUser: MANAGE_URL + '/addressBookUserGroup/appendUserToGroup'
}
