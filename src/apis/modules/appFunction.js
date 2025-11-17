const BASE_URL = '/oaportal/oaCommon'
export default {
  getAppFunctionById: BASE_URL + '/appFunctionCategory/getOneById/{id}',
  getAppFunctionList: BASE_URL + '/appFunctionCategory/pageQuery',
  saveAppFunctionClass: BASE_URL + '/appFunctionCategory/save',
  updateAppFunctionClass: BASE_URL + '/appFunctionCategory/updateById',
  deleteAppFunctionClass: BASE_URL + '/appFunctionCategory/delFlagById/{id}',

  // 功能菜单
  getFunctionList: BASE_URL + '/appFunctionList/pageQuery',
  getFunctionListById: BASE_URL + '/appFunctionList/getOneById/{id}',
  saveFunctionInfo: BASE_URL + '/appFunctionList/save',
  updateFunctionInfo: BASE_URL + '/appFunctionList/updateById',
  deleteAppFunctionById: BASE_URL + '/appFunctionList/delFlagById/{id}',

  // 移动端菜单
  getMobileMenuList: '/gateway/user/mepermison/menuButtonTree'
}
