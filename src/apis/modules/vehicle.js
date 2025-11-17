/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-07-16 08:03:32
 */
const baseUrl = '/oaportal/oaVehicle'

export default {
  //司机
  //司机操作日志查询
  driverLogPageQuery: baseUrl + '/vehicleDriverInfo/pageQueryLog',
  // 司机信息删除
  deleteDriverInfo: baseUrl + '/vehicleDriverInfo/delete/{id}',
  // 司机信息导出
  exportDriverInfo: baseUrl + '/vehicleDriverInfo/exportDriverInfo',
  // 司机详情查询
  queryById: baseUrl + '/vehicleDriverInfo/get/{id}',
  // 司机列表查询
  vehicleList: baseUrl + '/vehicleDriverInfo/list',
  // 分页查询司机信息
  pageQuery: baseUrl + '/vehicleDriverInfo/pageQuery',
  // 保存或更新司机信息
  saveOrUpdate: baseUrl + '/vehicleDriverInfo/saveOrUpdate',
  // 设置司机状态
  setDriverState: baseUrl + '/vehicleDriverInfo/setDriverState',

  //车辆
  //车辆所属组织
  affiliatedUnit: baseUrl + '/vehicleApply/affiliatedUnit',
  // 车辆信息删除
  deleteVehicleInfo: baseUrl + '/vehicleInfo/delete/{id}',
  // 车辆信息导出
  exportVehicleInfo: baseUrl + '/vehicleInfo/exportVehicleInfo',
  // 车辆详情查询
  getVehicleInfo: baseUrl + '/vehicleInfo/getVehicleInfo/{id}',
  // 车辆列表日志查询
  vehiclePageQueryLog: baseUrl + '/vehicleInfo/pageQueryLog',
  // 分页查询车辆信息
  vehiclePageQuery: baseUrl + '/vehicleInfo/pageQuery',
  // 保存或更新车辆信息
  vehicleSaveOrUpdate: baseUrl + '/vehicleInfo/saveOrUpdate',
  // 设置车辆状态
  setVehicleState: baseUrl + '/vehicleInfo/setVehicleState',

  //维保信息
  //  维保信息删除
  deleteMaintainInfo: baseUrl + '/vehicleMaintenanceInfo/delete/{id}',
  //   // 维保信息导出
  exportMaintainInfo: baseUrl + '/vehicleMaintenanceInfo/exportVehicleMaintenanceInfo',
  // 维保详情查询
  getMaintainInfo: baseUrl + '/vehicleMaintenanceInfo/get/{id}',
  // 维保列表查询
  maintainList: baseUrl + '/vehicleMaintenanceInfo/pageQuery',
  // 分页查询维保信息日志
  maintainPageQueryLog: baseUrl + '/vehicleMaintenanceInfo/pageQueryLog',
  // 保存或更新维保信息
  maintainSaveOrUpdate: baseUrl + '/vehicleMaintenanceInfo/saveOrUpdate',

  //用车申请
  //审批
  vehicleApplyAudit: baseUrl + '/vehicleApply/audit',
  // 用车申请删除
  deleteApply: baseUrl + '/vehicleApply/delete/{id}',
  // 根据ID查询记录
  getApplyInfo: baseUrl + '/vehicleApply/get/{id}',
  // 流程操作
  operate: baseUrl + '/vehicleApply/operate',
  // 用车申请列表查询
  pageQueryApply: baseUrl + '/vehicleApply/pageQuery',
  // 保存或更新用车申请
  saveOrUpdateApply: baseUrl + '/vehicleApply/saveOrUpdate',
  // 用车申请提交
  submitApply: baseUrl + '/vehicleApply/saveOrUpdateThenSubmit',
  //作废
  setInvalidApply: baseUrl + '/vehicleApply/setInvalid/{id}',
  //撤回
  setWithdrawApply: baseUrl + '/vehicleApply/setWithdraw/{id}',

  //用车审批
  // 用车审批导出
  exportApproval: baseUrl + '/vehicleApproval/exportApproval',
  // 分页查询
  pageQueryApproval: baseUrl + '/vehicleApproval/pageQuery',

  //车辆分配
  //导出
  exportVehicleAssign: baseUrl + '/vehicleAssign/export',
  // 车辆分配保存
  saveVehicleAssign: baseUrl + '/vehicleAssign/save',
  // 车辆分配分页查询出车
  pageQueryVehicle: baseUrl + '/vehicleAssign/pageQuery',
  // 车辆分配分页查询
  pageQueryVehicleAssign: baseUrl + '/vehicleAssign/pageQueryAssign',
  // 车辆分配操作日志
  pageQueryVehicleAssignLog: baseUrl + '/vehicleAssign/pageLogQuery',
  // 车辆分配x详情查询
  getVehicleAssign: baseUrl + '/vehicleAssign/getOneApplyId/{applyId}',
  //统计分析页面
  statisticsList: baseUrl + '/statistics/list',
  //维保数据统计
  maintenanceList: baseUrl + '/statistics/maintenanceList'
}
