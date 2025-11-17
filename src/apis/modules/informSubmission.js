const baseUrl = '/oaportal/oaManage'

export default {
  //trip
  //我填报的出差请假查询
  filingTripPageQuery: baseUrl + '/filing/leave/pageQuery',
  //报送给我的出差请假查询
  receivedTripPageQuery: baseUrl + '/filing/leave/pageQuery/received',
  //出差新增
  tripSave: baseUrl + '/filing/leave/save',
  //出差修改
  tripUpdateById: baseUrl + '/filing/leave/updateById',
  //id查询出差请假记录
  getTripById: baseUrl + '/filing/leave/getOneById/{id}',
  //取消出差请假记录
  cancelTripById: baseUrl + '/filing/leave/cancel/{id}',
  //出差请假填报导出
  tripSubmitExport: baseUrl + '/filing/leave/export',
  //出差请假报送导出
  tripReceiveExport: baseUrl + '/filing/leave/export/received',
  //出差报送给我的转发
  tripReceiveRelay: baseUrl + '/filing/leave/relay',
  //出差上次报送的对象
  tripLastReceiver: baseUrl + '/filing/leave/lastReceiver',

  //duty
  //我填报的值班查询
  filingDutyPageQuery: baseUrl + '/filing/duty/pageQuery',
  //报送给我的值班查询
  receivedDutyPageQuery: baseUrl + '/filing/duty/pageQuery/received',
  //值班新增
  dutySave: baseUrl + '/filing/duty/save',
  //值班修改
  dutyUpdateById: baseUrl + '/filing/duty/updateById',
  //id查询值班记录
  getDutyById: baseUrl + '/filing/duty/getOneById/{id}',
  //值班报送给我的转发
  dutyReceiveRelay: baseUrl + '/filing/duty/relay',
  //值班表导出
  dutyExport: baseUrl + '/filing/duty/export/{id}',
  //取消值班记录
  cancelDutyById: baseUrl + '/filing/duty/cancel/{id}',
  //值班上次报送的对象
  dutyLastReceiver: baseUrl + '/filing/duty/lastReceiver'
}
