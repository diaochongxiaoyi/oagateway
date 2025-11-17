import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
const BASE_URL = '/oaportal'
const config = {
  // Content-Type
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded;'
  }
}
const apis = {
  // 物品类别 分页列表 GET
  categoryPageQuery: BASE_URL + '/oaBgyp/category/pageQuery',
  // 物品类别 保存POST
  categorySave: BASE_URL + '/oaBgyp/category/saveOrUpdate',
  // 物品类别 详情 GET
  categoryGetOneById: BASE_URL + '/oaBgyp/category/getOneById/{id}',
  // 物品类别 修改 POST
  categoryUpdateById: BASE_URL + '/oaBgyp/category/saveOrUpdate',
  // 物品类别 删除 POST
  categoryDelFlagById: BASE_URL + '/oaBgyp/category/delFlagById/{id}',
  // 物品类别 批量删除 POST
  categoryDelFlagBatch: BASE_URL + '/oaBgyp/category/delFlagBatch',
  // 物品类别 导入 POST
  categoryImport: BASE_URL + '/oaBgyp/category/import',
  // 物品类别 导出 GET
  categoryExport: BASE_URL + '/oaBgyp/category/export',
  // 物品类别 导入模板 GET
  categoryExportTemplate: BASE_URL + '/oaBgyp/category/exportTemplate',
  // 物品类别 简单列表 GET
  categoryList: BASE_URL + '/oaBgyp/category/list',
  // 物品类别 列表合计 GET
  categoryPageSum: BASE_URL + '/oaBgyp/category/pageSum',
  // 物品类别 启用/禁用 POST
  categoryEnable: BASE_URL + '/oaBgyp/category/setEnable',
  // 物品类别 树一级列表 GET
  categoryTreeList: BASE_URL + '/oaBgyp/category/treeList',
  // 物品类别 树查下级列表 GET
  categoryGetChildrenById: BASE_URL + '/oaBgyp/category/getChildrenById/{id}',
  // 物品类别 全量树列表 GET
  categoryTreeAllList: BASE_URL + '/oaBgyp/category/treeAllList',
  // 转移
  setTransfer: BASE_URL + '/oaBgyp/category/setTransfer',
  // 分页查询类别下物品
  pageSuppliesOfCategory: BASE_URL + '/oaBgyp/category/pageSuppliesOfCategory'
}

// 物品类别 分页列表
export const categoryPageQuery = params => {
  return trRequestGet(apis.categoryPageQuery, params)
}

// 物品类别 保存
export const categorySave = data => {
  return trRequestPost(apis.categorySave, data)
}

// 物品类别 详情
export const categoryGetOneById = params => {
  return trRequestGet(apis.categoryGetOneById, params)
}

// 物品类别 修改
export const categoryUpdateById = data => {
  return trRequestPost(apis.categoryUpdateById, data)
}

// 物品类别 删除
export const categoryDelFlagById = params => {
  return trRequestPost(apis.categoryDelFlagById, params)
}

// 物品类别 批量删除
export const categoryDelFlagBatch = data => {
  return trRequestPost(apis.categoryDelFlagBatch, data)
}

// 物品类别 导入
export const categoryImport = async data => {
  const formData = new FormData()
  formData.append('file', data.file)
  const res = trRequestPost(apis.categoryImport, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res
}

// 物品类别 导出
export const categoryExport = params => {
  trRequestGet(apis.categoryExport, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '物品类别.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 物品类别 导出模板
export const categoryExportTemplate = () => {
  trRequestGet(apis.categoryExportTemplate, {}, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '物品类别模板.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 物品类别 简单列表
export const categoryList = params => {
  return trRequestGet(apis.categoryList, params)
}

// 物品类别 列表合计
export const categoryPageSum = params => {
  return trRequestGet(apis.categoryPageSum, params)
}

// 物品类别 启用/禁用
export const categoryEnable = params => {
  return trRequestPost(apis.categoryEnable, {}, { params })
}

// 物品类别 树一级列表
export const categoryTreeList = params => {
  return trRequestGet(apis.categoryTreeList, params)
}

// 物品类别 树查下级列表
export const categoryGetChildrenById = params => {
  return trRequestGet(apis.categoryGetChildrenById, params)
}

// 物品类别 全量树列表
export const categoryTreeAllList = params => {
  return trRequestGet(apis.categoryTreeAllList, params)
}

export const setTransfer = params => {
  return trRequestPost(apis.setTransfer, params, config)
}

// 分页查询类别下物品
export const pageSuppliesOfCategory = params => {
  return trRequestGet(apis.pageSuppliesOfCategory, params, config)
}
