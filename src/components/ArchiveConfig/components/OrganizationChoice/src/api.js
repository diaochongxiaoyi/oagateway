/*
 * @Descripttion: 基础平添职位选择组件 需要的API声明
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-01-02 15:18:23
 */
import { trRequestCacheGet } from '@jxcc/tr-plugin-request'
const baseUrl = '/gateway/user'
const apis = {
  // 职位列表查询 分页
  positionList: baseUrl + '/position/list',
  // 根据职位id集合查询职位信息
  positionListByIds: baseUrl + '/position/listByIds',
  // 组织查询基础接口
  organizationPageList: baseUrl + '/org/getorgList',
  //根据组织类型查询组织树根节点,
  // organizationRootByOrgType: baseUrl + '/org/getOrganListMulOrgan',
  // 组织树数据全量查询  org/organList?organType=administrative_organ&idList=1&isALL=true
  organizationRootByOrgType: baseUrl + '/org/organList',
  // 基础平台的字典查询
  getDict: '/gateway/user/commonDictData/pageQuery',
  //查询系统已分配组织类型
  systemOrgType: baseUrl + '/systemname/getSystemOrganType'
}

export default apis

/**
 * 组织树数据全量查询  org/organList?organType=administrative_organ&idList=1&isALL=true
 * @param {*} organType 组织类型 非必填  请求头也没有则默认行政组织
 * @param {*} idList id集合 非必填 不填 默认当前人在当前系统下的业务实体对应的组织
 * @param {*} isAll isAll: true则查询当前组织类型下的所有组织  false 则默认查当前组织类型下自己拥有的组织
 * @returns
 */
export const organizationRootByOrgType = (organType, idList, isAll) => {
  return trRequestCacheGet(apis.organizationRootByOrgType, { organType, idList, isAll })
}
