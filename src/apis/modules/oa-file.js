/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: GuangyuanTang 254202042@qq.com
 * @Date: 2024-02-05 14:05:22
 */
const OA_PORTAL_GATE = '/oaportal'
const BASE_URL = '/formgateway/baseplatformForm'
export default {
  downloadFile: OA_PORTAL_GATE + '/oaCommon/onlyOffice/downloadFile',
  // 操作文件
  getOperateFile: OA_PORTAL_GATE + '/oaCommon/onlyOffice/edit',
  // 文件上传
  postUploadFile: BASE_URL + '/formFile/upFile',
  // 批量文件上传
  postUploadFiles: BASE_URL + '/formFile/uploadFiles',
  // 删除文件
  deleteFile: BASE_URL + '/formFile/deleteFileByUrl',
  // 下载文件
  postDownloadFile: BASE_URL + '/formFile/download',
  // 初始化文件
  initFile: OA_PORTAL_GATE + '/oaCommon/commonOaFile/initFile',
  // 更新文件相关信息 带ID的
  updateFile: OA_PORTAL_GATE + '/oaCommon/commonOaFile/save',
  // 根据文件ID查询文件信息
  getFileById: OA_PORTAL_GATE + '/oaCommon/commonOaFile/get/{id}',
  // 套红
  postSetRed: OA_PORTAL_GATE + '/oaCommon/commonOaFile/addRedHeader',
  // 取消套红
  postClearRed: OA_PORTAL_GATE + '/oaCommon/commonOaFile/removeRedHeader/{id}',
  // 清稿
  postClearDraft: OA_PORTAL_GATE + '/oaCommon/commonOaFile/clearDraft/{id}',
  // 获取节点文档版本
  getOAFileHistory: OA_PORTAL_GATE + '/oaCommon/commonOaFile/listHistory/{businessId}',
  // 获取当前节点的操作文档
  postCurrentOaFile: OA_PORTAL_GATE + '/oaCommon/commonOaFile/getFileOnNodeForCurrentUser',
  // 预览文件
  getPreviewOaFile: OA_PORTAL_GATE + '/oaCommon/commonOaFile/getLastedFile/{businessId}',
  // 根据fileUrl预览文件
  getPreviewFileByFileUrl: OA_PORTAL_GATE + '/oaCommon/commonOaFile/preview',
  // 从模板中初始化正文
  getInitFileByTempFileURL: OA_PORTAL_GATE + '/oaCommon/commonOaFile/initFileByTemplate',
  // 根据文件ID查询文件最新信息
  getLastedFileById: OA_PORTAL_GATE + '/oaCommon/commonOaFile/get/{id}',

  removeFile: OA_PORTAL_GATE + '/oaCommon/commonOaFile/deleteById/{id}',

  //wps
  onlymodelPrintByFormParam: OA_PORTAL_GATE + '/oaCommon/commonOaFile/modelPrintByFormParam',
  //onlyOffice
  wpsmodelPrintByFormParam: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/modelPrintByFormParam'
}
