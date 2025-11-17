/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-22 10:35:31
 */
const baseUrl = '/oaportal/oaEmail'

export default {
  //新建事项
  newItem: baseUrl + '/docexFile/save',
  //已办事项：提醒
  notice: baseUrl + '/docexFile/notice',
  //更新事项
  updateItem: baseUrl + '/docexFile/updateById',
  // 收藏事项一览
  favorItemOverview: baseUrl + '/docexFile/overview/favorItemOverview',
  // 待办事项一览
  todoItemOverview: baseUrl + '/docexFile/overview/todoItemOverview',
  // 经办事项一览
  handledItemOverview: baseUrl + '/docexFile/overview/handledItemOverview',
  // 发起事项一览
  startItemOverview: baseUrl + '/docexFile/overview/startItemOverview',
  // 回收箱事项一览
  recycleItemOverview: baseUrl + '/docexFile/overview/recycleItemOverview',
  //事项分类获取
  itemClassificationAll: baseUrl + '/docexLabel/pageQuery',
  //新增或修改分类
  saveOrUpdate: baseUrl + '/docexLabel/saveOrUpdate',
  //批量删除分类
  deleteLabelByIdList: baseUrl + '/docexLabel/deleteLabelByIdList',
  //获取我发起的分类
  pageStartFileWithLabel: baseUrl + '/docexLabel/pageStartFileWithLabel',
  //获取我经办的分类
  pageHandleFileWithLabel: baseUrl + '/docexLabel/pageHandleFileWithLabel',
  //分类中添加邮件
  appendMailsToLabel: baseUrl + '/docexLabel/appendMailsToLabel',
  //根据id列表批量删除分类明细
  deleteLabelRelationByIdList: baseUrl + '/docexLabel/deleteLabelRelationByIdList',
  //草稿箱
  //批量删除草稿事项
  draftRecycleUpdateBatch: baseUrl + '/docexDraft/draftRecycleUpdateBatch',
  //查询草稿总数
  getDraftCount: baseUrl + '/docexDraft/getDraftCount',
  //草稿分页列表
  draftPageQuery: baseUrl + '/docexDraft/pageQuery',
  //获取草稿数据
  getDraftById: baseUrl + '/docexDraft/getDraft/{id}',
  //修改事项
  updateDraftById: baseUrl + '/docexDraft/updateDraftById',
  //发起人附件列表
  getSenderFiles: baseUrl + '/docexFileAttach/getSenderFiles',
  //经办人附件列表
  getOpinionFiles: baseUrl + '/docexFileAttach/getOpinionFiles',
  //收藏
  //查询收藏-我的发起
  pageMyStartFavor: baseUrl + '/docexFileFavor/pageMyStartFavor',
  //查询收藏-我的经办
  pageMyAgentFavor: baseUrl + '/docexFileFavor/pageMyAgentFavor',
  //加入收藏
  addFavor: baseUrl + '/docexFileFavor/addFavor/{id}',
  //取消收藏
  cancelFavor: baseUrl + '/docexFileFavor/cancelFavor/{id}',
  //批量取消收藏
  batchCancelFavor: baseUrl + '/docexFileFavor/batchCancelFavor',
  //待办事项|| 已办事项我经办的
  detailPageQuery: baseUrl + '/docexFile/detailPageQuery',
  //分页:已办事项我发起的
  doneItemsPageQuery: baseUrl + '/docexFile/doneItemsPageQuery',
  //待办事项||我经办的
  getItemDetail: baseUrl + '/docexFile/getItemDetail',
  //详情:我发起的
  getItem: baseUrl + '/docexFile/getItem',
  //详情:取回
  retrieve: baseUrl + '/docexFile/retrieve',
  //详情:结束
  finishUpdateBatch: baseUrl + '/docexFile/finishUpdateBatch',
  //关注回复:我发起的
  doneConcern: baseUrl + '/docexFile/doneConcern',
  //关注回复:待办事项|我的经办
  todoConcern: baseUrl + '/docexFile/todoConcern',
  //取消关注:我发起的
  doneCancelConcern: baseUrl + '/docexFile/doneCancelConcern',
  //取消关注:待办事项|我的经办
  cancelDetailConcern: baseUrl + '/docexFile/cancelDetailConcern',
  //获取即发即显文件
  getImmediatelyDisplayFile: baseUrl + '/docexFileAttach/getImmediatelyDisplayFile',
  //下载附件记录
  downloadRecord: baseUrl + '/docexFileAttach/downloadRecord',
  //全文检索
  fullTextSearch: baseUrl + '/docexFile/fullTextSearch'
}
