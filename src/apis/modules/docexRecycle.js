/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-04-11 10:50:46
 */
const baseUrl = '/oaportal/oaEmail'

export default {
  //分页查询回收箱
  pageRecycle: baseUrl + '/docexRecycle/pageRecycle',
  //批量恢复
  docexFilesRecover: baseUrl + '/docexRecycle/docexFilesRecover',
  //批量删除v2
  docexFilesDelv2: baseUrl + '/docexRecycle/docexFilesDelv2'
}
