/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-13 09:38:41
 */
const baseUrl = '/oaportal/jxccportal'
const stockUrl = '/stock'
export default {
  // 设计
  design: baseUrl + '/portalPortlet/design',
  save: baseUrl + '/portalPortlet/save',
  list: baseUrl + '/portalPortlet',
  getInfoByCode: baseUrl + '/portalPortlet/getOneByCode/{code}',
  getInfoById: baseUrl + '/portalPortlet/getOneById/{id}',
  delById: baseUrl + '/portalPortlet/delFlagBatch',
  updateById: baseUrl + '/portalPortlet/updateById',
  getVersionList: baseUrl + '/portalPortlet/historyRecord',
  // 还原
  restore: baseUrl + '/portalPortlet/restore/{id}',
  // 操作记录
  operLog: baseUrl + '/portalPortlet/operateRecord',
  // 启用
  enable: baseUrl + '/portalPortlet/enable/{id}',
  // 禁用
  disable: baseUrl + '/portalPortlet/disable/{id}',
  quoteRecord: baseUrl + '/portalPortlet/quoteRecord',
  frontImport: baseUrl + '/portalPortlet/frontImport',
  // 股票接口
  stockInfo: stockUrl
}
