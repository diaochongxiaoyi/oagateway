/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-11-08 10:27:32
 */
const baseurl = '/gateway/baseplatformNotice'

export default {
  // 分页列表（title（模糊查询）、taskNo(模糊查询)、发起人名称（模糊查询）、时间期间）
  todoDetail: baseurl + '/noticeTaskTodo',
  // 分页列表（title（模糊查询）、taskNo(模糊查询)、发起人名称（模糊查询）、时间期间）
  doneDetail: baseurl + '/noticeTaskDone',
  // 获取消息列表
  messageDetail: baseurl + '/noticemessage',
  // 获取催办url
  getExpediteUrl: baseurl + '/noticeTask/getWorkflowExpediteUrlAndParams',

  notice: baseurl + '/noticeAnnouncement/pageQueryUser'
}
