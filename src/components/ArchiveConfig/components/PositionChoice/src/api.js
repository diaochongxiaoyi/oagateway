// 工作流人员选择器相关接口
const BASE_URL = '/gateway/user'
export default {
  // 根据id获取职位
  getUserGroupList: BASE_URL + '/position/listByIds',
  // 角色列表查询
  roleList: BASE_URL + '/role/list',
  // 用户组列表查询
  userGroupList: BASE_URL + '/usergroup/list',
  // 职位列表查询 分页
  positionList: BASE_URL + '/position/list',
  // 根据职位id集合查询职位信息
  positionListByIds: BASE_URL + '/position/listByIds',
  // 组织查询基础接口
  organizationPageList: BASE_URL + '/org/getorgList',
  //根据组织类型查询组织树根节点,
  organizationRootByOrgType: BASE_URL + '/org/getOrganListMulOrgan',
  //查询系统已分配组织类型
  systemOrgType: BASE_URL + '/systemname/getSystemOrganType'
}
