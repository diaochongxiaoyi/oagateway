/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-15 08:43:05
 */
const BASE_URL = '/oaportal/oaCommon'
export default {
  // 数据集分页
  pageQuery: BASE_URL + '/api/pageQuery',
  // 数据集详情
  detail: BASE_URL + '/api/{id}',
  // 执行
  execute: BASE_URL + '/internal/post'
}
