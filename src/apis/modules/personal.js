/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-04-03 09:57:37
 */
const BASE_URL = '/workflowgateway/baseplatformWorkflow/workflow'
export default {
  //分页
  pageQuery: BASE_URL + '/flowProcessRemark/pageQuery',
  // 保存
  save: BASE_URL + '/flowProcessRemark/save',
  // 编辑
  update: BASE_URL + '/flowProcessRemark/update',
  // 编辑
  delete: BASE_URL + '/flowProcessRemark/delete/{id}',
  // 置顶
  top: BASE_URL + '/flowProcessRemark/top/{id}'
}
