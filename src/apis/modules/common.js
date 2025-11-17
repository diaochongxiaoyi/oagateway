/*
 * @Descripttion: 通用服务相关接口（文件上传下载、字典、工作流、用户自定义表格配置等）
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-10 09:36:46
 */
const BASE_URL = '/gateway/common'
const OA_URL = '/oaportal/jxccportal'
//common服务
const COM_URL = '/oaportal/oaCommon'
export default {
  /** 字典 */
  //字典树
  dictDataTreeList: COM_URL + '/commonDictData/treeList',
  //查询用户组织id
  getUserMenuRoleOrg: COM_URL + '/user/getUserMenuRoleOrg',
  //获取用户组织id
  addUserMenuRoleOrg: COM_URL + '/user/addUserMenuRoleOrg/{orgId}',
  //获取字典类型列表
  getDictTypeAll: BASE_URL + '/commonDictType/getAll',
  //保存字典类型
  saveDictType: BASE_URL + '/commonDictType/save',
  //编辑字典类型
  editDictType: BASE_URL + '/commonDictType/updateById',
  //删除字典类型
  delDictType: BASE_URL + '/commonDictType/delFlagBatch',

  //根据类型获取字典列表
  getDictDataByType: BASE_URL + '/commonDictData/getByTypeVos',
  //根据类型获取字典分页列表
  getDictDataList: BASE_URL + '/commonDictData/pageQuery',
  //保存字典项
  saveDictData: BASE_URL + '/commonDictData/save',
  //编辑字典项
  editDictData: BASE_URL + '/commonDictData/updateById',
  //删除字典项
  delDictData: BASE_URL + '/commonDictData/delFlagBatch',
  //更新消息已读状态
  updateNoticeMessageRead: COM_URL + '/noticeTask/updateNoticeMessageRead/{id}',
  //更新公告已读状态
  updateNoticeAnnouncementRead: COM_URL + '/noticeTask/updateNoticeAnnouncementRead/{id}',
  //工作流初始化
  workflowInit: BASE_URL + '/workflow/instanceInit',
  //工作流发起
  invokeWorkflow: BASE_URL + '/workflow/invokeWorkflow',
  //查询工作流开关是否开启
  queryWorkflowEnable: BASE_URL + '/workflow/queryWorkflowEnable',
  //工作任务处理
  processTask: BASE_URL + '/workflow/processTask',

  //文件上传,走系统网关
  chunkUpload: COM_URL + '/file/chunkUpload',

  uploadFiles: COM_URL + '/file/upfile',
  // downloadFile: OA_URL + '/file/download',
  downloadFile: COM_URL + '/file/download',
  //一键下载
  downloadBatch: COM_URL + '/file/downloadBatch',
  //根据ID批量查询附件
  getFileByIds: BASE_URL + '/commonFile/getByIds',
  //文件删除
  deleteFile: BASE_URL + '/commonFile/deleteFileByUrl',

  // 根据tableName查询当前用户自定义表格记录
  getCommonTableSet: BASE_URL + '/commonTableSet/getOneByTableName',
  // 保存，新增或覆盖
  saveCommonTableSet: BASE_URL + '/commonTableSet/save',
  // 素材库
  materialLab: OA_URL + '/file',
  // 素材库分页查询
  getMaterial: OA_URL + '/file/pageQueryTable',
  // 删除素材
  deleteMaterial: OA_URL + '/file/{id}',
  // onlyoffice预览
  previewOaFile: '/oaportal/oaCommon/commonOaFile/preview',
  // wps预览
  getPreviewLink: COM_URL + '/wps/commonOaFile/getPreviewLink',
  // 获取用户信息 兼容前端登录升级 登录和用户信息分离
  getUserInfoForTech: 'gateway/user/online/getUserInfo',
  // wx获取用户信息
  getWxUserInfo: COM_URL + '/wechatUser/pageQuery',
  // wx同步用户
  syncWxUserInfo: COM_URL + '/wechatUser/sync',
  // WX修改用户
  updateWxUserInfo: COM_URL + '/wechatUser/updateById'
}
