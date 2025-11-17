/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-12-03 08:22:47
 */
const OA_PORTAL_GATE = '/oaportal'
const BASE_URL = '/formgateway/baseplatformForm'
export default {
  // 初始化文件
  initFile: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/initFile',
  // 操作文件
  getOperateFile: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/getEditLink',
  // 文件上传
  postUploadFile: BASE_URL + '/formFile/upFile',
  // 从模板中初始化正文
  getInitFileByTempFileURL: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/initFileByTemplate',
  // 获取编辑链接
  getEditLink: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/getEditLink',
  // 获取预览链接
  getPreviewLink: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/getPreviewLink',
  // 套红
  postSetRed: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/addRedHeader',
  // 取消套红
  postClearRed: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/removeRedHeader/{id}',
  // 清稿
  postClearDraft: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/clearDraft/{id}'
}
