/*
 * @Descripttion: 基础平添相关接口
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-09 14:28:11
 */
import { trRequestGet } from '@jxcc/tr-plugin-request'
const BASE_URL = '/gateway/user'
const apis = {
  // 当前用户信息 当前用户主职位  当前用户主职位部门 当前用户的业务实体
  getUserOrgDept: BASE_URL + '/user/getUserOrgDept',
  // 组织查询基础接口 用于部门回显
  organizationPageList: BASE_URL + '/org/getorgList',
  // 职位列表查询  用于用户职位回显
  positionListByIds: BASE_URL + '/position/listByIds',
  // 用户列表 用户回显
  userList: BASE_URL + '/user/list'
}
/**
 * 当前用户信息 当前用户主职位  当前用户主职位部门 当前用户的业务实体
 * @returns
 * 主职位对应的部门
 * deptId: 4645,
 * deptName: '江铜集团_铜锐公司_项目实施部',
 * 业务实体
 * orgId: 1,
 * orgName: '江铜集团',
 * 主职位
 * positionId: 14386,
 * positionName: '研发工程师',
 * 当前系统code
 * sysCode: 'workFlowSystem',
 * 用户信息
 * userCode: '00052700',
 * userId: 24574,
 * userName: '李恒'
 */
export function getUserOrgDept() {
  return trRequestGet(apis.getUserOrgDept)
}

export function organizationPageList(idBus = []) {
  return trRequestGet(apis.organizationPageList, { id_bus: idBus.join(',') })
}

export function positionListByIds(ids) {
  return trRequestGet(apis.positionListByIds, { ids: ids.join(',') })
}

export function userList(idBus) {
  return trRequestGet(apis.userList, { id_bus: idBus.join(',') })
}
