/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-18 14:03:13
 */
const BASE_URL = '/formgateway'
export default {
  postAllTableColumns: BASE_URL + '/design/table/getAll',
  // 根据tableId获取表单字段
  getTableColumns: BASE_URL + '/formDBTableInfo/getOneById/{id}',
  // 获取所有的主从表字段 {"selectedTableIds": []}
  designTableGetAll: BASE_URL + '/design/table/getAll',
  // 查询表单实例
  getFormInstanceByEntity: BASE_URL + '/outer/entity/getOne',
  // 表单设计分页列表 get
  designPageQuery: BASE_URL + '/design/pageQuery'
}
