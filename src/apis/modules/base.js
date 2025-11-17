/*
 * @Descripttion: 与基础平台相关接口
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-10 09:36:46
 */
const BASE_URL = process.env.VUE_APP_BASE_API
const gateway = '/gateway/user'
const MANAGE_URL = '/oaportal/oaManage'
export default {
  // 登录
  login: BASE_URL + '/user/login',
  // 退出登录
  logout: BASE_URL + '/user/logout',
  // 更具ticket获取token 基础平台用户服务
  activeBase: '/oaportal/oaCommon/wechatUser/activeBase/{code}',
  // 免登录接口
  securityLogin: '/gateway/api/online/thirdToken',
  // 菜单按钮查询
  menuByUser: BASE_URL + '/user/mepermison/queryByUser',
  // 管理员组织
  getListBySysCodeExt: gateway + '/mainUserOrg/getListBySysCodeExt',
  // 新菜单按钮查询
  newMenuByUser: BASE_URL + '/user/mepermison/queryMenu',
  // 切换业务实体
  changeBusiness: BASE_URL + '/user/online/switchBusiness',
  // 组织查询基础接口
  organizationPageList: BASE_URL + '/user/org/getorgList',
  // 用户列表查询
  userList: BASE_URL + '/user/user/list',
  // 查询单条用户信息
  nameList: gateway + '/comprehensive/userOrgByUserId',
  // 用户职位查询
  userPosition: BASE_URL + '/user/userposition/list',
  // 用户职位查询
  ctrlBusin: BASE_URL + '/user/ctrlBusin/orgList',
  // 修改redis上的数据权限
  dataAllRule: BASE_URL + '/user/dataAllRule/ruleList',
  getUserByOrg: BASE_URL + '/user/user/orgposUserlist',
  getUserByOrg2: BASE_URL + '/user/user/orgUserList',
  getPositionList: BASE_URL + '/user/position/list',
  getOrgTean: BASE_URL + '/user/org/tean',
  // 修改密码
  updatePassword: BASE_URL + '/user/user/updatePassword',
  updatePasswordNew: BASE_URL + '/api/user/updatePassword',
  // 获取 用户对应的业务组织
  userOrgan: BASE_URL + '/user/permison/userOrgan',
  // 获取全量应用
  getAllSys: BASE_URL + '/user/systemname/list',
  // 系统管理员查询
  getSysManager: BASE_URL + '/user/mainUserOrg/getListBySysCode',
  getSysManagerFormNetForm: BASE_URL + '/user/mainUserOrg/getListBySysCodeExt',
  //个人资料管理
  //根据用户ID查询用户资料
  getUserInformById: MANAGE_URL + '/userProfile/get/{id}',
  //根据用户ID查询用户资料
  saveOrUpdateUserId: MANAGE_URL + '/userProfile/saveOrUpdate',
  // 根据用户名称查询
  getUserByName: gateway + '/user/miniUserList',
  // 新版查询org接口
  getNewOrganUserList: gateway + '/user/getUserByOrgList',
  // 新版查询org接口
  getNewOrganList: gateway + '/org/organList',
  // 获取系统id
  getSystemId: gateway + '/sysAesKeyInfo/pageQuery',
  // 获取系统密匙
  getAllSysAesKeyInfo: gateway + '/sysAesKeyInfo/getOneById/{id}',
  // 获取移动端菜单
  getMobileMenuList: gateway + '/gateway/user/mepermison/menuButtonTree'
}
