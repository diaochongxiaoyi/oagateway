/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-27 15:40:28
 */
const baseUrl = '/oaportal/oaKnowledge'
export default {
  // 标签树
  labelTreeList: baseUrl + '/knowledge/label/treeList',
  // 管理树
  adminTreeList: baseUrl + '/knowledge/catalogy/adminTreeList',
  //标签根据ID查询记录
  labelGetOneById: baseUrl + '/knowledge/label/getOneById/{id}',
  //表单提交
  laeblSave: baseUrl + '/knowledge/label/save',
  //表单删除
  laeblDelete: baseUrl + '/knowledge/label/delFlagById/{id}',
  //表单编辑
  laeblUpdateById: baseUrl + '/knowledge/label/updateById',
  //表单排序
  laeblSort: baseUrl + '/knowledge/label/sort',

  //知识浏览记录
  newReadPageQuery: baseUrl + '/knowledgeRead/pageQuery',
  //展示端目录树
  catalogyTree: baseUrl + '/knowledge/catalogy/treeList',
  //目录根据ID查询记录
  catalogyGetOneById: baseUrl + '/knowledge/catalogy/getOneById/{id}',
  //目录新增
  catalogySave: baseUrl + '/knowledge/catalogy/save',
  //目录编辑
  catalogyUpdateById: baseUrl + '/knowledge/catalogy/updateById',
  //目录删除校验
  catalogyCheckDelById: baseUrl + '/knowledge/catalogy/checkDelById/{id}',
  //目录删除
  catalogyDelFlagById: baseUrl + '/knowledge/catalogy/delFlagById/{id}',
  //知识转移
  transfer: baseUrl + '/knowledge/transfer',
  //目录转移
  catalogyTransfer: baseUrl + '/knowledge/catalogy/transfer',
  //我的知识
  selfPageQuery: baseUrl + '/knowledge/selfPageQuery',
  //取回
  retrieve: baseUrl + '/knowledge/retrieve/{id}',
  //下架
  offById: baseUrl + '/knowledge/offById/{id}',
  //批量下架
  offBatch: baseUrl + '/knowledge/offBatch',
  //删除
  delFlagById: baseUrl + '/knowledge/delFlagById/{id}',
  //批量删除
  delFlagBatch: baseUrl + '/knowledge/delFlagBatch',
  //知识收藏
  favor: baseUrl + '/knowledge/favor',
  //取消知识收藏
  cancelFavor: baseUrl + '/knowledge/cancelFavor',
  //目录收藏
  catalogyFavor: baseUrl + '/knowledge/catalogy/favor',
  //取消目录收藏
  cancelCatalogyFavor: baseUrl + '/knowledge/catalogy/cancelFavor',
  //收藏列表（关注的目录）
  favorCatalogyList: baseUrl + '/knowledge/catalogy/favorList',
  //知识列表分页
  knowledgeList: baseUrl + '/knowledge/pageQuery',

  //借阅
  borrow: baseUrl + '/knowledge/borrow',
  //我的借阅
  selfBorrowPageQuery: baseUrl + '/knowledge/selfBorrowPageQuery',
  //历史记录列表
  historyPageQuery: baseUrl + '/knowledge/historyPageQuery',
  //我的收藏
  selfFavorPageQuery: baseUrl + '/knowledge/selfFavorPageQuery',
  //修改
  updateById: baseUrl + '/knowledge/updateById',
  //分享
  share: baseUrl + '/knowledge/share',
  //分享给我
  shareSelfPageQuery: baseUrl + '/knowledge/shareSelfPageQuery',
  //保存
  save: baseUrl + '/knowledge/save',
  //发布
  publish: baseUrl + '/knowledge/publish',
  //获取知识详情
  knowledgeGetOneById: baseUrl + '/knowledge/getOneById/{id}',
  //浏览（增加阅读记录）
  read: baseUrl + '/knowledge/read/{id}',

  //记录
  //获取知识浏览记录(阅读记录)
  readPageQuery: baseUrl + '/knowledgeRead/pageQuery',
  //知识下载记录
  attachDownloadPageQuery: baseUrl + '/knowledge/attachDownloadPageQuery',
  //获取知识审批记录旧版管理端不用
  approvePageQuery: baseUrl + '/knowledgeApprove/pageQuery',
  //获取知识审批记录新版get方法
  approveHistoryPageQuery: baseUrl + '/knowledge/approvePageQuery',
  //获取知识借阅记录
  borrowPageQuery: baseUrl + '/knowledgeBorrow/pageQuery',
  //最近浏览列表
  selfReadPageQuery: baseUrl + '/knowledge/selfReadPageQuery',
  //最近发布列表
  newPageQuery: baseUrl + '/knowledge/newPageQuery',
  //下载记录添加
  attachDownload: baseUrl + '/knowledge/attachDownload/{id}',

  //审批
  knowledgeAppGetOneById: baseUrl + '/knowledgeApprove/getOneById/{id}',
  knowledgeAppIdList: baseUrl + '/knowledgeApprove/audit',
  //审批分页

  knowledgeAdminPageQuery: baseUrl + '/knowledge/adminPageQuery',
  //全文检索
  fullTextSearch: baseUrl + '/knowledge/fullTextSearch'
}
