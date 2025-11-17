import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
const BASE_URL = '/oaportal'
const apis = {
  // 库存 分页列表 GET
  // 库存 分页列表 GET
  pageQuery: BASE_URL + '/oaBgyp/statistics/pageDeptStore',
  exportDeptStore: BASE_URL + '/oaBgyp/statistics/exportDeptStore',
  detail: BASE_URL + '/oaBgyp/statistics/pageDeptStatisticDetail',
  exportDeptStatisticDetail: BASE_URL + '/oaBgyp/statistics/exportDeptStatisticDetail'
}
export const pageQuery = params => {
  return trRequestGet(apis.pageQuery, params)
}
export const exportDeptStore = params => {
  trRequestGet(apis.exportDeptStore, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '个人统计.xlsx')
    downloadFile(res.data, fileName)
  })
}
export const detail = params => {
  return trRequestGet(apis.detail, params)
}
export const exportDeptStatisticDetail = params => {
  trRequestGet(apis.exportDeptStatisticDetail, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '部门统计详情.xlsx')
    downloadFile(res.data, fileName)
  })
}
