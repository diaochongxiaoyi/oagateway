const baseUrl = '/oaportal/oaInspect'

export default {
  // 联系人
  pageQuery: baseUrl + '/inspectContactPerson/pageQuery',
  saveData: baseUrl + '/inspectContactPerson/save',
  deleteContactPerson: baseUrl + '/inspectContactPerson/delFlagById/{id}',

  //督办事项类型列表
  saveItemType: baseUrl + '/inspectListType/save',
  getItemTypeList: baseUrl + '/inspectListType/pageQuery',
  itemTypeEnable: baseUrl + '/inspectListType/enable/{id}',
  itemTypeDisable: baseUrl + '/inspectListType/disable/{id}',
  deleteItemTypeById: baseUrl + '/inspectListType/delFlagById/{id}',

  //督办清单列表
  getInspectList: baseUrl + '/inspectList/pageQuery',
  saveInspectList: baseUrl + '/inspectList/save',
  getInspectTypeList: baseUrl + '/inspectListType/list',
  getInspectListNotice: baseUrl + '/inspectListNotice/pageQuery',
  saveInspectListNotice: baseUrl + '/inspectListNotice/save',
  deleteInspectListNotice: baseUrl + '/inspectListNotice/delFlagById/{id}',
  getInspectTypeItem: baseUrl + '/inspectList/getOneById/{id}',
  getInspectListCategoryTreeList: baseUrl + '/inspectListCategory/treeList',
  saveInspectListCategory: baseUrl + '/inspectListCategory/save',
  saveChildInspectListCategory: baseUrl + '/inspectListCategory/addChild',
  updateInspectListCategory: baseUrl + '/inspectListCategory/updateById',
  deleteInspectListCategory: baseUrl + '/inspectListCategory/delFlagById/{id}',
  enableInspectListCategory: baseUrl + '/inspectListCategory/enable/{id}',
  disableInspectListCategory: baseUrl + '/inspectListCategory/disable/{id}',
  saveInspectItem: baseUrl + '/inspectItem/save',
  selectInspectListCategory: baseUrl + '/inspectListCategory/list',
  executeInspectList: baseUrl + '/inspectList/execute/{id}',
  submitInspectList: baseUrl + '/inspectList/submit',
  splitInspectList: baseUrl + '/inspectList/split',
  deleteInspectList: baseUrl + '/inspectList/delFlagById/{id}',
  onKeyDownload: baseUrl + '/inspectListNoticeAttach/getOneByListId/{inspectListId}',
  exportInspectListId: baseUrl + '/inspectItem/export',

  // 督办事项列表
  getItemTypeListOwnerList: baseUrl + '/inspectListType/ownerList',
  getInspectItemList: baseUrl + '/inspectItem/pageQuery',
  getInspectItemOwnerList: baseUrl + '/inspectItem/ownerPageQuery',
  getInspectItemForId: baseUrl + '/inspectItem/getOneById/{id}',
  submitInspectItemTask: baseUrl + '/inspectItemTask/submit',
  reportInspectItemTask: baseUrl + '/inspectItemTask/report',
  submitInspectFillTimeTask: baseUrl + '/inspectItem/fillTime/submit',
  reportInspectFillTimeTask: baseUrl + '/inspectItem/fillTime/report',
  getFeedbackTimeLine: baseUrl + '/inspectItemFeedback/pageQuery',
  saveInspectItemFeedback: baseUrl + '/inspectItemFeedback/save',
  updateInspectItemFeedback: baseUrl + '/inspectItemFeedback/updateById',
  feedbackInspectItemFeedback: baseUrl + '/inspectItemFeedback/feedback',
  submitInspectItemFeedback: baseUrl + '/inspectItemFeedback/submit',
  submitInspectItemFinish: baseUrl + '/inspectItemFinish/submit',
  finishInspectItemFinish: baseUrl + '/inspectItemFinish/finish',

  // 审批列表
  getInspectApproveList: baseUrl + '/inspectApprove/selfPageQuery',
  getInspectApproveRecode: baseUrl + '/inspectApprove/pageQuery',
  auditInspectApprove: baseUrl + '/inspectApprove/audit',
  getNoticeAttachForId: baseUrl + '/inspectListNoticeAttach/getOneByListId/{id}',
  getInspectItemFinish: baseUrl + '/inspectItemFinish/getOneById/{id}',
  getInspectItemFeedback: baseUrl + '/inspectItemFeedback/getOneByItemId/{itemId}'
}
