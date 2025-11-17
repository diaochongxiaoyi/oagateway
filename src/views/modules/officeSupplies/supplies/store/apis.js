import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
const BASE_URL = '/oaportal'
const apis = {
  // 库存 分页列表 GET
  storePageQuery: BASE_URL + '/oaBgyp/store/pageQuery',
  // 库存 保存POST
  storeSave: BASE_URL + '/oaBgyp/store/save',
  // 库存 详情 GET
  storeGetOneById: BASE_URL + '/oaBgyp/store/getOneById/{id}',
  // 库存 修改 POST
  storeUpdateById: BASE_URL + '/oaBgyp/store/updateById',
  // 库存 删除 POST
  storeDelFlagById: BASE_URL + '/oaBgyp/store/delFlagById/{id}',
  // 库存 批量删除 POST
  storeDelFlagBatch: BASE_URL + '/oaBgyp/store/delFlagBatch',
  // 库存 导入 POST
  storeImport: BASE_URL + '/oaBgyp/store/import',
  // 库存 导出 GET
  storeExport: BASE_URL + '/oaBgyp/statistics/exportStore',
  // 库存 导入模板 GET
  storeExportTemplate: BASE_URL + '/oaBgyp/store/exportTemplate',
  // 库存 简单列表 GET
  storeList: BASE_URL + '/oaBgyp/store/list',
  // 库存 列表合计 GET
  storePageSum: BASE_URL + '/oaBgyp/store/pageSum',
  // 库存 启用/禁用 POST
  storeEnable: BASE_URL + '/oaBgyp/store/enable',
  // 库存 树一级列表 GET
  storeTreeList: BASE_URL + '/oaBgyp/store/treeList',
  // 库存 树查下级列表 GET
  storeGetChildrenById: BASE_URL + '/oaBgyp/store/getChildrenById/{id}',
  // 库存 全量树列表 GET
  storeTreeAllList: BASE_URL + '/oaBgyp/store/treeAllList'
}

// 库存 分页列表
export const storePageQuery = params => {
  return trRequestGet(apis.storePageQuery, params)
}

// 库存 保存
export const storeSave = data => {
  return trRequestPost(apis.storeSave, data)
}

// 库存 详情
export const storeGetOneById = params => {
  return trRequestGet(apis.storeGetOneById, params)
}

// 库存 修改
export const storeUpdateById = data => {
  return trRequestPost(apis.storeUpdateById, data)
}

// 库存 删除
export const storeDelFlagById = params => {
  return trRequestPost(apis.storeDelFlagById, params)
}

// 库存 批量删除
export const storeDelFlagBatch = data => {
  return trRequestPost(apis.storeDelFlagBatch, data)
}

// 库存 导入
export const storeImport = async data => {
  const formData = new FormData()
  formData.append('file', data.file)
  const res = trRequestPost(apis.storeImport, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res
}

// 库存 导出
export const storeExport = params => {
  trRequestGet(apis.storeExport, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '库存.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 库存 导出模板
export const storeExportTemplate = () => {
  trRequestGet(apis.storeExportTemplate, {}, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '库存模板.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 库存 简单列表
export const storeList = params => {
  return trRequestGet(apis.storeList, params)
}

// 库存 列表合计
export const storePageSum = params => {
  return trRequestGet(apis.storePageSum, params)
}

// 库存 启用/禁用
export const storeEnable = params => {
  return trRequestPost(apis.storeEnable, {}, { params })
}

// 库存 树一级列表
export const storeTreeList = params => {
  return trRequestGet(apis.storeTreeList, params)
}

// 库存 树查下级列表
export const storeGetChildrenById = params => {
  return trRequestGet(apis.storeGetChildrenById, params)
}

// 库存 全量树列表
export const storeTreeAllList = params => {
  return trRequestGet(apis.storeTreeAllList, params)
}
