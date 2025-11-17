/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-07-16 08:03:32
 */
const baseUrl = '/oaportal/oaSurvey'

export default {
  // 问卷分页查询
  surveyPageQuery: baseUrl + '/survey/pageQuery',
  // 新增或修改
  saveSurvey: baseUrl + '/survey/save',

  // 问卷详情
  getInfo: baseUrl + '/survey/info/{id}',
  // 启用问卷
  enable: baseUrl + '/survey/enable/{id}',
  // 禁用问卷
  disable: baseUrl + '/survey/disable/{id}',
  // 列表发布问卷
  publish: baseUrl + '/survey/publish/{id}',
  // 编辑发布
  submit: baseUrl + '/survey/submit',
  // 删除问卷
  delete: baseUrl + '/survey/delFlagById/{id}',
  // 彻底删除
  remove: baseUrl + '/survey/removeById/{id}',
  // 获取统计数据
  analysis: baseUrl + '/survey/analysis',
  // 答题记录
  paperList: baseUrl + '/survey/paper',
  // 答题记录导出
  paperExport: baseUrl + '/survey/paper/export',
  // 填报详情
  paperInfo: baseUrl + '/survey/paper/info/{id}',
  // 问卷作答情况
  answerInfo: baseUrl + '/survey/answerInfo/{id}',
  // 问卷配置
  config: baseUrl + '/survey/config',
  // 查看未提交人员
  unanswered: baseUrl + '/survey/user/unanswered',
  // 有答卷的考试分页查找
  answered: baseUrl + '/survey/answered',
  // [未提交人员]-导出
  unansweredExport: baseUrl + '/survey/user/unanswered/export',

  // 测评反馈分页查询
  feedbackPageQuery: baseUrl + '/survey/feedback/pageQuery',
  //保存整改反馈
  feedbackSave: baseUrl + '/survey/feedback',
  //查看整改反馈
  feedbackView: baseUrl + '/survey/feedback/{id}',

  //清空回收站
  cleanUp: baseUrl + '/survey/cleanUp',
  //彻底删除
  removeById: baseUrl + '/survey/removeById/{id}',
  //清空数据
  cleanData: baseUrl + '/survey/cleanData/{id}',
  // 我的问卷
  surveySelf: baseUrl + '/survey/myself',
  // 填报记录
  paperSelf: baseUrl + '/survey/paper/myself',
  // 问卷填报
  fill: baseUrl + '/survey/fill',
  // app问卷详情
  appInfo: baseUrl + '/survey/app/info/{id}'
}
