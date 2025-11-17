/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-22 10:35:31
 */
const baseUrl = '/oaportal/oaManage'

export default {
  //新建事项
  selfPageQuery: baseUrl + '/scheduleInfo/selfPageQuery',
  //查询事项分页列表
  pageQuery: baseUrl + '/scheduleInfo/pageQuery',
  //删除事项
  delFlagById: baseUrl + '/scheduleInfo/delFlagById/{id}',
  //查询事项详情
  getOneById: baseUrl + '/scheduleInfo/getOneById/{id}',
  //保存事项
  leaderSave: baseUrl + '/scheduleInfo/leaderSave',
  //保存事项
  save: baseUrl + '/scheduleInfo/save',
  //更新事项
  updateItem: baseUrl + '/scheduleInfo/updateById',
  getOneByIdItem: baseUrl + '/scheduleItem/getOneById/{id}',
  //删除领导角色
  delFlagByIdRole: baseUrl + '/scheduleLeader/delFlagById/{id}',
  //查询领导角色详情
  getOneByIdRole: baseUrl + '/scheduleLeader/getOneById/{id}',
  //查询领导角色分页列表
  pageQueryRole: baseUrl + '/scheduleLeader/pageQuery',
  //保存领导角色
  saveRole: baseUrl + '/scheduleLeader/save',
  //更新领导角色
  updateRole: baseUrl + '/scheduleLeader/updateById',
  //查询自己的领导角色列表
  selfLeaderList: baseUrl + '/scheduleLeader/selfLeaderList'
}
