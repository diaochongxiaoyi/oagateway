import { systemNameListCache } from '@jxcc/tr-plugin-api'
import { trRequestCacheGet } from '@jxcc/tr-plugin-request'
import flowDictAPI from '@/apis/modules/flowDict'
import apiManage from '@/apis/modules/apiManage'
import { systemCode } from '@/settings'
const config = vm => {
  const configOption = {
    // 所属系统名称： sysName,sysId
    systemList4Id: {
      label: 'sysName',
      value: 'sysId',
      loadData: async () => {
        const resp = await systemNameListCache()
        return resp.result.map(item => ({ sysCode: item.syscode, sysName: item.sysname, sysId: item.id })) || []
      }
    },
    // 系统状态
    stateList: {
      label: ''
    },
    // 流程委托-状态
    entrustStateList: {
      label: 'dictValue',
      value: 'dictCode',
      loadData: async () => {
        const resp = await trRequestCacheGet(flowDictAPI.getDictDataByType, { dictTypeCode: 'process_entrust_user_state' })
        return resp.result || []
      }
    },
    // 根据sysId拉取该系统的所有的接口
    apiList: {
      label: 'apiName',
      value: 'apiUrl',
      loadData: async () => {
        const resp = await trRequestCacheGet(apiManage.getPage, {
          pageNum: 1,
          pageSize: 999999,
          sysCode: systemCode
        })
        return (resp && resp.result && resp.result.records) || []
      }
    }
  }
  if (!configOption[vm.archivesType]) {
    throw new Error(`archivesType=${vm.archivesType},没有找到对应的档案配置`)
  }
  return configOption[vm.archivesType]
}

export default config
