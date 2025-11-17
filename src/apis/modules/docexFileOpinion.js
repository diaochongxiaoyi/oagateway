/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-04-07 09:24:08
 */
const baseUrl = '/oaportal/oaEmail'

export default {
  //最新意见管理
  getAdminReplys: baseUrl + '/docexFileOpinion/getAdminReplys',
  //最新意见
  getLateReplys: baseUrl + '/docexFileOpinion/getLateReplys',
  //处理人意见列表
  getReplyList: baseUrl + '/docexFileOpinion/getReplyList',
  //处理人意见列表
  getAdminReplyList: baseUrl + '/docexFileOpinion/getAdminReplyList',
  //撤回回复
  revocation: baseUrl + '/docexFileOpinion/revocation',
  //提交意见反馈
  save: baseUrl + '/docexFileOpinion/save',
  //导出
  export: baseUrl + '/docexFileOpinion/export'
}
