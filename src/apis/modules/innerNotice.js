const baseurl = '/oaportal/oaNotice'

export default {
  deleteCategoryInfo: baseurl + '/noticeCategory/batchDelete',
  getNoticeCategoryInfo: baseurl + '/noticeCategory/get/{id}',
  getNoticeCategoryList: baseurl + '/noticeCategory/pageQuery',
  getNoticeCategoryAllList: baseurl + '/noticeCategory/listQueryAvailable',
  // 保存分类
  saveNoticeCategoryInfo: baseurl + '/noticeCategory/saveOrUpdate',
  // 保存/修改 （不发布）
  saveOrUpdateNotice: baseurl + '/noticeInfo/saveOrUpdate',
  // 保存/修改 （不发布）
  submitNotice: baseurl + '/noticeInfo/saveOrUpdateAndPublish',
  // 管理端 分页查询
  getNoticeManageListInfo: baseurl + '/noticeInfo/pageQuery4manage',
  // 操作日志
  getOperateLogList: baseurl + '/noticeInfo/pageQueryOperateLog',
  // 删除通知
  deleteNoticeInfo: baseurl + '/noticeInfo/deleteById/{id}',
  // 批量删除
  deleteNoticeAllInfo: baseurl + '/noticeInfo/deleteBatch',
  // 置顶通知
  setTopNoticeInfo: baseurl + '/noticeInfo/setTop/{id}',
  // 公告主页
  noticeIndex: baseurl + '/noticeInfo/getNoticeHomePage',
  // 全部公告
  allNoticeList: baseurl + '/noticeInfo/pageQueryMyReceive',
  // 我的公告
  myNoticeList: baseurl + '/noticeInfo/pageQueryMySend',
  // 删除通知
  deleteNoticeList: baseurl + '/noticeInfo/deleteBatch',
  // 审批记录
  approveInfoList: baseurl + '/noticeApprovalLog/pageQuery',
  // 全部模块管理
  getNoticeTempAllList: baseurl + '/noticeTemplate/listQuery',
  // 模块管理
  getNoticeTempList: baseurl + '/noticeTemplate/pageQuery',
  // 保存
  saveNoticeTemp: baseurl + '/noticeTemplate/saveOrUpdate',
  // 查询详情
  getTempNoticeInfo: baseurl + '/noticeTemplate/getById/{id}',
  // 批量删除
  deleteTempNoticeTemp: baseurl + '/noticeTemplate/batchDelete',
  // 查询通知详情（接收人）
  getReceiveDetailForRead: baseurl + '/noticeInfo/getReceiverNoticeDetail/{noticeId}',
  // 查询通知详情（管理员）
  getReceiveDetail: baseurl + '/noticeInfo/getManagerNoticeDetail/{noticeId}',
  // 阅读记录
  getReadLog: baseurl + '/noticeInfo/pageQueryReadLog',
  // 审批
  noticeApprove: baseurl + '/noticeApprovalLog/doApproval',
  // 按id发布
  publishNotice: baseurl + '/noticeInfo/setPublish/{id}',
  offNotice: baseurl + '/noticeInfo/setOff/{id}',
  retrieveNotice: baseurl + '/noticeInfo/setWithdraw/{id}',
  // 模板查询
  templateQueryList: baseurl + '/noticeTemplate/listQuery',
  // 编辑详情
  getNoticeEditDetail: baseurl + '/noticeInfo/getNoticeDetail/{noticeId}',
  // 管理端日志（管理员）
  getManageOperateLogList: baseurl + '/noticeInfo/pageQueryOperateLog4Manager'
  // 列表分类
}
