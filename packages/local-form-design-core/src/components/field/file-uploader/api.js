/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-07-17 17:23:13
 */
/**
 * 通用文件上传接口，用于以下组件：
 * 1.文件上传
 * 2.视频上传
 * 3.图片上传
 */
const BASE_URL = '/formgateway/baseplatformForm'
const OA_PORTAL_GATE = '/oaportal'

const formFile = {
  // 文件上传
  postUploadFile: BASE_URL + '/formFile/upFile',
  // 批量文件上传
  postUploadFiles: BASE_URL + '/formFile/uploadFiles',
  // 删除文件
  deleteFile: BASE_URL + '/formFile/deleteFileByUrl',
  // 下载文件
  postDownloadFile: BASE_URL + '/formFile/download',
  // 获取预览文件的配置
  getOperateFile: OA_PORTAL_GATE + '/oaCommon/commonOaFile/preview'
}

// TOOD：适配OA的文件上传，预览
const oaFiles = {
  // 文件上传
  postUploadFile: OA_PORTAL_GATE + '/oaCommon/file/upfile',
  // 文件删除
  deleteFile: OA_PORTAL_GATE + '/oaCommon/file/{id}',
  // 文件下载
  postDownloadFile: OA_PORTAL_GATE + '/oaCommon/file/download',
  // 获取预览文件的配置
  getOperateFile: OA_PORTAL_GATE + '/oaCommon/commonOaFile/preview',
  // wps预览
  getPreviewLink: OA_PORTAL_GATE + '/oaCommon/wps/commonOaFile/getPreviewLink'
}

export default oaFiles
