/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: liuyuxin liuyuxin@jxcc.com
 * @Date: 2023-03-02 10:11:52
 */
const baseUrl = '/gateway/trReport/commonReport'
// const baseUrl = '/commonReport'
export default {
  // 预览报表
  previewLoadData: baseUrl + '/html/loadData?_u=code:{reportCode}&_i={page}{customParameters}',
  // 导出pdf报表
  downloadPDF: baseUrl + '/pdf',
  // 导出word报表
  downloadWORD: baseUrl + '/word',
  // 导出excel报表
  downloadEXCEL: baseUrl + '/excel/paging',
  // 分页分sheet导出excel报表
  downloadEXCELSheet: baseUrl + '/excel/sheet',
  // 打印
  loadPrintPages: baseUrl + '/html/loadPrintPages?_u=code:{reportCode}{customParameters}',
  loadPagePaper: baseUrl + '/html/loadPagePaper'
}
