/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-21 13:53:40
 */
import { treeFind, treeEach } from '../../../tr-utils'
/**
 * 不改变obj1引用，将obj2所有属性遍历复制给obj1。
 * 递归比较两个对象，将obj2的属性复制给obj1。
 * 如果obj1中有obj2没有的属性，则删除该属性。
 * @param obj1 - 要修改的对象。
 * @param obj2 - 要比较的对象。
 */
export function deepCompareAndModify(obj1, obj2) {
  // 循环遍历obj2的所有属性
  for (const [key, val2] of Object.entries(obj2)) {
    const val1 = obj1?.[key]
    // 如果obj1的属性值是对象或数组，则递归调用该函数
    if (val1 && val2 && typeof val1 === 'object' && typeof val2 === 'object') {
      deepCompareAndModify(val1, val2)
    } else {
      // 如果属性值不相等，则将obj2的属性值复制给obj1
      obj1[key] = val2
    }
  }

  Object.keys(obj1)
    .reverse()
    .forEach(key => {
      // 如果obj2中存在obj1的属性跳过
      // eslint-disable-next-line no-prototype-builtins
      if (obj2.hasOwnProperty(key)) {
        return
      }
      // 如果obj2中没有obj1的属性，则从obj1中删除该属性
      if (Array.isArray(obj2)) {
        // obj1 是数组
        obj1.splice(key, 1)
      } else {
        // obj1 是对象
        delete obj1[key]
      }
    })
}

/**
 * 深度比较两个对象是否相等
 * @param obj1
 * @param obj2
 * @returns
 */
export function deepEqual(obj1, obj2, visitedObjs = new WeakMap()) {
  const normalize = obj => {
    // 如果是数组类型，则递归调用 normalize 函数对每个元素进行标准化处理
    if (Array.isArray(obj)) {
      return obj.map(normalize)
    }

    // 如果是对象类型，则将所有属性名按照字母顺序排序，并递归调用 normalize 函数对每个属性值进行标准化处理
    else if (typeof obj === 'object' && obj !== null) {
      // 在访问过该对象时，直接返回一个占位符
      if (visitedObjs.has(obj)) {
        return '[Circular]'
      }
      visitedObjs.set(obj, true)

      const keys = Object.keys(obj).sort()
      const normalizedObj = {}
      keys.forEach(key => {
        normalizedObj[key] = normalize(obj[key])
      })

      // 递归调用 normalize 函数时，需要将 visitedObjs 参数传递下去
      visitedObjs.delete(obj)
      return normalizedObj
    }
    // 其它类型直接返回即可
    else {
      return obj
    }
  }

  // 对两个对象进行标准化处理后，再进行比较
  return JSON.stringify(normalize(obj1)) === JSON.stringify(normalize(obj2))
}

/**
 * 通过id获取节点路径
 * @param schemas
 * @param id
 */
export function getMatchedById(schemas, id) {
  const matched = []
  let found = false

  function getNodePath(node) {
    matched.push(node)
    if (node.id === id) {
      found = true
    }
    if (!found && node.children != null && node.children.length > 0) {
      for (let i = 0; i < node.children.length; i++) {
        getNodePath(node.children[i])
        if (found) break
      }
    }
    if (!found) {
      matched.pop()
    }
  }

  schemas.forEach(getNodePath)

  if (!found) {
    console.error(`没有查询到id为${id}的节点`)
  }

  return matched
}

/**
 * 此函数接受一个字符串参数，表示对象中的字段 和 对象
 * 它通过将参数使用点“.”作为分隔符拆分成部分来检索字段的值
 * 然后通过迭代每一部分从对象中获取字段的值
 * 如果找不到字段值，则该函数返回null
 * @param field 属性路径
 */
export function getAttributeValue(field, obj) {
  // 使用“.”作为分隔符拆分field字符串，以创建字段数组。
  const fieldList = field.split('.')
  let data = obj
  // 遍历fieldList中每个字段，以从obj中检索字段的值
  for (let i = 0; i < fieldList.length; i++) {
    // 更新nodeItem为nodeItem中当前字段的值。
    data = data[fieldList[i]]
    // 如果字段的值不存在，则返回空。
    if (typeof data === 'undefined') return
  }

  // 假如数据是个空数组，则直接返回 undefined
  // if (Array.isArray(data) && data.length === 0) {
  //   return;
  // }

  // 返回从obj中检索到的最终字段的值。

  return data
}

/**
 * 设置属性值的函数
 * 这是一个设置属性值的函数，传入三个参数，一个是要设置的属性值，一个是要设置的属性路径,一个要设置的对象。
 * 函数主要工作是将属性路径拆分成数组，然后遍历这个数组，依次进入对象中的子属性，直到最后一个子属性，然后将属性值设置到这个子属性上。
 * @param value 属性值
 * @param field 属性路径
 * @param obj 属性路径
 */
export function setAttributeValue(value, field, obj) {
  // 使用“.”作为分隔符拆分field字符串，以创建字段数组。
  const fieldList = field.split('.')
  let data = obj

  // 遍历属性路径数组
  fieldList.forEach((item, index) => {
    // 如果当前遍历到数组的最后一个元素，则将属性值设置到这个子属性上
    if (index === fieldList.length - 1) {
      data[item] = value
      return
    }

    // 否则，进入子属性对象中
    data = data[item] ?? (data[item] = {})
  })
}

/**
 *  获取表单字段
 * @param schemas 页面结构数据
 * @param formName 表单name
 */
export function getFormFields(schemas, formName = 'default') {
  const formSchema = findSchemas(
    schemas,
    currentNode => {
      return currentNode.type === 'form' && currentNode.name === formName
    },
    true
  )
  // console.log(schema);
  const inputSchemaList = findSchemas(
    formSchema?.children ?? [],
    currentNode => {
      return Boolean(currentNode.input)
    },
    false,
    currentNode => {
      // 过滤子表单子节点
      return currentNode.type !== 'subform'
    }
  )

  return inputSchemaList.map(item => item.field)
}

/**
 * 查询Schema 返回所有符合添加的数据
 * @param schemas
 * @param handler
 * @param once  当once为true，表示只需要查询一条符合添加的数据之后结束函数
 * @param filter  节点过滤，函数返回 false,则不查询该节点得所有子节点 children
 * @returns
 */
export function findSchemas(schemas, handler, once = false, filter) {
  const matchedNodes = []

  const nodesToVisit = [...schemas]

  while (nodesToVisit.length) {
    const currentNode = nodesToVisit.pop()
    if (currentNode?.children && (!filter || filter(currentNode))) {
      nodesToVisit.push(...currentNode.children)
    }

    if (handler(currentNode)) {
      matchedNodes.push(currentNode)
      if (once) {
        return currentNode
      }
    }
  }

  // 当只查询一条数据时，执行到这里说明没有查询到数据，所以返回false
  if (once) {
    return false
  }

  return matchedNodes
}

/**
 * 遍历Schema 返回映射的数据
 * @param schemas
 * @param handler 映射处理
 * @param filter  节点过滤，函数返回 false,则不映射该节点得所有子节点 children
 * @returns
 */
export function mapSchemas(schemas, handler, filter) {
  const nodesToVisit = [...schemas]

  while (nodesToVisit.length) {
    const currentNode = nodesToVisit.pop()
    if (currentNode?.children && (!filter || filter(currentNode))) {
      nodesToVisit.push(...currentNode.children)
    }

    deepCompareAndModify(currentNode, handler(currentNode))
  }

  return schemas
}

/**
 * 通过id查询schema
 * @param schemas
 * @param id
 * @returns
 */
export function findSchemaById(schemas, id) {
  const index = 0

  // 查询节点
  const schema = findSchemas(
    schemas,
    currentNode => {
      return currentNode.id === id
    },
    true
  )

  // 判断节点是否存在，不存在则抛出异常
  if (!schema) {
    throw new Error(`没有查询到id为${id}的节点`)
  }

  return schema
}

/**
 * 通过id查询schema及节点children index 信息
 * @param schemas
 * @param id
 * @returns
 */
export function findSchemaInfoById(schemas, id) {
  const stack = [{ type: '', children: schemas }]
  let index = 0

  // 查询父节点
  const parentSchema = findSchemas(
    stack,
    currentNode => {
      const children = currentNode.children

      if (!children) {
        return false
      }

      for (let i = 0; i < children.length; i++) {
        if (children[i].id === id) {
          index = i
          return true
        }
      }

      return false
    },
    true
  )

  // 判断节点是否存在，不存在则抛出异常
  if (!parentSchema) {
    throw new Error(`没有查询到id为${id}的节点`)
  }

  return {
    list: parentSchema.children,
    schema: parentSchema.children[index],
    index
  }
}

const week = ['\u65e5', '\u4e00', '\u4e8c', '\u4e09', '\u56db', '\u4e94', '\u516d']

const weekPrefix = {
  1: '\u5468', // 周
  2: '\u661f\u671f' // 星期
}
/**
 * 时间格式化
 * @param {*} input
 * @param {*} fmt
 * @returns
 */
export function formatDate(input, fmt = 'yyyy-MM-dd HH:mm:ss') {
  if (!input) return ''

  let date
  try {
    if (typeof input === 'string' && ~navigator.userAgent.toLowerCase().indexOf('iphone')) {
      date = new Date(toIOSTime(input))
      const offset = new Date().getTimezoneOffset() * 60 * 1000
      date = new Date(date.getTime() + offset)
    } else {
      date = new Date(input)
    }
    if (isNaN(date)) return ''
  } catch {
    return ''
  }
  if (typeof input === 'string' && ~navigator.userAgent.toLowerCase().indexOf('iphone')) {
    const offset = new Date().getTimezoneOffset() * 60 * 1000
    input = new Date(date.getTime() + offset)
  }
  const map = {
    y: date.getFullYear(),
    M: date.getMonth() + 1,
    d: date.getDate(),
    H: date.getHours(),
    h: date.getHours() - 12,
    m: date.getMinutes(),
    s: date.getSeconds(),
    q: Math.floor((date.getMonth() + 3) / 3),
    S: date.getMilliseconds()
  }

  return fmt.replace(/([yMdHhmsSW])+/g, (all, t) => {
    const matchVal = map[t]

    if (matchVal !== undefined) {
      const strVal = '' + matchVal
      if (strVal.length < all.length) {
        return '0' + strVal
      }
      return strVal.substring(strVal.length - all.length)
    } else if (t === 'W') {
      return `${weekPrefix[all.length + ''] || ''}${week[date.getDay()]}`
    }
  })
}

function toIOSTime(timeStr) {
  // console.log(timeStr);
  if (~navigator.userAgent.toLowerCase().indexOf('iphone')) {
    return timeStr.replace(/\s/, 'T')
  }
  return timeStr
}

export function findParentSchemaById(schemas, id) {
  let parentSchema = null
  const schema = treeFind(schemas, (node, index, arr, parent) => {
    if (node.id == id) {
      parentSchema = parent
    }
  })
  if (!parentSchema) {
    throw new Error(`没有查询到id为${id}的父节点`)
  }
  return parentSchema
}

/**
 * 判断组件是否在主表中
 * @param {*} schemas
 * @param {*} id
 */
export function isInMianTable(pageSchema, id) {
  let isInMianTable = false
  treeFind(pageSchema.schemas, (node, index, data, parent) => {
    if (node.id == id) {
      // 在子表
      if (parent.type == 'detail-table-layout') {
        isInMianTable = false
      } else {
        // 在主表
        isInMianTable = true
      }
      return true
    }
    return false
  })
  return isInMianTable
}

// 解析schemas生成formData 单层解析
export function parseSchemas2FormData(schemas) {
  const formData = {}
  // console.log('schemas', schemas)
  treeEach(schemas, (node, index, arr, parent) => {
    // 只做单层解析 不解析子表数据
    if (node.type == 'detail-table-layout') {
      return false
    }
    if (node.type.includes('layout')) {
      return
    }
    if (['tr', 'td', 'col'].includes(node.type)) {
      return
    }

    if (Object.hasOwnProperty.call(node.componentProps, 'defaultValue')) {
      formData[node.fieldCode] = node.componentProps.defaultValue
    } else {
      formData[node.fieldCode] = null
    }
    // 日期选择默认值处理
    if (node.type == 'date' && node.componentProps.defaultNow) {
      formData[node.fieldCode] = Date.now()
    }
    // 上传类型
    if (['file-uploader', 'image-uploader', 'video-uploader', 'main-text-uploader'].includes(node.type)) {
      formData[node.fieldCode] = []
    }
  })
  return formData
}

/**
 * 根据组件类型查找组件对应的fieldCode 也就是唯一标识
 * @param {*} schemas
 * @param {*} type
 */
export function findFieldCodeByType(schemas, type) {
  const list = []
  treeEach(schemas, (node, index, arr, parent) => {
    if (node.type == type) {
      list.push(node.fieldCode)
    }
  })
  return list
}

/**
 * 根据schemas 返回fieldCode fieldName 配置集合
 * @param {*} schemas
 */
export function parseSchemas2FieldList(schemas) {
  const list = []
  treeEach(schemas, (node, index, arr, parent) => {
    if (node.type == 'detail-table-layout') {
      return false
    }
    if (node.type.includes('layout')) {
      return
    }
    if (['tr', 'td', 'col'].includes(node.type)) {
      return
    }
    const item = {
      // 字段编码
      fieldCode: node.fieldCode,
      // 字段名称
      fieldName: node.fieldName,
      // 组件编码
      type: node.type
    }
    list.push(item)
  })
  return list
}
/**
 * 整体schemas转换 获取表字段
 * @param {*} schemas 表单schemas
 * @param {*} hadDataSource 是否有数据源
 */
export function parseSchemasColumns(schemas, hadDataSource = false) {
  const columns = []
  // 有数据源未选择表字段集合
  const errors = []
  treeEach(schemas, (node, index, arr, parent) => {
    // ====存在明细表 单独处理====
    if (node.type == 'detail-table-layout') {
      const item = {
        // 字段编码
        fieldCode: node.fieldCode,
        // 字段名称
        fieldName: node.fieldName,
        // 组件编码
        type: node.type
      }
      item.children = Array.from(node.children)
        .filter(it => it.insertDB)
        .map(it => {
          if (!validateSchema(it, hadDataSource)) {
            errors.push(it.id)
          }
          const column = singleSchema2Column(it)
          return column
        })
      columns.push(item)
      return false
    }
    // ====主表字段处理====
    if (node.type.includes('layout')) {
      return
    }
    if (['tr', 'td', 'col'].includes(node.type)) {
      return
    }
    if (node.insertDB) {
      if (!validateSchema(node, hadDataSource)) {
        errors.push(node.id)
      }
      const column = singleSchema2Column(node)
      columns.push(column)
    }
  })
  return { columns, errors }
}
/**
 * 校验单个schema 必填项
 * @param {*} schema
 * @param {*} hadDataSource
 * @returns
 */
export function validateSchema(schema, hadDataSource = false) {
  if (schema.type.includes('layout')) {
    return true
  }
  if (['tr', 'td', 'col'].includes(schema.type)) {
    return true
  }
  if (hadDataSource) {
    // 有数据源校验
    if (schema.insertDB) {
      // 关联表 关联表字段 字段名称 必填
      if (!schema.tableCode || !schema.fieldCode || !schema.fieldName) {
        return false
      } else {
        return true
      }
    }
    return true
  } else {
    // 无数据源校验  字段名称必填
    if (!schema.fieldName) {
      return false
    }
    return true
  }
}
/**
 * 转换单个schema为后端需要的column对象
 * @param {*} schema
 * @returns
 */
function singleSchema2Column(schema) {
  const column = {
    // 字段编码
    fieldCode: schema.fieldCode,
    // 字段名称
    fieldName: schema.fieldName,
    // 最大长度
    maxLength: schema.componentProps.maxlength ?? null,
    // 是否只读：默认否
    readonly: schema.componentProps.readonly ?? false,
    // 是否必填：默认否
    require: schema.componentProps.required ?? false,
    // 组件编码
    type: schema.type,
    // 时间转换格式  当前字段目前无效 时间全部修改为时间戳存储
    valueFormat: schema.componentProps.format ?? null,
    // 数据库表单的编码
    tableCode: schema.tableCode ?? null,
    // radio,select,checkbox,cascade,组件的选项列表
    options: schema.componentProps.options ?? null
  }
  return column
}
// 存在明细表 单独处理
export function resetFields(schemas, hadDataSource = false) {
  treeEach(schemas, (node, index, arr, parent) => {
    // 存在明细表 单独处理
    if (node.type == 'detail-table-layout') {
      Array.from(node.children).forEach(it => {
        it.tableCode = null
        if (hadDataSource) {
          // 有数据源
          it.fieldCode = null
        } else {
          // 无数据源
          it.fieldCode = it.id
        }
      })

      return false
    }
    if (node.type.includes('layout')) {
      return
    }
    if (['tr', 'td', 'col'].includes(node.type)) {
      return
    }

    node.tableCode = null
    if (hadDataSource) {
      // 有数据源
      node.fieldCode = null
    } else {
      // 无数据源
      node.fieldCode = node.id
    }
  })
}
