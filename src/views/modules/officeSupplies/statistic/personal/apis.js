/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-11-15 14:31:41
 */
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
const BASE_URL = '/oaportal'
const apis = {
  // 库存 分页列表 GET
  // 库存 分页列表 GET
  pageQuery: BASE_URL + '/oaBgyp/statistics/pagePersonalStore',
  exportPersonalStore: BASE_URL + '/oaBgyp/statistics/exportPersonalStore',
  detail: BASE_URL + '/oaBgyp/statistics/pagePersonalStatisticDetail',
  exportPersonalStatisticDetail: BASE_URL + '/oaBgyp/statistics/exportPersonalStatisticDetail'
}
export const pageQuery = params => {
  return trRequestGet(apis.pageQuery, params)
}
export const exportPersonalStore = params => {
  trRequestGet(apis.exportPersonalStore, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '个人统计.xlsx')
    downloadFile(res.data, fileName)
  })
}
export const detail = params => {
  return trRequestGet(apis.detail, params)
}
export const exportPersonalStatisticDetail = params => {
  trRequestGet(apis.exportPersonalStatisticDetail, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '个人统计详情.xlsx')
    downloadFile(res.data, fileName)
  })
}
