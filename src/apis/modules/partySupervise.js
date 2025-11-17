const BASE_URL = '/oaportal/oaSupervise'
export default {
  // 详情
  getOneById: BASE_URL + '/djAssessmentGrade/getOneByAssessmentId/{id}',
  // 保存
  save: BASE_URL + '/djAssessmentGrade/save',
  // 项目维护--分页列表
  pageQuery: BASE_URL + '/djAssessmentProgram/pageQuery',
  // 项目维护--详情
  getItemById: BASE_URL + '/djAssessmentProgram/getOneById/{id}',
  // 项目维护--保存
  saveItem: BASE_URL + '/djAssessmentProgram/save',
  // 项目维护--更新
  updateById: BASE_URL + '/djAssessmentProgram/updateById',
  // 项目维护--批量删除
  delFlagBatch: BASE_URL + '/djAssessmentProgram/delFlagBatch',
  // 项目维护--下发
  dispatch: BASE_URL + '/djAssessmentProgram/issue',
  // 保存单位设置
  saveUnitSet: BASE_URL + '/djAssessmentOrg/save',
  // 考评表维护--考评项目列表
  getListByAssessmentId: BASE_URL + '/djAssessmentIndicators/getAssessmentProgramList/{assessmentId}',
  // 考核项目维护--考评单位列表
  getListById: BASE_URL + '/djAssessmentOrg/getByAssessmentId/{id}',
  // 考评表维护--考评表详情
  getIndicatorDetails: BASE_URL + '/djAssessmentIndicators/list',

  // 分页列表
  queryYearList: BASE_URL + '/supervisionInventory/pageQuery',
  // 新增年度清单
  addYear: BASE_URL + '/supervisionInventory/save',
  // 编辑年度清单
  updateYear: BASE_URL + '/supervisionInventory/updateById',
  // 查看年度清单详情
  getYearById: BASE_URL + '/supervisionInventory/getOneById/{id}',
  // 导出年度清单
  exportYear: BASE_URL + '/supervisionInventory/exportInventory',
  // 督办清单维护（创建人视角）
  selectItems: BASE_URL + '/supervisionItem/selectItems',
  // 督办清单查看（已下发状态,填报人视角）
  selectInventoryList: BASE_URL + '/supervisionItem/selectInventoryList',

  // 新增事项
  addItems: BASE_URL + '/supervisionItem/save',
  // 编辑事项
  updateItems: BASE_URL + '/supervisionItem/updateById',
  // 事项详情 专用于编辑界面
  getItemsById: BASE_URL + '/supervisionItem/getOneById/{id}',
  // 删除事项
  deleteItems: BASE_URL + '/supervisionItem/delFlagById/{id}',
  // 待办的详情接口
  getApprovalInfoById: BASE_URL + '/supervisionItem/getApprovalInfoById/{id}',
  // 督办事项进度维护
  getMaintainInfoById: BASE_URL + '/supervisionItem/getMaintainInfoById/{id}',
  // 督办事项查看
  getInfoById: BASE_URL + '/supervisionItem/getInfoById/{id}',
  // 确定责任人
  determinePerson: BASE_URL + '/supervisionItem/determineResponsiblePerson',
  // 提交进度情况
  submit: BASE_URL + '/supervisionItem/submitProgress/{id}',
  // 结项
  finish: BASE_URL + '/supervisionItemEndProject/save',
  // 审批
  approve: BASE_URL + '/supervisionItemApproval/save',
  // 重点关注
  Focus: BASE_URL + '/supervisionItemAttention/save',
  // 事项下发
  Issue: BASE_URL + '/supervisionItem/dispatchItems/{id}',

  // 新增事项进度
  addProgresssNode: BASE_URL + '/supervisionItemNodeProgress/save',
  // 编辑事项进度
  updateProgresssNode: BASE_URL + '/supervisionItemNodeProgress/updateById',
  // 查看事项进度
  getProgresssNode: BASE_URL + '/supervisionItemNodeProgress/getOneById/{id}',
  // 删除事项进度
  deleteProgresssNode: BASE_URL + '/supervisionItemNodeProgress/delFlagBatch',

  // 批示列表
  queryInstructions: BASE_URL + '/supervisionItemComment/pageQuery',
  // 保存
  saveInstructions: BASE_URL + '/supervisionItemComment/save',
  // 删除
  delInstructions: BASE_URL + '/supervisionItemComment/delFlagBatch',
  // 详情
  getInstructionById: BASE_URL + '/supervisionItemComment/updateReadStatus/{id}',

  // 图表数据
  getOrgStatisticList: BASE_URL + '/supervisionItem/getOrgStatisticList',
  // 首页列表
  getInventoryStatistic: BASE_URL + '/supervisionItem/getInventoryStatistic',
  // 督查督办
  delInventoryFlagById: BASE_URL + '/supervisionInventory/delFlagById/{id}'
}
