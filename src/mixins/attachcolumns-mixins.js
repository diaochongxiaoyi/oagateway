import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { treeFind } from '@/utils/tree-utils'
const BASE_URL2 = '/gateway/user'
const BASE_URL3 = '/gateway/api'
const apis = {
  // 当前用户信息 当前用户主职位  当前用户主职位部门 当前用户的业务实体
  getUserOrgDept: BASE_URL2 + '/user/getUserOrgDept',
  // 组织查询基础接口 用于部门回显
  organizationPageList: BASE_URL2 + '/org/getorgList',
  organizationList: BASE_URL2 + '/org/getList',
  // 职位列表查询  用于用户职位回显
  positionListByIds: BASE_URL2 + '/position/listByIds',
  // 用户列表 用户回显
  userList: BASE_URL2 + '/user/list'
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
function getUserOrgDept() {
  return trRequestGet(apis.getUserOrgDept)
}

function organizationPageList(idBus = []) {
  return trRequestGet(apis.organizationPageList, { id_bus: idBus.join(',') })
}

function organizationList(id) {
  return trRequestGet(apis.organizationList, { id: id.join(',') })
}
function positionListByIds(ids) {
  return trRequestGet(apis.positionListByIds, { ids: ids.join(',') })
}

function userList(idBus) {
  return trRequestGet(apis.userList, { id_bus: idBus.join(',') })
}

export default {
  methods: {
    /**
     * @description 查询人员
     * */
    async _fetchUserNameById(id) {
      const resp = await userList([id])
      if (resp && resp.result) {
        return resp.result.records[0]?.name ?? ''
      }
    },
    /**
     *@description 查询职位
     */
    async _fetchPositionNameById(id) {
      const resp = await positionListByIds([id])
      if (resp && resp.result) {
        return resp.result[0]?.positionName
      }
    },
    /**
     * @description 查询组织
     */
    async _fetchOrgNameById(id) {
      const resp = await organizationPageList([id])
      if (resp && resp.result) {
        return resp.result.records[0]?.sdisplaynameL2
      }
    },
    async _fetchThisOrgNameById(id) {
      const resp = await organizationList([id])
      if (resp && resp.result) {
        return resp.result[0]?.sdisplaynameL2
      }
    },
    /**
     * @description 处理人员，职位，组织类型的名称
     * @param {object} formData 当前的表单数据
     * @param {Array} formColumns 表单的字段
     * @returns {object} attachcolumnMap
     */
    async _getUserPositionOrgAttachColumnsData(formData, formColumns = []) {
      const attachColumnMap = {}
      //  获取操作函数
      const getUserPositionOrgTypeFunc = type =>
        [
          { type: 'user', func: '_fetchUserNameById' }, // 人员选择
          { type: 'organization', func: '_fetchOrgNameById' }, // 组织选择
          { type: 'position', func: '_fetchPositionNameById' } // 职位选择
          // 'current-user', // 当前用户
          // 'current-position', // 当前职位
          // 'current-organization' // 当前部门
        ].find(item => type.includes(item.type))?.func

      const promises = []
      //收集请求
      treeFind(this.pageSchema?.schemas, (node, index, arr, parent) => {
        const curVal = formData[node.fieldCode]
        const funcName = getUserPositionOrgTypeFunc(node.type)
        if (funcName) {
          const targetAttachColumnObj = formColumns.find(i => i.fieldCode === node.fieldCode)?.attachColumn ?? {}
          const attachFieldCode = targetAttachColumnObj?.fieldCode
          if (attachFieldCode && curVal) {
            promises.push(
              this[funcName](curVal).then(result => {
                attachColumnMap[attachFieldCode] = result
              })
            )
          }
        }
      })
      // 等待所有的请求执行完毕
      await Promise.all(promises)
      return attachColumnMap
    },

    /**
     * @description 下拉，多选，单选择等配置了接口获取options的
     */
    async _getInterfaceData(schema) {
      const id = schema.componentProps.apiId
      const apiLabelKey = schema.componentProps.apiLabelKey
      const apiValueKey = schema.componentProps.apiValueKey
      if (id && apiLabelKey && apiValueKey) {
        const res = await trRequestPost('/oaportal/oaCommon/internal/post', { id, sysCode: 'workFlowSystem' })
        if (res && res.result) {
          const list = res.result?.content ?? []
          if (Array.isArray(list)) {
            return list.map(it => {
              return {
                label: it[apiLabelKey],
                value: it[apiValueKey]
              }
            })
          } else {
            return schema.componentProps.options
          }
        }
      } else {
        return schema.componentProps.options
      }
    },
    /**
     * @description 根据filedCode定位目标schema
     */
    _findSchemaByFieldCode(schemas, fieldCode) {
      let targetSchema = null
      const schema = treeFind(schemas, (node, index, arr, parent) => {
        if (node.fieldCode == fieldCode) {
          targetSchema = node
        }
      })
      return targetSchema
    },
    /**
     * @description 获取下拉，单选，多选,级联的attachColumns的值label值，并返回
     * @param {object} formData
     * @param {Array} formColumns
     * @return {object}
     * */
    async _getOptionsAttchColumnsData(formData, formColumns = [], schemas) {
      const isAttachColumnsType = type => ['select', 'radio', 'checkbox', 'cascade'].includes(type)
      const resultPromises = formColumns
        .filter(columnInfo => isAttachColumnsType(columnInfo.type))
        .map(async columnInfo => {
          const targetSchema = this._findSchemaByFieldCode(schemas, columnInfo.fieldCode)
          const options = await this._getInterfaceData(targetSchema)
          if (columnInfo.attachColumn) {
            return {
              fieldCode: columnInfo.fieldCode,
              type: columnInfo.type,
              attachColumnsFieldCode: columnInfo.attachColumn.fieldCode,
              optionList: options
            }
          }
          return null
        })

      const result = (await Promise.all(resultPromises)).filter(Boolean)

      const attachColumnMap = result.reduce((map, re) => {
        const curVal = formData[re.fieldCode]
        if (curVal) {
          if (re.type === 'cascade') {
            const valPath = this.findLabelsByValuePathForCascader(re.optionList, curVal)
            if (valPath) {
              map[re.attachColumnsFieldCode] = valPath
            }
          } else {
            const optionList = re.optionList || []
            const targetLabelList = optionList.filter(option => curVal.includes(option.value)).map(option => option.label)
            const targetLabel = targetLabelList.join(',') // Handle multi-select types
            map[re.attachColumnsFieldCode] = targetLabel
          }
        }
        return map
      }, {})
      return attachColumnMap
    },

    /**
     * @description 解析级联选择的labels
     * @param {string} data 对应的选项
     * @param {string} valuePath 用逗号分隔:val1,val2
     * @returns {string|null} labels
     * */
    findLabelsByValuePathForCascader(data = [], valuePath) {
      const values = valuePath.split(',')
      let currentLevel = data
      const labels = []

      for (const value of values) {
        console.log('currentLevel = ', currentLevel)
        const item = currentLevel.find(node => node.value === value)
        if (!item) {
          return null // Value not found
        }
        labels.push(item.label)
        currentLevel = item.children || []
      }

      return labels.join(',')
    }
  }
}
