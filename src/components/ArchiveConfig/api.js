/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-19 14:34:53
 */
import { trRequestCacheGet, trRequestPost } from '@jxcc/tr-plugin-request'
const BASE_URL = '/oaportal/oaCommon'
const FORM_BASE_URL = '/formgateway/baseplatformForm'
const USER_URL = '/gateway/user'
const WORKFLOW_BASE_URL = '/workflowgateway/baseplatformWorkflow/workflow'
export default {
  // 根据formCode,formVersion查询表单详情
  getFormColumnsInfo: FORM_BASE_URL + '/outer/model/columns',

  // 根据流程设计ID查询记录
  getOneByProcessId: BASE_URL + '/archivistConfig/getOneByProcessId/{processId}',
  // 保存
  save: BASE_URL + '/archivistConfig/save',
  // 修改
  updateById: BASE_URL + '/archivistConfig/updateById',
  //根据类型获取字典列表
  getDictDataByType: WORKFLOW_BASE_URL + '/commonDictData/getByTypeVos'
}
const apis = {
  // 字典数据集合查询
  dictDataList: USER_URL + '/dictData/list',
  // 获取接口内容
  postFetchApiData: '/gateway/interface/internal/post',
  // 获取表单业务字典
  getFormDict: FORM_BASE_URL + '/formDictData/list'
}
export const dictDataList = params => {
  return trRequestCacheGet(apis.dictDataList, params)
}
// 获取接口数据内容
export const fetchApiData = params => trRequestPost(apis.postFetchApiData, params)

/**
 * 根据表单的dictTypeCode获取字典详情
 * @param {string} dictTypeCode
 * */
export const fetchFormDictByCode = dictTypeCode => trRequestCacheGet(apis.getFormDict, { dictTypeCode })
