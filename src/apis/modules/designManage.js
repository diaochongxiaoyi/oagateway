const baseUrl = '/oaportal/jxccportal'
const gatewayUrl = '/gateway/user'
export default {
  // 根据用户名获取系统信息
  getSystemByUserName: gatewayUrl + '/systemname/getSystemByUserName',
  queryUserAllMenu: gatewayUrl + '/mepermison/queryUserAllMenu',
  // 新建页面
  addNetDesign: baseUrl + '/portalPage/save',
  // 获取列表
  getList: baseUrl + '/portalPage',
  // 获取设计页面布局
  getDesignLayout: baseUrl + '/portalPage/getOneByCode/{code}',
  // 获取设计页面布局
  getDesignLayoutId: baseUrl + '/portalPage/getOneById/{id}',
  // 保存页面
  saveDesignInfo: baseUrl + '/portalPage/design',
  // 批量删除
  deleteNetDesign: baseUrl + '/portalPage/delFlagBatch',
  // 启用
  enablePortalPage: baseUrl + '/portalPage/enable/{id}',
  // 禁用
  disablePortalPage: baseUrl + '/portalPage/disable/{id}',
  // 编辑信息
  editSettingPortal: baseUrl + '/portalPage/updateById',
  // 设置主门户
  setMainPortal: baseUrl + '/portalPage/setMain/{id}',
  // 取消主门户
  cancelMainPortal: baseUrl + '/portalPage/cancelMain/{id}',
  // 导出
  exportPortalItem: baseUrl + '/portalPage/export/{id}',
  // 版本记录
  getHistoryRecord: baseUrl + '/portalPage/historyRecord',
  // 操作记录
  getOperateRecord: baseUrl + '/portalPage/operateRecord',
  // 获取导航组件列表
  getComponentsList: baseUrl + '/portalNavBar/templateRecord',
  // 展示门户列表
  getEnableNetDesignList: baseUrl + '/portalPage/templateRecord',
  // 获取所有组件列表
  getAllComponentsList: baseUrl + '/portalPortlet/templateRecord',
  // 编辑接口
  editDesignInfo: baseUrl + '/portalPage/updateById',
  // 还原
  designRestore: baseUrl + '/portalPage/restore/{id}',
  // 排序
  changeSortInfo: baseUrl + '/portalPage/sort',
  // 个人门户获取
  getSelfDesignInfo: baseUrl + '/portalPage/self',
  // 个人门户设置
  setSelfDesignInfo: baseUrl + '/portalPage/selfDesign',
  // 定时
  clock: baseUrl + '/portalPage/time'
}
