/*
 * @Descripttion: 基础平台数据集
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-15 08:43:05
 */
const BASE_URL = '/gateway'
export default {
  // 数据集分页
  pageQuery: BASE_URL + '/interface/api/pageQuery',
  // 数据集详情
  detail: BASE_URL + '/interface/api/{id}',
  // 执行
  execute: BASE_URL + '/interface/internal/post'
}
