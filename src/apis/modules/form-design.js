/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-04-07 16:00:24
 */
const BASE_URL = '/formgateway/baseplatformForm'

export default {
  // 外部使用
  getOuterPage: BASE_URL + '/outer/model/pageQuery',
  // 根据formCode,formVersion查询表单详情
  getFormColumnsInfo: BASE_URL + '/outer/model/columns',
  // 查询表单实体
  getFormData: BASE_URL + '/outer/entity/getOne',
  // 查询表单实体
  export: BASE_URL + '/outer/dataQuery/export',
  // 查询表单实体
  formList: BASE_URL + '/outer/dataQuery/formList',
  // 查询表单实体
  pageQuery: BASE_URL + '/outer/dataQuery/pageQuery',
  //流程统计-表单字段及查询条件
  columns: BASE_URL + '/outer/dataQuery/columns/{code}',
  //流程统计-用户展示列拖动修改顺序:
  dragSort: BASE_URL + '/outer/dataQuery/dragSort',
  // 更新表单数据
  update: BASE_URL + '/outer/entity/update'
}
