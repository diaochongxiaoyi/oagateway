import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
const BASE_URL = '/oaportal'
const apis = {
  // 物品申请 分页列表 GET
  applyPageQuery: BASE_URL + '/oaBgyp/apply/pageQuery',
  // 物品申请 保存POST
  applySave: BASE_URL + '/oaBgyp/apply/saveOrUpdate',
  // 物品申请 详情 GET
  applyGetOneById: BASE_URL + '/oaBgyp/apply/getById/{id}',
  // 物品申请 修改 POST
  applyUpdateById: BASE_URL + '/oaBgyp/apply/saveOrUpdate',
  // 物品申请 删除 POST
  applyDelFlagById: BASE_URL + '/oaBgyp/apply/delFlagById/{id}',
  // 物品申请 批量删除 POST
  applyDelFlagBatch: BASE_URL + '/oaBgyp/apply/delFlagBatch',
  // 物品申请 导入 POST
  applyImport: BASE_URL + '/oaBgyp/apply/import',
  // 物品申请 导出 GET
  applyExport: BASE_URL + '/oaBgyp/apply/exportApplyDetail',
  // 物品申请 简单列表 GET
  applyList: BASE_URL + '/oaBgyp/apply/list',
  // 物品申请 列表合计 GET
  applyPageSum: BASE_URL + '/oaBgyp/apply/pageSum',
  // 物品申请 启用/禁用 POST
  applyEnable: BASE_URL + '/oaBgyp/apply/enable',
  // 物品申请 树一级列表 GET
  applyTreeList: BASE_URL + '/oaBgyp/apply/treeList',
  // 物品申请 树查下级列表 GET
  applyGetChildrenById: BASE_URL + '/oaBgyp/apply/getChildrenById/{id}',
  // 物品申请 全量树列表 GET
  applyTreeAllList: BASE_URL + '/oaBgyp/apply/treeAllList',
  // 物品申请 提交 POST
  applySubmit: BASE_URL + '/oaBgyp/apply/submit/{id}',
  // 物品申请 审批 post
  applyAudit: BASE_URL + '/oaBgyp/apply/audit',
  // 物品申请撤回
  setWithdraw: BASE_URL + '/oaBgyp/apply/setWithdraw/{id}',
  // 提交
  saveOrUpdateAndSubmit: BASE_URL + '/oaBgyp/apply/saveOrUpdateAndSubmit',
  // 下载模板
  downloadApplyDetailTemplate: BASE_URL + '/oaBgyp/apply/downloadApplyDetailTemplate'
}

// 物品申请 分页列表
export const applyPageQuery = params => {
  return trRequestGet(apis.applyPageQuery, params)
}

// 物品申请 保存
export const applySave = data => {
  return trRequestPost(apis.applySave, data)
}

// 物品申请 详情
export const applyGetOneById = params => {
  return trRequestGet(apis.applyGetOneById, params)
}

// 物品申请 修改
export const applyUpdateById = data => {
  return trRequestPost(apis.applyUpdateById, data)
}

// 物品申请 删除
export const applyDelFlagById = params => {
  return trRequestPost(apis.applyDelFlagById, params)
}

// 物品申请 批量删除
export const applyDelFlagBatch = data => {
  return trRequestPost(apis.applyDelFlagBatch, data)
}

// 物品申请 导入
export const applyImport = async data => {
  const formData = new FormData()
  formData.append('file', data.file)
  const res = trRequestPost(apis.applyImport, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return res
}

// 物品申请 导出
export const applyExport = params => {
  trRequestGet(apis.applyExport, params, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '物品申请明细.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 物品申请 导出模板
export const downloadApplyDetailTemplate = () => {
  trRequestGet(apis.downloadApplyDetailTemplate, {}, { responseType: 'blob' }).then(res => {
    const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '物品申请明细模板.xlsx')
    downloadFile(res.data, fileName)
  })
}

// 物品申请 简单列表
export const applyList = params => {
  return trRequestGet(apis.applyList, params)
}

// 物品申请 列表合计
export const applyPageSum = params => {
  return trRequestGet(apis.applyPageSum, params)
}

// 物品申请 启用/禁用
export const applyEnable = params => {
  return trRequestPost(apis.applyEnable, {}, { params })
}

// 物品申请 树一级列表
export const applyTreeList = params => {
  return trRequestGet(apis.applyTreeList, params)
}

// 物品申请 树查下级列表
export const applyGetChildrenById = params => {
  return trRequestGet(apis.applyGetChildrenById, params)
}

// 物品申请 全量树列表
export const applyTreeAllList = params => {
  return trRequestGet(apis.applyTreeAllList, params)
}
// 物品申请 提交
export const applySubmit = data => {
  return trRequestPost(apis.applySubmit, data)
}

// 物品申请 审批
export const applyAudit = data => {
  return trRequestPost(apis.applyAudit, data)
}

// 物品申请 撤回
export const setWithdraw = data => {
  return trRequestPost(apis.setWithdraw, data)
}
export const saveOrUpdateAndSubmit = data => {
  return trRequestPost(apis.saveOrUpdateAndSubmit, data)
}
