/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-27 08:43:16
 */
const baseUrl = '/oaportal/oaVisit'

export default {
  // 园区设置
  //保存
  saveArea: baseUrl + '/visitArea/save',
  //修改
  updateByIdArea: baseUrl + '/visitArea/updateById',
  //分页列表
  pageQueryArea: baseUrl + '/visitArea/pageQuery',
  //查询
  getOneByIdArea: baseUrl + '/visitArea/getOneById/{id}',
  //删除
  delFlagByIdArea: baseUrl + '/visitArea/delFlagById/{id}',
  //受访单位列表:传分页&&名称模糊查询
  unitListPage: baseUrl + '/visitArea/unitListPage',
  //根据受访单位查询访问区域:传分页和单位unitId
  areaListPage: baseUrl + '/visitArea/areaListPage',
  //来访申请
  //查询
  getOneByIdApply: baseUrl + '/visitApply/getOneById/{id}',
  //分页列表
  pageQueryApply: baseUrl + '/visitApply/pageQuery',
  //保存
  saveApply: baseUrl + '/visitApply/save',
  //修改
  updateByIdApply: baseUrl + '/visitApply/updateById',
  //撤回
  withdrawnApply: baseUrl + '/visitApply/withdrawn/{id}',
  //删除
  delFlagByIdApply: baseUrl + '/visitApply/delFlagById/{id}',
  //申请记录
  //分页列表
  historyPageQuery: baseUrl + '/visitApply/historyPageQuery',
  //申请记录导出
  historyExport: baseUrl + '/visitApply/historyExport',
  //校验
  validateApply: baseUrl + '/visitApply/validateApply',

  //核验记录
  //分页列表
  checkPageQuery: baseUrl + '/visitCheckRecord/pageQuery',
  //申请记录导出
  checkExport: baseUrl + '/visitCheckRecord/export',
  //来访审批
  //分页列表
  APPageQuery: baseUrl + '/visitApproveRecord/pageQuery',
  //来访申请-审批
  //分页列表
  VApageQuery: baseUrl + '/visitApprove/pageQuery',
  //审批
  process: baseUrl + '/visitApprove/process',
  //审批详情
  VAgetOneById: baseUrl + '/visitApprove/getOneById/{id}',
  //批量审批
  processBatch: baseUrl + '/visitApprove/processBatch'
}
