const baseUrl = '/oaportal/oaEmail'

export default {
  //批量删除模板Delete
  batchDelete: baseUrl + '/docexTemplate/batchDelete',
  // 根据ID查询详情
  getById: baseUrl + '/docexTemplate/getById{id}',
  //  查询我的默认模板
  getDefaultTemplate: baseUrl + '/docexTemplate/getDefaultTemplate',
  // 列表查询我的邮件模板
  listQuery: baseUrl + '/docexTemplate/listQuery',
  // 分页查询我的邮件模板
  pageQuery: baseUrl + '/docexTemplate/pageQuery',
  // 保存-修改邮件模板
  saveOrUpdate: baseUrl + '/docexTemplate/saveOrUpdate'
}
