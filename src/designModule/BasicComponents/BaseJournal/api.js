/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-25 19:32:33
 */
const baseUrl = '/oaportal/jxccportal'
export default {
  //第一次保存
  save: baseUrl + '/portalPortletJournal/save',
  //删除
  delFlagById: baseUrl + '/portalPortletJournalItem/delFlagById/{id}',
  //根据ID查询记录
  getOneById: baseUrl + '/portalPortletJournalItem/getOneById/{id}',
  //分页列表
  pageQuery: baseUrl + '/portalPortletJournalItem/pageQuery',
  //第二次及以后的保存
  SecSave: baseUrl + '/portalPortletJournalItem/save',
  //排序
  sort: baseUrl + '/portalPortletJournalItem/sort',
  //修改
  updateById: baseUrl + '/portalPortletJournalItem/updateById'
}
