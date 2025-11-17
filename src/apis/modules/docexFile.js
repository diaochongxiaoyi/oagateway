/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-04-02 10:02:37
 */
const baseUrl = '/oaportal/oaEmail'

export default {
  //分页:待办事项|| 已办事项我经办的
  detailPageQuery: baseUrl + '/docexFile/detailPageQuery',
  //加签
  addition: baseUrl + '/docexFile/addition',
  //分页查询邮件收件人
  getUsersById: baseUrl + '/docexFile/getUsersById',
  //取消关注:待办事项|我的经办
  cancelDetailConcern: baseUrl + '/docexFile/cancelDetailConcern',
  //批量删除:我经办的
  detailRecycleUpdateBatch: baseUrl + '/docexFile/detailRecycleUpdateBatch',
  //取消关注:我发起的
  doneCancelConcern: baseUrl + '/docexFile/doneCancelConcern',
  //取消关注:我发起的
  doneItemsPageQuery: baseUrl + '/docexFile/doneItemsPageQuery',
  //取消关注:我发起的
  adminPageQuery: baseUrl + '/docexFile/adminPageQuery',
  //关注回复:我发起的
  doneConcern: baseUrl + '/docexFile/doneConcern',
  //结束
  finishUpdateBatch: baseUrl + '/docexFile/finishUpdateBatch',
  //详情:我发起的
  getItem: baseUrl + '/docexFile/getItem',
  //详情:待办事项||我经办的
  getItemDetail: baseUrl + '/docexFile/getItemDetail',
  //详情:是否阅读人员分页:0-未读,1-已读
  getUsersByRead: baseUrl + '/docexFile/getUsersByRead',
  //批量删除:我发起的
  recycleUpdateBatch: baseUrl + '/docexFile/recycleUpdateBatch',
  //取回
  retrieve: baseUrl + '/docexFile/retrieve',
  //新建事项
  save: baseUrl + '/docexFile/save',
  //关注回复:待办事项|我的经办
  todoConcern: baseUrl + '/docexFile/todoConcern',
  //批量完成
  todoItemsFinish: baseUrl + '/docexFile/todoItemsFinish',
  //批量删除:我发起的
  updateById: baseUrl + '/docexFile/updateById',
  //阅读-未读变已读
  updateReadState: baseUrl + '/docexFile/updateReadState',
  // //管理端事项管理
  myTodoUnread: baseUrl + '/docexFile/myTodoUnread',
  // //管理端删除
  adminDelete: baseUrl + '/docexFile/adminDelete',
  // 操作日志
  pageQuery: baseUrl + '/docexFileAdminOperateLog/pageQuery',
  //事项管理阅读接口
  updateDocexFileReadState: baseUrl + '/docexFile/updateDocexFileReadState'
}
