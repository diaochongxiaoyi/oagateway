/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-04-19 17:52:00
 */
/**
 * @description 流程字典管理接口
 */
const BASE_URL = '/workflowgateway/baseplatformWorkflow/workflow'
const _BASE_URL = '/gateway/user'

export default {
  //获取字典类型列表
  getDictTypeAll: BASE_URL + '/commonDictType/getAll',
  // 新增字典类型
  saveDictType: BASE_URL + '/commonDictType/save',
  // 修改字典类型
  editDictType: BASE_URL + '/commonDictType/updateById',
  //删除字典类型
  delDictType: BASE_URL + '/commonDictType/delFlagBatch',

  //根据类型获取字典列表
  // getDictDataByType: BASE_URL + '/commonDictData/getByTypeVos',
  getDictDataByType: _BASE_URL + '/dictData/list',
  //根据类型获取字典分页列表
  getDictDataList: BASE_URL + '/commonDictData/pageQuery',
  //保存字典项
  saveDictData: BASE_URL + '/commonDictData/save',
  //编辑字典项
  editDictData: BASE_URL + '/commonDictData/updateById',
  //删除字典项
  delDictData: BASE_URL + '/commonDictData/delFlagBatch'
}
