import { userListSort, positionListSort, getOrgListSort } from '../apis/user.js'
import { treeFind } from '@jxcc/tr-utils'
import { trRequestPost } from '@jxcc/tr-plugin-request'

/**
 * @description 下拉，多选，单选择等配置了接口获取options的
 */
export const fetchInterfaceData = async (id, hideLoading = false) => {
  return await trRequestPost('/oaportal/oaCommon/internal/post', { id, sysCode: 'workFlowSystem' }, { hideLoading })
}

// 获取选项数据
const getOptionsData = async schema => {
  const id = schema.componentProps.apiId
  const apiLabelKey = schema.componentProps.apiLabelKey
  const apiValueKey = schema.componentProps.apiValueKey
  if (id && apiLabelKey && apiValueKey) {
    const res = await fetchInterfaceData(id)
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
}
/**
 * 字段处理器集合
 * 可以很方便地添加新的处理器
 */
const fieldHandlers = {
  // 日期范围
  'date-range': {
    async process(field, value, context) {
      console.log('date-range ===>', value)
      const { componentProps } = field
      if (value && componentProps.format) {
        const [startTime = '', endTime = ''] = value.split(',')
        const dayJsFormat = componentProps.format.split(' ')
        const format = dayJsFormat[0].toLocaleUpperCase('en-US') + (dayJsFormat.length > 1 ? ' ' + dayJsFormat[1] : '')
        const startTimeStr = startTime ? context.$dayjs(Number(startTime)).format(format) : '_'
        const endTimeStr = endTime ? context.$dayjs(Number(endTime)).format(format) : '_'
        return `${startTimeStr}/${endTimeStr}`
      }
      return value
    }
  },
  // 日期处理
  date: {
    async process(field, value, context) {
      const { componentProps } = field
      if (value && componentProps.format) {
        // 时分格式另外处理
        if (componentProps.format === 'HH:mm') {
          return context.$dayjs(value).format(componentProps.format)
        } else if (componentProps.format === 'yyyy-MM-dd AM/PM') {
          const temp = context.$dayjs(value).format('YYYY-MM-DD HH')
          const strAry = temp.split(' ')
          if (Number(strAry[1]) > 12) {
            return strAry[0] + ' 下午'
          } else {
            return strAry[0] + ' 上午'
          }
        }
        const dayJsFormat = componentProps.format.split(' ')
        const format = dayJsFormat[0].toLocaleUpperCase('en-US') + (dayJsFormat.length > 1 ? ' ' + dayJsFormat[1] : '')
        return context.$dayjs(value).format(format)
      }
      return value
    }
  },

  // 选择器处理
  select: {
    async process(field, value) {
      const options = await getOptionsData(field)
      if (field?.componentProps?.multiple) {
        // 支持多选
        return options
          .filter(i => value.includes(i.value))
          .map(k => k.label)
          .join(',')
      } else {
        const option = options.find(i => i.value === value)
        return option?.label
      }
    }
  },

  // 单选
  radio: {
    async process(field, value, context) {
      const options = await getOptionsData(field)
      const option = options.find(i => i.value === value)
      return option?.label
    }
  },

  // 当前用户处理
  'current-user': {
    async process(field, value) {
      const resp = await userListSort(value)
      return resp?.result[0]?.name
    }
  },

  // 用户选择
  'user-choice': {
    async process(field, value) {
      const resp = await userListSort(value)
      if (field?.componentProps?.multiple) {
        return (
          resp?.result
            ?.map(r => r?.name)
            ?.filter(Boolean)
            ?.join(',') ?? ''
        )
      } else {
        return resp?.result[0]?.name
      }
    }
  },

  // 当前职位处理
  'current-position': {
    async process(field, value) {
      const resp = await positionListSort(value)
      return resp?.result[0]?.name
    }
  },

  // 职位选择
  'position-choice': {
    async process(field, value) {
      const resp = await positionListSort(value)
      if (field?.componentProps?.multiple) {
        return (
          resp?.result
            ?.map(r => r?.name)
            ?.filter(Boolean)
            ?.join(',') ?? ''
        )
      } else {
        return resp?.result[0]?.name
      }
    }
  },

  // 当前组织处理
  'current-organization': {
    async process(field, value) {
      const resp = await getOrgListSort(value)
      return resp?.result[0]?.name
    }
  },

  // 组织选择
  'organization-choice': {
    async process(field, value) {
      const resp = await getOrgListSort(value)
      if (field?.componentProps?.multiple) {
        const orgNams =
          resp?.result
            ?.map(r => r?.name)
            ?.filter(Boolean)
            ?.join(',') ?? ''
        console.log('orgNames ===>', orgNams)
        return orgNams
      } else {
        const orgName = resp?.result[0]?.name
        console.log('orgName ===>', orgName)
        return orgName
      }
    }
  }
}

/**
 * 处理字段数据
 * @param {Object} field 字段配置
 * @param {*} value 字段值
 * @param {Object} context 上下文
 * @returns {Promise} 处理结果
 */
const fetchFieldData = async (field, value, context) => {
  const { type } = field
  const handler = fieldHandlers[type]

  try {
    if (handler) {
      return await handler.process(field, value, context)
    }
    // 默认处理：直接返回原值
    return value
  } catch (error) {
    console.error(`Error processing field fieldCode = ${field.filedCode} filedName = ${field.fieldName}:`, error)
    return value
  }
}

/**
 * 获取翻译后的formData
 * @param {Array} schemas 字段schema配置
 * @param {Object} formData 表单数据
 * @param {Array} fieldCodes 需要翻译的字段
 * */
export const getTranslatedFormData = async (schemas, formData, fieldCodes = [], context) => {
  console.log('getTranslatedFormData ===>', schemas, formData, fieldCodes)
  if (!schemas?.length || !formData) {
    return {}
  }

  const resultMap = new Map()

  // 使用treeFind收集所有需要处理的字段
  treeFind(schemas, field => {
    if (fieldCodes.includes(field.fieldCode)) {
      const value = formData[field.fieldCode] // 值
      if (value === 0) {
        resultMap.set(
          field.fieldCode,
          fetchFieldData(field, value, context) // 传入this作为上下文
        )
      }
      value &&
        resultMap.set(
          field.fieldCode,
          fetchFieldData(field, value, context) // 传入this作为上下文
        )
    }

    return false
  })

  console.log('resultMap ===>', resultMap)
  try {
    // 等待所有字段处理完成
    await Promise.all(resultMap.values())

    // 构建最终的打印参数对象
    const printParams = {}
    for (const [fieldCode, promise] of resultMap) {
      const value = await promise
      if (value !== undefined) {
        printParams[fieldCode] = value
      }
    }

    return printParams
  } catch (error) {
    console.error('Error processing print parameters:', error)
    return {}
  }
}

/**
 * 获取打印参数
 * @param {Array} schemas 字段schema配置
 * @returns {Promise<Object>} 打印参数
 */
const getPrintParams = async function (schemas, formData) {
  // 校验对象不为空
  if (!schemas.length || !formData) {
    return {}
  }

  const resultMap = new Map()

  // 使用treeFind收集所有需要处理的字段
  treeFind(schemas, field => {
    const value = formData[field.fieldCode]
    resultMap.set(
      field.filedCode,
      fetchFieldData(field, value, this) // 传入this作为上下文
    )
    return false
  })

  try {
    // 等待所有字段处理完成
    await Promise.all(resultMap.values())

    // 构建最终的打印参数对象
    const printParams = {}
    for (const [fieldCode, promise] of resultMap) {
      const value = await promise
      if (value !== undefined) {
        printParams[fieldCode] = value
      }
    }

    return printParams
  } catch (error) {
    console.error('Error processing print parameters:', error)
    return {}
  }
}

export default getPrintParams

/**
 * 注册新的字段处理器（扩展）
 * @param {string} type 字段类型
 * @param {Object} handler 处理器对象
 */
export function registerFieldHandler(type, handler) {
  if (fieldHandlers[type]) {
    console.warn(`Handler for type ${type} already exists. It will be overwritten.`)
  }
  fieldHandlers[type] = handler
}
