/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-04-03 10:05:27
 */
/**
 * @description 流程委托
 */
const BASE_URL = '/workflowgateway/baseplatformWorkflow/workflow'

export default {
  // 分页
  getPageQuery: BASE_URL + '/flowProcessEntrustUser/pageQuery',
  // 根据ID查询详情
  getById: BASE_URL + '/flowProcessEntrustUser/get/{id}',
  // 保存
  postSave: BASE_URL + '/flowProcessEntrustUser/save',
  // 取消委托
  postCancelById: BASE_URL + '/flowProcessEntrustUser/cancel/{id}',
  //流程流转-id查询记录
  getLogs: BASE_URL + '/flowProcessNodeLog/getLogs'
}
