import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'

const workflowGateway = '/workflowgateway'
const apis = {
  // 获取流程任务列表及xml文件
  getWorkflowXml: workflowGateway + '/workflow/workflow/instance/initTaskAndXml',
  // 前加签或后加签处理
  afterSignUserTask: workflowGateway + '/workflow/task/afterSignUserTask',
  // 任务-减签前查询
  querySubTask: workflowGateway + '/workflow/task/querySubTask',
  // 查询流程实例的已办节点
  getDoneTaskList: workflowGateway + '/workflow/instance/getDoneTaskList',
  // 任务-子流程发起节点驳回至父流程任意节点
  subRejectToParent: workflowGateway + '/workflow/task/subRejectToParent',
  // 任务-操作
  taskOperation: workflowGateway + '/workflow/workflow/task/operation',
  // 任务-指定任意节点前置接口-查询任务的选择器
  getTaskList: workflowGateway + '/workflow/instance/getTaskList',
  // 任务-指定任意节点
  assignNode: workflowGateway + '/workflow/task/assignNode',
  // 根据processKey和businessKey查实例
  getByKey: workflowGateway + '/workflow/flowRuProcessInstance/getByKey',
  // 查询关联流程实例
  getRelevantProcessInstance: workflowGateway + '/workflow/flowRuProcessInstance/getRelevantProcessInstance',
  // 根据文件id串查文件（多个以逗号分隔）
  getFiles: workflowGateway + '/workflow/commonFile/getFiles/{filesId}',
  // 是否为发起界定啊
  getIsStartNode: workflowGateway + '/workflow/flowRuProcessInstance/isStartNode',
  // 文件上传
  uploadeFile: '/workflowgateway/baseplatformWorkflow/workflow/commonFile/uploadFile'
}

export default apis

/**
 * 获取流程任务列表及xml文件
 * @param {Object} params - 查询参数
 * @returns {Promise} - 返回流程任务列表及xml文件的Promise
 */
export const getWorkflowXml = params => {
  return trRequestGet(apis.getWorkflowXml, params, { hideLoading: true })
}

/**
 * 前加签或后加签处理
 * @param {Object} data - 加签数据
 * @returns {Promise} - 返回加签处理结果的Promise
 */
export const postAfterSignUserTask = data => {
  return trRequestPost(apis.afterSignUserTask, data)
}

/**
 * 任务-减签前查询
 * @param {Object} params - 查询参数
 * @returns {Promise} - 返回查询结果的Promise
 */
export const getQuerySubTask = params => {
  return trRequestGet(apis.querySubTask, params)
}

/**
 * 查询流程实例的已办节点
 * @param {Object} params - 查询参数
 * @returns {Promise} - 返回已办节点列表的Promise
 */
export const getDoneTaskList = params => {
  return trRequestGet(apis.getDoneTaskList, params, { hideLoading: true })
}

/**
 * 任务-子流程发起节点驳回至父流程任意节点
 * @param {Object} data - 驳回数据
 * @returns {Promise} - 返回驳回处理结果的Promise
 */
export const postSubRejectToParent = data => {
  return trRequestPost(apis.subRejectToParent, data)
}

/**
 * 任务-操作
 * @param {Object} data - 操作数据
 * @returns {Promise} - 返回操作结果的Promise
 */
export const postTaskOperation = data => {
  return trRequestPost(apis.taskOperation, data)
}

/**
 * 查询任务选择器列表
 * @param {Object} params - 查询参数
 * @returns {Promise} - 返回任务选择器列表的Promise
 */
export const getTaskList = params => {
  return trRequestGet(apis.getTaskList, params)
}

/**
 * 指定任意节点
 * @param {Object} data - 节点指定数据
 * @returns {Promise} - 返回节点指定结果的Promise
 */
export const postAssignNode = data => {
  return trRequestPost(apis.assignNode, data)
}

/**
 * 根据processKey和businessKey查询实例
 * @param {Object} params - 查询参数，包含processKey和businessKey
 * @returns {Promise} - 返回实例数据的Promise
 */
export const getByKey = params => {
  return trRequestGet(apis.getByKey, params, { hideLoading: true })
}

/**
 * 查询关联流程实例
 * @param {Object} params - 查询参数
 * @returns {Promise} - 返回关联流程实例的Promise
 */
export const getRelevantProcessInstance = params => {
  return trRequestGet(apis.getRelevantProcessInstance, params, { hideLoading: true })
}

/**
 * 根据文件ID查询文件
 * @param {string} filesId - 文件ID（多个以逗号分隔）
 * @returns {Promise} - 返回文件数据的Promise
 */
export const getFiles = filesId => {
  return trRequestGet(apis.getFiles, { filesId })
}

/**
 * 判断是否为起始节点
 * @param {String} businessKey - 业务主键
 * @param {String} processKey - 流程定义key
 * @returns {Promise} - 返回是否为起始节点的Promise
 */
export const getIsStartNode = (businessKey, processKey) => {
  return trRequestGet(apis.getIsStartNode, { businessKey, processKey })
}

/**
 * @param {FormData} formData
 * */
export const uploadeFile = formData => {
  return trRequestPost(apis.uploadeFile, formData)
}
