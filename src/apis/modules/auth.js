/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-04-02 15:56:46
 */
const BASE_URL = '/gateway/user'
const BASE_URL2 = '/oaportal'
export default {
  // 用户列表查询
  resetPassword: BASE_URL + '/user/password',
  // 用户列表查询
  getUserList: BASE_URL + '/user/userList',
  // 用户查询所属角色列表
  getUserRole: BASE_URL + '/permison/userrole',
  // 管理员组织查询
  orgList: BASE_URL + '/mainUserOrg/orgList',
  // 组织查询,标记是否有下级组织
  getOrgListLeaf: BASE_URL + '/mainUserOrg/getOrgListLeaf',
  // 管理员分页列表
  pageQuery: BASE_URL + '/mainUserOrg/pageQuery',
  // 管理员保存
  saveOrg: BASE_URL + '/mainUserOrg/save',
  // 管理员编辑
  updateOrg: BASE_URL + '/mainUserOrg/updateById',
  // 管理员删除
  deletOrg: BASE_URL + '/mainUserOrg/{id}',
  // 获取sysid
  getSysId: BASE_URL + '/systemname/sysByEncipher',
  // 查询组织树
  roleOrgList: BASE_URL + '/mainUserOrg/orgList',
  roleOrgListLeaf: BASE_URL + '/mainUserOrg/getOrgListLeaf',
  // 用户列表-分页查询
  userPage: BASE_URL + '/comprehensive/userPage',
  // 查询用户信息详情
  userOrgByUserId: BASE_URL + '/comprehensive/userOrgByUserId',
  // 查询角色列表
  list: BASE_URL + '/role/list',
  // 查询用户已授权的角色列表
  userrole: BASE_URL + '/permison/userrole',
  // 查询用户已授权的角色列表不包含自身创建的角色
  userrole2: BASE_URL + '/user/getUserRole',
  // 保存赋权角色
  saveUserRole: BASE_URL + '/comprehensive/saveUserRole',
  // 按组织id（可多个）查询组织下的用户信息
  orgposUserlist: BASE_URL + '/user/orgposUserlist',
  // 按组织id（可多个）查询组织信息
  getorgList: BASE_URL + '/org/getorgList',
  // getOrgListLeaf: BASE_URL + '/org/getOrgListLeaf',
  // 查询菜单树
  getSystemNextMenu: BASE_URL + '/mepermison/getSystemNextMenu',
  // 查询菜单列表
  mepermisonlist: BASE_URL + '/mepermison/list',
  // 查询角色详情
  rolemeper: BASE_URL + '/mepermison/rolemeper',
  // 查询角色organid
  getList: BASE_URL + '/mepermison/getList',
  // 保存新角色
  saveRoleMenu: BASE_URL + '/comprehensive/saveRoleMenu',
  // 编辑角色
  updateRoleMenu: BASE_URL + '/comprehensive/updateRoleMenu',
  // 删除角色
  deleteRoleMenu: BASE_URL + '/comprehensive/deleteRoleMenu',
  // 查询角色已选用户
  roleUser: BASE_URL + '/user/roleUser',
  // 保存角色新授予用户
  saveRoleToUser: BASE_URL + '/comprehensive/saveRoleToUser',
  // 职位级别分页列表
  rankPageQuery: BASE_URL + '/rankConfig/pageQuery',
  // 查询职级列表
  rankList: BASE_URL + '/rankConfig/list',
  // 用户绑定职级
  updateUserRank: BASE_URL + '/comprehensive/updateUserRank',
  // 职位级别删除
  rankDelete: BASE_URL + '/rankConfig/delete/{id}',
  // 职位级别新增
  rankSave: BASE_URL + '/rankConfig/save',
  // 职位级别分页修改
  rankUpdateById: BASE_URL + '/rankConfig/updateById',
  // 职位级别详情
  rankQueryById: BASE_URL + '/rankConfig/{id}',
  // 根据用户id查询用户选人范围组织
  getUserChooserRangeOrgan: BASE_URL2 + '/oaCommon/userChooserRange/getUserChooserRangeOrgan/{userId}',
  // 保存用户选人范围组织
  saveUserChooserRangeOrgan: BASE_URL2 + '/oaCommon/userChooserRange/saveUserChooserRangeOrgan',
  //分页查询授权记录
  pageUserChooserRangeOrganLog: BASE_URL2 + '/oaCommon/userChooserRange/pageUserChooserRangeOrganLog',
  //校验选人范围
  checkUserChooserRange: BASE_URL2 + '/oaCommon/userChooserRange/checkUserChooserRange',
  // 权限管理分级
  roleOriginList: BASE_URL + '/mainUserOrg/getListBySysCodeExt'
}
