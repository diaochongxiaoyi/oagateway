/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-04-19 17:55:04
 */
/**
 * @description 流程模板接口
 */
const BASE_URL = '/workflowgateway/baseplatformWorkflow/workflow'

export default {
  // 字典接口
  getDictByType: BASE_URL + '/commonDictData/getByTypeVos',
  //   获取树状的字典
  getTreeDictByType: BASE_URL + '/commonDictType/getTreeByType',
  // 分页
  getPageQuery: BASE_URL + '/flowProcessRecord/pageQuery',
  // 保存或者修改
  postSaveOrUpdate: BASE_URL + '/flowProcessRecord/saveOrUpdate',
  // 保存发布
  postPublic: BASE_URL + '/flowProcessRecord/saveAndPublish',
  // 根据ID拉取详情
  getDetailById: BASE_URL + '/flowProcessRecord/{id}',
  // 启用
  postEnableFlow: BASE_URL + '/flowProcessRecord/enable/{id}',
  // 停用
  postStopFlow: BASE_URL + '/flowProcessRecord/disable/{id}',
  // 删除
  deleteFlow: BASE_URL + '/flowProcessRecord/delete/{id}',
  // 产看版本历史分页接口
  getVPageQuery: BASE_URL + '/flowProcessRecord/pageQueryHistory',
  // 列表页，左侧树懒加载
  getTreeType: BASE_URL + '/flowProcessRecord/listBySysType/{sysType}',
  // 导出
  getExportById: BASE_URL + '/flowProcessRecord/exportProcessTemplate/{id}',
  // 导入
  postImport: BASE_URL + '/flowProcessRecord/importProcessTemplate',
  // 左侧树
  getLeftTreeData: BASE_URL + '/flowProcessRecord/listBySysType',
  // 左侧树1
  listAvailableBySysType: BASE_URL + '/flowProcessRecord/listAvailableBySysType',
  // 右侧树1
  pageAvailableBySysCode: BASE_URL + '/flowProcessRecord/pageAvailableBySysCode',
  // 根据ID查询记录
  processRecordById: BASE_URL + '/flowProcessRecord/{id}',
  // q获取所属系统权限树
  getSystemOrg: '/gateway/user' + '/userorg/getSystemOrg',
  // 查询节点表单配置
  getNodeFormConfig: BASE_URL + '/flowProcessRecord/getNodeFormConfig',
  //根据文件id串查文件（多个以逗号分隔）
  getFiles: BASE_URL + '/commonFile/getFiles/{filesId}',
  // 角色列表查询
  roleList: '/gateway/user' + '/role/list',
  //根据流程id和版本查详情
  getByProcessIdAndVersion: BASE_URL + '/flowProcessRecord/getByProcessIdAndVersion',
  // 发布前查询是否有新版本
  postshowTips: BASE_URL + '/flowProcessRecord/getPublishedVersionAndNewVersion',
  // 查询流程实例
  getFlowInstanceById: BASE_URL + '/flowRuProcessInstance/get/{id}',
  // 查询原流程和目标流程的字段映射
  getFieldsMapping: BASE_URL + '/flowConverseConfig/getOne',
  // 常用流程
  flowProcessRecord: BASE_URL + '/flowProcessRecord/listCollect',
  // 流程发起人删除流程
  delWorkflowInstance: BASE_URL + '/flowRuProcessInstance/deleteByAdmin',
  // 文件分片上传
  chunkUpload: BASE_URL + '/commonFile/chunkUpload',
  // 根据组织查询流程
  pageQueryByPositionOrgId: BASE_URL + '/flowProcessRecord/pageQueryByPositionOrgId'
}
