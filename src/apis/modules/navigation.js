/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-13 09:38:41
 */
const baseUrl = '/oaportal/jxccportal'

export default {
  // 设计
  design: baseUrl + '/portalNavBar/design',
  save: baseUrl + '/portalNavBar/save',
  list: baseUrl + '/portalNavBar',
  getInfoById: baseUrl + '/portalNavBar/getOneById',
  delById: baseUrl + '/portalNavBar/delFlagBatch',
  updateById: baseUrl + '/portalNavBar/updateById',
  getVersionList: baseUrl + '/portalNavBar/historyRecord',
  // 还原
  restore: baseUrl + '/portalNavBar/restore/{id}',
  // 操作记录
  operLog: baseUrl + '/portalNavBar/operateRecord',
  // 启用
  enable: baseUrl + '/portalNavBar/enable/{id}',
  // 禁用
  disable: baseUrl + '/portalNavBar/disable/{id}',
  // 可选择门户
  selectablePortal: baseUrl + '/portalPage/showRecord',
  // 引用记录
  quoteRecord: baseUrl + '/portalNavBar/quoteRecord',
  //获取全部菜单
  allMenu: baseUrl + '/portalMenu/allMenu',
  //保存设计
  saveNav: baseUrl + '/portalNavBar/design',
  //获取导航使用菜单
  navDrapList: baseUrl + '/portalNavBar/navDrapList',
  // 根据code获取导航信息
  getNavInfoForCode: baseUrl + '/portalNavBar/getOneByCode'
}
