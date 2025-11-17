import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
const BASE_URL = '/oaportal'
const apis = {
  // 申请审批 分页列表 GET
  approvalPageQuery: BASE_URL + '/oaBgyp/approval/pageQuery',
  // 申请审批 保存POST
  approvalSave: BASE_URL + '/oaBgyp/approval/save',
  // 申请审批 详情 GET
  approvalGetOneById: BASE_URL + '/oaBgyp/approval/getOneById/{id}',
  // 申请审批 修改 POST
  approvalUpdateById: BASE_URL + '/oaBgyp/approval/updateById',
  // 申请审批 删除 POST
  approvalDelFlagById: BASE_URL + '/oaBgyp/approval/delFlagById/{id}',
  // 申请审批 批量删除 POST
  approvalDelFlagBatch: BASE_URL + '/oaBgyp/approval/delFlagBatch',
  // 申请审批 导入 POST
  approvalImport: BASE_URL + '/oaBgyp/approval/import',
  // 申请审批 导出 GET
  approvalExport: BASE_URL + '/oaBgyp/approval/export',
  // 申请审批 导入模板 GET
  approvalExportTemplate: BASE_URL + '/oaBgyp/approval/exportTemplate',
  // 申请审批 简单列表 GET
  approvalList: BASE_URL + '/oaBgyp/approval/list',
  // 申请审批 列表合计 GET
  approvalPageSum: BASE_URL + '/oaBgyp/approval/pageSum',
  // 申请审批 启用/禁用 POST
  approvalEnable: BASE_URL + '/oaBgyp/approval/enable',
  // 申请审批 树一级列表 GET
  approvalTreeList: BASE_URL + '/oaBgyp/approval/treeList',
  // 申请审批 树查下级列表 GET
  approvalGetChildrenById: BASE_URL + '/oaBgyp/approval/getChildrenById/{id}',
  // 申请审批 全量树列表 GET
  approvalTreeAllList: BASE_URL + '/oaBgyp/approval/treeAllList'
}

// 申请审批 分页列表
export const approvalPageQuery = params => {
  return trRequestGet(apis.approvalPageQuery, params)
}

// 申请审批 保存
export const approvalSave = data => {
  return trRequestPost(apis.approvalSave, data)
}

// 申请审批 详情
export const approvalGetOneById = params => {
  return trRequestGet(apis.approvalGetOneById, params)
}

// 申请审批 修改
export const approvalUpdateById = data => {
  return trRequestPost(apis.approvalUpdateById, data)
}

// 申请审批 删除
export const approvalDelFlagById = params => {
  return trRequestPost(apis.approvalDelFlagById, params)
}

// 申请审批 批量删除
export const approvalDelFlagBatch = data => {
  return trRequestPost(apis.approvalDelFlagBatch, data)
}

// 申请审批 导入
export const approvalImport = async data => {
  const formData = new FormData()
  formData.append('file', data.file)
  const res = trRequestPost(apis.approvalImport, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res
}

// 申请审批 导出
export const approvalExport = params => {
  trRequestGet(apis.approvalExport, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '申请审批.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 申请审批 导出模板
export const approvalExportTemplate = () => {
  trRequestGet(apis.approvalExportTemplate, {}, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '申请审批模板.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 申请审批 简单列表
export const approvalList = params => {
  return trRequestGet(apis.approvalList, params)
}

// 申请审批 列表合计
export const approvalPageSum = params => {
  return trRequestGet(apis.approvalPageSum, params)
}

// 申请审批 启用/禁用
export const approvalEnable = params => {
  return trRequestPost(apis.approvalEnable, {}, { params })
}

// 申请审批 树一级列表
export const approvalTreeList = params => {
  return trRequestGet(apis.approvalTreeList, params)
}

// 申请审批 树查下级列表
export const approvalGetChildrenById = params => {
  return trRequestGet(apis.approvalGetChildrenById, params)
}

// 申请审批 全量树列表
export const approvalTreeAllList = params => {
  return trRequestGet(apis.approvalTreeAllList, params)
}
