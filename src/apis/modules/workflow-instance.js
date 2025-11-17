/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-04-10 16:14:56
 */
/**
 * @description 流程实例
 * */
const BASE_URL = '/workflowgateway/baseplatformWorkflow/workflow'

export default {
  pageMine: BASE_URL + '/flowRuProcessInstance/pageMine',
  // 流程管理-分页
  getPageQuery: BASE_URL + '/flowRuProcessInstance/page',
  // 流程实例-暂存
  postSaveOrUpdate: BASE_URL + '/flowRuProcessInstance/tempSaveOrUpdate',
  // 流程实例-发起
  postSubmit: BASE_URL + '/workflow/instance/save',
  //流程处理
  complete: BASE_URL + '/workflow/instance/complete',
  // 删除流程实例-
  // 发起后的
  delByInstanceId: BASE_URL + '/workflow/instance/del/{instanceId}',
  // 新建的
  delById: BASE_URL + '/flowRuProcessInstance/{id}',
  //   根据ID查询
  getInstanceById: BASE_URL + '/flowRuProcessInstance/get/{id}',
  //   根据processKey和businessKey查实例
  getByKey: BASE_URL + '/flowRuProcessInstance/getByKey',
  // 发起
  // postSubmit: BASE_URL + '/flowRuProcessInstance/submit',
  //   获取树状的字典
  getTreeDictByType: BASE_URL + '/commonDictType/getTreeByType',
  // 获取字典
  getDictDataByType: BASE_URL + '/commonDictData/getByTypeVos',
  //获取流程任务列表及xml文件
  initTaskAndXml: BASE_URL + '/workflow/instance/initTaskAndXml',
  //查询流程实例的已办节点
  getDoneTaskList: BASE_URL + '/workflow/instance/getDoneTaskList',
  //任务-子流程发起节点驳回至父流程任意节点
  subRejectToParent: BASE_URL + '/workflow/task/subRejectToParent',
  //任务-操作
  taskOperation: BASE_URL + '/workflow/task/operation',
  //任务-减签前查询
  querySubTask: BASE_URL + '/workflow/task/querySubTask',
  //任务-指定任意节点前置接口-查询任务的选择器
  getTaskList: BASE_URL + '/workflow/instance/getTaskList',
  //任务-指定任意节点
  assignNode: BASE_URL + '/workflow/task/assignNode',

  //文件下载
  downloadFile: BASE_URL + '/commonFile/downloadFile/{fileId}',
  //根据文件id串查文件（多个以逗号分隔）
  getFileByIds: BASE_URL + '/commonFile/getFile/{filesId}',
  //文件上传
  uploadFile: BASE_URL + '/commonFile/uploadFile',
  //任务-流程模板节点用户
  getNodeUser: BASE_URL + '/workflow/task/getNodeUser',
  //任务-转办-用户任务用户-前置查询接口
  getTaskUser: BASE_URL + '/workflow/task/getTaskUser',
  //转办
  turnTo: BASE_URL + '/workflow/task/turnTo',
  //查询关联流程实例
  getRelevantProcessInstance: BASE_URL + '/flowRuProcessInstance/getRelevantProcessInstance',
  // 收藏列表分页查询
  getFavorites: BASE_URL + '/flowProcessRecord/listAvailableWithStarBySysType',
  // 收藏流程
  postCollect: BASE_URL + '/flowProcessRecord/collect',
  // 取消收藏
  deleteCancelCollectById: BASE_URL + '/flowProcessRecord/delCollect',
  // 获取当前登入人收藏的模板
  getCollectList: BASE_URL + '/flowProcessRecord/listCollect',
  //获取发起流程id
  getByProcessIdAndVersion: BASE_URL + '/flowProcessRecord/getByProcessIdAndVersion',

  //模板打印
  postTempPrint: BASE_URL + '/commonFile/modelPrint',
  // 获取所有的发起过的流程实例
  getPageAll: BASE_URL + '/flowRuProcessInstance/pageAll',
  pageQueryNotice: BASE_URL + '/flowNotification/pageQuery',
  getProcessInfoByProcessKey: BASE_URL + '/flowProcessRecord/getCollectRerord',
  // 作废
  unlockCodeRule: '/formgateway/baseplatformForm/outer/codeRule/unlock',
  // 打印
  commonPrint: '/formgateway/baseplatformForm/print/download',
  // 打印
  commonPrintNew: '/formgateway/baseplatformForm/print/downloadNew',
  // 获取外部条件
  getOutLineWithChange: BASE_URL + '/workflow/instance/getOutLineWithChange'
}
