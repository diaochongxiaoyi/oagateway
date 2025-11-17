import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
const BASE_URL = '/oaportal'
const apis = {
  // 物品 分页列表 GET
  suppliesPageQuery: BASE_URL + '/oaBgyp/supplies/pageQuery',
  newsuppliesPageQuery: BASE_URL + '/oaBgyp/supplies/selfPageQuery',
  // 物品 保存POST
  suppliesSave: BASE_URL + '/oaBgyp/supplies/save',
  // 物品 详情 GET
  suppliesGetOneById: BASE_URL + '/oaBgyp/supplies/getOneById/{id}',
  // 物品 修改 POST
  suppliesUpdateById: BASE_URL + '/oaBgyp/supplies/updateById',
  // 物品 删除 POST
  suppliesDelFlagById: BASE_URL + '/oaBgyp/supplies/delFlagById/{id}',
  // 物品 批量删除 POST
  suppliesDelFlagBatch: BASE_URL + '/oaBgyp/supplies/delFlagBatch',
  // 物品 导入 POST
  suppliesImport: BASE_URL + '/oaBgyp/supplies/import',
  // 物品 导出 GET
  suppliesExport: BASE_URL + '/oaBgyp/supplies/export',
  // 物品 导入模板 GET
  suppliesExportTemplate: BASE_URL + '/oaBgyp/supplies/exportTemplate',
  // 物品 简单列表 GET
  suppliesList: BASE_URL + '/oaBgyp/supplies/list',
  // 物品 列表合计 GET
  suppliesPageSum: BASE_URL + '/oaBgyp/supplies/pageSum',
  // 物品 启用/禁用 POST
  suppliesEnable: BASE_URL + '/oaBgyp/supplies/setEnable',
  // 物品 树一级列表 GET
  suppliesTreeList: BASE_URL + '/oaBgyp/supplies/treeList',
  // 物品 树查下级列表 GET
  suppliesGetChildrenById: BASE_URL + '/oaBgyp/supplies/getChildrenById/{id}',
  // 物品 全量树列表 GET
  suppliesTreeAllList: BASE_URL + '/oaBgyp/supplies/treeAllList',
  // 库存调整
  updateStore: BASE_URL + '/oaBgyp/store/save',
  // 物品详情分页记录
  pageStoreOfSupplies: BASE_URL + '/oaBgyp/supplies/pageStoreOfSupplies',
  // 数据更正
  updateById: BASE_URL + '/oaBgyp/store/updateById'
}

// 物品 分页列表
export const suppliesPageQuery = params => {
  return trRequestGet(apis.suppliesPageQuery, params)
}
// 物品 分页列表
export const newsuppliesPageQuery = params => {
  return trRequestGet(apis.newsuppliesPageQuery, params)
}
// 物品 保存
export const suppliesSave = data => {
  return trRequestPost(apis.suppliesSave, data)
}

// 物品 详情
export const suppliesGetOneById = params => {
  return trRequestGet(apis.suppliesGetOneById, params)
}

// 物品 修改
export const suppliesUpdateById = data => {
  return trRequestPost(apis.suppliesUpdateById, data)
}

// 物品 删除
export const suppliesDelFlagById = params => {
  return trRequestPost(apis.suppliesDelFlagById, params)
}

// 物品 批量删除
export const suppliesDelFlagBatch = data => {
  return trRequestPost(apis.suppliesDelFlagBatch, data)
}

// 物品 导入
export const suppliesImport = async data => {
  const formData = new FormData()
  formData.append('file', data.file)
  const res = trRequestPost(apis.suppliesImport, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res
}

// 物品 导出
export const suppliesExport = params => {
  trRequestGet(apis.suppliesExport, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '物品.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 物品 导出模板
export const suppliesExportTemplate = () => {
  trRequestGet(apis.suppliesExportTemplate, {}, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '物品模板.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 物品 简单列表
export const suppliesList = params => {
  return trRequestGet(apis.suppliesList, params)
}

// 物品 列表合计
export const suppliesPageSum = params => {
  return trRequestGet(apis.suppliesPageSum, params)
}

// 物品 启用/禁用
export const suppliesEnable = params => {
  return trRequestPost(apis.suppliesEnable, {}, { params })
}

// 物品 树一级列表
export const suppliesTreeList = params => {
  return trRequestGet(apis.suppliesTreeList, params)
}

// 物品 树查下级列表
export const suppliesGetChildrenById = params => {
  return trRequestGet(apis.suppliesGetChildrenById, params)
}

// 物品 全量树列表
export const suppliesTreeAllList = params => {
  return trRequestGet(apis.suppliesTreeAllList, params)
}

// 库存调整
export const updateStore = params => {
  return trRequestPost(apis.updateStore, params)
}

// 物品详情出入库
export const pageStoreOfSupplies = params => {
  return trRequestGet(apis.pageStoreOfSupplies, params)
}

// 数据更正
export const updateById = params => {
  return trRequestPost(apis.updateById, params)
}
