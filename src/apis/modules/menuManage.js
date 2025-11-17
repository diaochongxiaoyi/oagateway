/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-03-05 10:05:28
 */
const baseUrl = '/oaportal/jxccportal'
export default {
  // 所有菜单
  allMenu: baseUrl + '/portalMenu/allMenu',
  adminMenu: baseUrl + '/portalMenu/adminMenu',
  //批量删除
  delFlagBatch: baseUrl + '/portalMenu/delFlagBatch',
  //删除
  delFlagById: baseUrl + '/portalMenu/delFlagById/{id}',
  //内部应用
  getApplys: baseUrl + '/portalMenu/getApplys',
  //根据ID查询记录
  getOneById: baseUrl + '/portalMenu/getOneById/{id}',
  //门户
  portalPages: baseUrl + '/portalMenu/portalPages',
  portalPagesNew: baseUrl + '/portalMenu/portalPagesNew',
  //新建
  save: baseUrl + '/portalMenu/save',
  //修改
  updateById: baseUrl + '/portalMenu/updateById',
  //还原
  restore: baseUrl + '/portalNavBar/restore/{id}',
  //启用enable、禁用disable
  updateStatus: baseUrl + '/portalMenu/updateStatus',
  //分页列表
  pageQuery: baseUrl + '/portalNavMenu/pageQuery',
  //操作记录
  openLog: baseUrl + '/portalMenuOperateRecord/pageQuery'
}
