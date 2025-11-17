/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-07-24 14:43:44
 */
const BASE_URL = '/oaportal/oaManage'
export default {
  // 汇报模板分页
  pageQueryMyManageTemplate: BASE_URL + '/reportTemplateInfo/pageQueryMyManageTemplate',
  // 根据模板id删除
  deleteByTemplate: BASE_URL + '/reportTemplateInfo/deleteById/{id}',
  // 停用模板
  disableTemplate: BASE_URL + '/reportTemplateInfo/disableTemplate/{id}',
  // 启用模板
  enableTemplate: BASE_URL + '/reportTemplateInfo/enableTemplate/{id}',
  // 根据模板ID查询记录
  getByTemplate: BASE_URL + '/reportTemplateInfo/getById/{id}',
  // 根据ID查询填报记录
  getOneById: BASE_URL + '/reportRecord/getOneById/{id}',
  //新增-修改模板
  saveOrUpdateTemplate: BASE_URL + '/reportTemplateInfo/saveOrUpdateTemplate',
  //新增-修改模板并发布
  saveOrUpdateTemplateAndPublish: BASE_URL + '/reportTemplateInfo/saveOrUpdateTemplateAndPublish',
  //列表查询我要填写的模板
  listMyFillTemplate: BASE_URL + '/reportTemplateInfo/listMyFillTemplate',
  //列表查询模板可填报周期
  listCanFillCycle: BASE_URL + '/reportRecord/listCanFillCycle/{templateId}',
  //保存-修改填报记录
  saveOrUpdate: BASE_URL + '/reportRecord/saveOrUpdate',
  //保存-修改填报记录并提交
  saveOrUpdateAndSubmit: BASE_URL + '/reportRecord/saveOrUpdateAndSubmit',
  //列表查询我填写的模板
  listMyFilledTemplate: BASE_URL + '/reportTemplateInfo/listMyFilledTemplate',
  //列表查询我收到的模板
  listMyReceiveTemplate: BASE_URL + '/reportTemplateInfo/listMyReceiveTemplate',
  //分页查询我填写的汇报记录
  pageMyFillReportRecord: BASE_URL + '/reportRecord/pageMyFillReportRecord',
  //分页查询我收到的汇报记录
  pageMyReceiveReportRecord: BASE_URL + '/reportRecord/pageMyReceiveReportRecord',
  //分页查询统计信息
  pageQueryStatistic: BASE_URL + '/reportStatistic/pageQueryStatistic',
  //新增填报提醒
  addRemind: BASE_URL + '/reportTemplateInfo/addRemind',
  //查询上次填写记录
  getLastFillRecord: BASE_URL + '/reportRecord/getLastFillRecord',
  //列表查询未提交填报记录
  listNoFillRecord: BASE_URL + '/reportRecord/listNoFillRecord',
  pageNoFillRecord: BASE_URL + '/reportRecord/pageNoFillRecord',
  //保存补填配置
  fillSave: BASE_URL + '/reportAdditionFill/save',
  //保存补填配置
  deleteById: BASE_URL + '/reportRecord/deleteById/{id}',
  //退回
  backReportRecord: BASE_URL + '/reportRecord/backReportRecord',
  //填报记录转发
  transferReportRecord: BASE_URL + '/reportRecord/transferReportRecord',
  //批量附件下载-我接收的
  batchDownloadFileOfMyReceive: BASE_URL + '/reportRecord/batchDownloadFileOfMyReceive',
  //批量导出我填写的填报记录
  exportMyFillReportRecord: BASE_URL + '/reportRecord/exportMyFillReportRecord',
  //批量导出我接收的填报记录
  exportMyReceiveReportRecord: BASE_URL + '/reportRecord/exportMyReceiveReportRecord',
  // 列表查询汇报记录日志
  listRecordOperateLog: BASE_URL + '/reportRecordOperateLog/listRecordOperateLog/{id}'
}
