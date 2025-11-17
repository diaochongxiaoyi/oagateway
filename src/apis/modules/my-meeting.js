/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-21 14:29:40
 */
const baseUrl = '/oaportal/oaMeeting'

export default {
  // 分页列表-我发起的
  selfPageQuery: baseUrl + '/meeting/selfPageQuery',
  // 分页列表-我发起的
  selfMeetingPageQuery: baseUrl + '/meeting/selfMeetingPageQuery',
  // 分页列表-我参加的
  selfAttendPageQuery: baseUrl + '/meeting/selfAttendPageQuery',
  // 保存
  save: baseUrl + '/meeting/save',
  // 根据ID查询记录
  getOneById: baseUrl + '/meeting/getOneById/{id}',
  // 删除
  delFlagById: baseUrl + '/meeting/delFlagById/{id}',
  // 批量删除
  delFlagBatch: baseUrl + '/meeting/delFlagBatch',
  // 取消
  cancel: baseUrl + '/meeting/cancel/{id}',
  // 提交
  submit: baseUrl + '/meeting/submit',
  // 调整
  adminSubmit: baseUrl + '/meeting/adminSubmit',
  // 修改
  updateById: baseUrl + '/meeting/updateById',
  //会议室管理
  // 所有列表
  all: baseUrl + '/meetingRoom/getList',
  // 所有列表
  getByAdminList: baseUrl + '/meetingRoom/getByAdminList',
  // 保存
  saveMR: baseUrl + '/meetingRoom/save',
  // 禁用
  disable: baseUrl + '/meetingRoom/disable/{id}',
  // 启用x
  enable: baseUrl + '/meetingRoom/enable/{id}',
  // 根据ID查询记录
  getOneByIdMR: baseUrl + '/meetingRoom/getOneById/{id}',
  // 删除
  delFlagByIdMR: baseUrl + '/meetingRoom/delFlagById/{id}',
  // 批量删除
  delFlagBatchMR: baseUrl + '/meetingRoom/delFlagBatch',
  // 详情
  info: baseUrl + '/meetingRoom/info/{id}',
  // 分页列表
  pageQueryMR: baseUrl + '/meetingRoom/pageQuery',
  // 修改
  updateByIdMR: baseUrl + '/meetingRoom/updateById',
  // 预约分页列表
  reservePageQuery: baseUrl + '/meetingRoom/reservePageQuery',
  // 预约分页列表
  adminReservePageQuery: baseUrl + '/meetingRoom/adminReservePageQuery',
  // 预约分页列表
  reserveNewPageQuery: baseUrl + '/meetingRoom/reserveNewPageQuery',
  // 导出
  reserveNewPageExport: baseUrl + '/meetingRoom/reserveNewPageExport',
  // 导出
  adminReserveNewPageExport: baseUrl + '/meetingRoom/adminReserveNewPageExport',
  // 预约分页列表
  adminReserveNewPageQuery: baseUrl + '/meetingRoom/adminReserveNewPageQuery',
  // 校验删除
  checkDelById: baseUrl + '/meetingRoom/checkDelById/{id}',
  //会议纪要
  // 保存
  saveMS: baseUrl + '/meetingSummary/save',
  // 分页列表-我发起的
  selfPageQueryMS: baseUrl + '/meetingSummary/selfPageQuery',
  // 分页列表-我参加的
  selfReceivePageQuery: baseUrl + '/meetingSummary/selfReceivePageQuery',
  // 根据ID查询记录
  getOneByIdMS: baseUrl + '/meetingSummary/getOneById/{id}',
  // 删除
  delFlagByIdMS: baseUrl + '/meetingSummary/delFlagById/{id}',
  // 批量删除
  delFlagBatchMS: baseUrl + '/meetingSummary/delFlagBatch',
  // 分页列表
  pageQueryMS: baseUrl + '/meetingSummary/pageQuery',
  // 修改
  updateByIdMS: baseUrl + '/meetingSummary/updateById',
  // 提交
  submitMS: baseUrl + '/meetingSummary/submit',
  //会议审批记录
  // 审核
  audit: baseUrl + '/meetingApprove/audit',
  // 根据ID查询记录
  getOneByIdAP: baseUrl + '/meetingApprove/getOneById/{id}',
  // 分页列表
  pageQueryAP: baseUrl + '/meetingApprove/pageQuery',
  // 分页列表-审批列表
  selfApprovePageQuery: baseUrl + '/meetingApprove/selfApprovePageQuery',
  //会议纪要审批
  // 审核
  auditMSA: baseUrl + '/meetingSummaryApprove/audit',
  // 分页列表-我发起的
  pageQueryMSA: baseUrl + '/meetingSummaryApprove/pageQuery',
  // 保存
  saveMSA: baseUrl + '/meetingSummaryApprove/save',
  // 根据ID查询记录
  getOneByIdMSA: baseUrl + '/meetingSummaryApprove/getOneById/{id}',
  // 删除
  delFlagByIdMSA: baseUrl + '/meetingSummaryApprove/delFlagById/{id}',
  // 批量删除
  delFlagBatchMSA: baseUrl + '/meetingSummaryApprove/delFlagBatch',
  // 分页列表-审批列表
  selfApprovePageQueryMSA: baseUrl + '/meetingSummaryApprove/selfApprovePageQuery',
  // 修改
  updateByIdMSA: baseUrl + '/meetingSummaryApprove/updateById',
  //会议室占用
  // 保存
  saveMRO: baseUrl + '/meetingRoomOccupy/save',
  // 根据ID查询记录
  getOneByIdMRO: baseUrl + '/meetingRoomOccupy/getOneById/{id}',
  // 删除
  delFlagByIdMRO: baseUrl + '/meetingRoomOccupy/delFlagById/{id}',
  // 批量删除
  delFlagBatchMRO: baseUrl + '/meetingRoomOccupy/delFlagBatch',
  // 分页列表
  pageQueryMRO: baseUrl + '/meetingRoomOccupy/pageQuery',
  // 修改
  updateByIdMRO: baseUrl + '/meetingRoomOccupy/updateById',
  //会见用户信息
  getHjUserInfo: baseUrl + '/meeting/getHjUserInfo',

  //列表-我的会议(门户组件)
  getUserInfozj: baseUrl + '/meeting/selfAttendList'
}
