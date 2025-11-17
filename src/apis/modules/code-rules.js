/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-07-25 09:43:25
 */
/**
 * @description 组件管理模块接口
 */
const BASE_URL = '/formgateway/baseplatformForm'

export default {
  // 分页
  pageQuery: BASE_URL + '/codeRule/pageQuery',
  //   新增
  save: BASE_URL + '/codeRule/save',
  //   根据ID修改
  updateById: BASE_URL + '/codeRule/updateById',
  //   根据ID查询
  getOneById: BASE_URL + '/codeRule/getOneById/{id}',
  //   根据ID删除
  delFlagById: BASE_URL + '/codeRule/delFlagById/{id}',
  // 批量删除
  delFlagBatch: BASE_URL + '/codeRule/delFlagBatch',
  // 使用记录-分页
  recordsPageQuery: BASE_URL + '/codeRule/records/pageQuery',
  // 获取所有规则
  all: BASE_URL + '/codeRule/all/{sysId}',
  // 校验完整编号
  check: BASE_URL + '/outer/codeRule/check',
  // 手动取号
  lock: BASE_URL + '/outer/codeRule/lock',
  // 自动取号：自动编号组件
  next: BASE_URL + '/outer/codeRule/next',
  // 取号：作废
  unlock: BASE_URL + '/outer/codeRule/unlock'
}
