/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-05-18 20:33:45
 */
const getters = {
  // 流程节点信息
  processInfo: state => state.user.processInfo,
  // 流程归档事件回调
  showArchiveEvent: state => state.user.showArchiveEvent,
  dictCode: state => state.user.dictCode,
  // 文件预览url
  fileUrl: state => state.user.fileUrl,
  // 是否打开预览你
  showFilePreview: state => state.user.showFilePreview,
  // 工作流是否打开
  workflowEnable: state => state.user.workflowEnable,
  // 是否加载menu
  loadMenus: state => state.user.loadMenus,
  // 登录用户信息
  sysuser: state => state.user.sysuser,
  // 用户id
  userId: state => state.user.sysuser?.id,
  // 用户name
  userName: state => state.user.sysuser?.name,
  // 菜单是否收起
  showAside: state => state.user.showAside,
  // 按钮权限集合
  permissionButton: state => state.permission.permissionButton,
  // 菜单权限集合
  permissionRoute: state => state.permission.permissionRoute,
  // tabs标签页
  editableTabs: state => state.tabs.editableTabs,
  // keep-live 列表是否刷新
  refresh: state => state.user.refresh,
  // 当前业务实体id
  currentBussOrganId: state => state.user.buss_organ_id,
  // 系统id
  systemId: state => state.user.systemId,
  // 部门id
  deptId: state => state.user.deptId,
  // 是否展示管理后台按钮
  showBackgroundBtn: state => state.permission.showBackgroundBtn
  // // 登录用户公司id
  // // userCompanyId: state => state.user.sysuser?.allDeptId[0]?.orgParentIds.split('_')[2],
  // // 登录用户公司name
  // // userCompanyName: state => state.user.sysuser?.allDeptId[0]?.orgParentNames.split('_')[2],
  // // 登录用户部门id
  // userDeptId: state => state.user.sysuser?.deptId
  // // 登录用户部门name
  // // userDeptName: state => state.user.sysuser?.allDeptId[0]?.organName
}
export default getters
