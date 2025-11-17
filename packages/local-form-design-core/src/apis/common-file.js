/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2023-11-16 10:23:01
 */
/**
 * 通用文件上传接口，用于以下组件：
 * 1.文件上传
 * 2.视频上传
 * 3.图片上传
 */
const BASE_URL = '/formgateway/baseplatformForm'

export default {
  // 文件上传
  postUploadFile: BASE_URL + '/formFile/upFile',
  // 批量文件上传
  postUploadFiles: BASE_URL + '/formFile/uploadFiles',
  // 删除文件
  deleteFile: BASE_URL + '/formFile/deleteFileByUrl',
  // 下载文件
  postDownloadFile: BASE_URL + '/formFile/download'
}
