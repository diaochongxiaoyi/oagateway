/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:48:26
 */
const BASE_URL = '/oaportal/oaNews'
export default {
  // 新闻栏目分页
  newCloumnPage: BASE_URL + '/column/pageQuery',
  // 新闻栏目批量删除
  newCloumnDelMul: BASE_URL + '/column/delFlagBatch',
  // 新闻栏目删除
  newCloumnDel: BASE_URL + '/column/delFlagById/{id}',
  // 新闻栏目删除
  newCloumnDisable: BASE_URL + '/column/disable/{id}',
  // 新闻栏目启用
  newCloumnEnable: BASE_URL + '/column/enable/{id}',
  // 新闻栏目详情
  newCloumnDetali: BASE_URL + '/column/getOneById/{id}',
  // 新闻栏目新增
  newCloumnSave: BASE_URL + '/column/save',
  // 新闻栏目修改
  newCloumnUpdate: BASE_URL + '/column/updateById',
  // 新闻栏目流程节点处理
  newCloumnTask: BASE_URL + '/column/processTask',

  //新闻专题栏目分页
  newTopicPage: BASE_URL + '/topic/pageQuery',
  //新闻专题栏目保存
  newTopicSave: BASE_URL + '/topic/save',
  //新闻专题栏目修改
  newTopicEdit: BASE_URL + '/topic/updateById',
  //新闻专题栏目查询
  newTopicQuery: BASE_URL + '/topic/getOneById/{id}',
  //新闻专题栏目删除
  newTopicDel: BASE_URL + '/topic/delFlagById/{id}',
  // 新闻专题栏目停用
  newTopicDisable: BASE_URL + '/topic/disable/{id}',
  // 新闻专题栏目启用
  newTopicEnable: BASE_URL + '/topic/enable/{id}',
  //新闻信息-批量删除
  newMsgdelFlagBatch: BASE_URL + '/news/delFlagBatch',
  //新闻信息-发布到官网
  newMsgPublishCms: BASE_URL + '/news/publishCms/{id}',
  //新闻信息-删除
  newMsgDel: BASE_URL + '/news/delFlagById/{id}',
  //新闻信息-详情
  newMsgDetail: BASE_URL + '/news/getOneById/{id}',
  //新闻信息-详情带上下条
  newMsgDetailSX: BASE_URL + '/news/getOneByOrder',
  //新闻信息-分页
  newMsgList: BASE_URL + '/news/pageQuery',
  //新闻信息-保存
  newMsgSave: BASE_URL + '/news/save',
  //新闻信息-修改
  newMsgUpdate: BASE_URL + '/news/updateById',
  //新闻信息-列表发布
  newMsgPublish: BASE_URL + '/news/publish/{id}',
  //新闻信息-编辑发布
  newMsgSubmit: BASE_URL + '/news/submit',
  //新闻信息-列表取回
  newMsgWithdraw: BASE_URL + '/news/withdraw/{id}',
  //新闻信息-可选新闻栏目
  newMsgColums: BASE_URL + '/news/getColumns',
  //新闻信息-可选新闻专题
  newMsgTopics: BASE_URL + '/news/getTopics',
  //新闻信息-可选新闻专题
  newMsgoffline: BASE_URL + '/news/offline/{id}',
  //新闻信息-阅读+1
  newMsgRead: BASE_URL + '/news/read/{id}',

  //新闻管理-分页
  newAdminPage: BASE_URL + '/newsAdmin/pageQuery',
  //新闻管理-操作日志
  newAdminLog: BASE_URL + '/operateLog/pageQueryAdmin',
  //新闻管理-带出上下条
  newAdminOther: BASE_URL + '/newsAdmin/getOneByOrder',
  //新闻管理-批量删除
  newAdminDel: BASE_URL + '/newsAdmin/delFlagById/{id}',
  //新闻管理-批量删除
  newAdminDelBatch: BASE_URL + '/newsAdmin/delFlagBatch',
  //新闻管理-根据ID查询记录
  newAdminDetail: BASE_URL + '/newsAdmin/getOneById/{id}',
  //新闻管理-取消头条
  newAdmincancelTT: BASE_URL + '/newsAdmin/headline/cancel/{id}',
  //新闻管理-头条
  newAdminTT: BASE_URL + '/newsAdmin/headline/{id}',
  //新闻管理-取消头条
  newAdmincancelZD: BASE_URL + '/newsAdmin/top/cancel/{id}',
  //新闻管理-取消头条
  newAdminZD: BASE_URL + '/newsAdmin/top/{id}',
  //新闻管理-取消头条
  newAdmincancelZT: BASE_URL + '/newsAdmin/recommend/cancel/{id}',
  //新闻管理-取消头条
  newAdminZT: BASE_URL + '/newsAdmin/recommend/{id}',

  //新闻管理-新闻阅读
  newLogPage: BASE_URL + '/readLog/pageQuery',

  //新闻管理-横幅图管理-批量删除
  newBannerDelBat: BASE_URL + '/banner/delFlagBatch',
  //新闻管理-横幅图管理-删除
  newBannerDel: BASE_URL + '/banner/delFlagById/{id}',
  //新闻管理-横幅图管理-详情
  newBannerDetail: BASE_URL + '/banner/getOneById/{id}',
  //新闻管理-横幅图管理-分页
  newBannerPage: BASE_URL + '/banner/pageQuery',
  //新闻管理-横幅图管理-保存
  newBannerSave: BASE_URL + '/banner/save',
  //新闻管理-横幅图管理-修改
  newBannerEdit: BASE_URL + '/banner/updateById',

  //轮播图管理
  newEditCarouse: BASE_URL + '/swiperConfig',

  //轮播图管理
  newApproveList: BASE_URL + '/operateLog/pageQuery',

  //新闻管理-新闻审批-详情
  newProcessDetail: BASE_URL + '/process/getOneById/{id}',
  //新闻管理-新闻审批-分页
  newProcessList: BASE_URL + '/process/pageQuery',
  //新闻管理-新闻审批-流程
  newProcessTask: BASE_URL + '/process/processTask',
  //新闻管理-新闻审批-审批记录
  newProcessRecords: BASE_URL + '/process/records',
  //新闻管理-新闻审批-修改
  newProcessEdit: BASE_URL + '/process/updateById',
  //新闻管理-新闻审批-历史版本
  newProcessVersion: BASE_URL + '/process/version/{id}',

  //新闻统计-分页
  newCountList: BASE_URL + '/count/pageQuery',
  //新闻统计-导出
  newCountExport: BASE_URL + '/count/export',
  //新闻主页-可选新闻栏目
  newhomeColumns: BASE_URL + '/homePage/getColumns',
  //新闻主页
  newhomePage: BASE_URL + '/homePage',
  //新闻主页-新闻搜索
  newhomeQuery: BASE_URL + '/homePage/query',
  //新闻主页-阅读数加1
  newhomeRead: BASE_URL + '/homePage/read/{id}',
  //新闻主页-推荐新闻
  newhomeRecommend: BASE_URL + '/homePage/recommend/news',
  //新闻主页-专题列表
  newhomeTopic: BASE_URL + '/homePage/topic/all',
  //新闻主页-推荐专题
  newhomeRecommendTopic: BASE_URL + '/homePage/recommend/topic',
  //新闻主页-专题详情及新闻
  newhomeTopicDetail: BASE_URL + '/homePage/topic/{id}',
  //新闻主页-已发布新闻
  newhomeAllNews: BASE_URL + '/homePage/news',
  //新闻主页-所有栏目
  newhomeAllColumns: BASE_URL + '/portal/columns',
  //新闻主页-所有专题
  newhomeAlltTopics: BASE_URL + '/portal/topics',
  //新闻主页-分页
  newhomeAlltPageQuery: BASE_URL + '/portal/pageQuery',
  //用户当前组织层级
  getUserUnitList: BASE_URL + '/newsAdmin/getUserUnitList',

  //新闻统计-组织层级新闻数量
  newCountUnitAmountList: BASE_URL + '/count/unitAmountList',
  //新闻统计-组织层级新闻数量-导出
  newCountUnitAmountListExport: BASE_URL + '/count/unitAmountList/export',
  //新闻统计-组织层级新闻数量-总数量
  newCountUnitAmountTotalList: BASE_URL + '/count/unitAmountTotalList',
  //新闻统计-组织层级新闻数量-总数量-导出
  newCountUnitAmountTotalListExport: BASE_URL + '/count/unitAmountTotalList/export',
  //新闻统计-用户层级新闻数量
  newCountUserAmountList: BASE_URL + '/count/userAmountList',
  //新闻统计-用户层级新闻数量-导出
  newCountUserAmountListExport: BASE_URL + '/count/userAmountList/export',
  //新闻统计-用户层级新闻数量-总数量
  newCountUserAmountTotalList: BASE_URL + '/count/userAmountTotalList',
  //新闻统计-用户层级新闻数量-总数量-导出
  newCountUserAmountTotalListExport: BASE_URL + '/count/userAmountTotalList/export'
}
