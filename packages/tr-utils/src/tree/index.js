/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-27 23:15:26
 */

/**
 * 检查是否是Array
 * @param {*} data
 * @returns
 */
export function checkValidArray(data) {
  return !!(Array.isArray(data) && data.length)
}

/**
 * 遍历树
 * @param {*} data 数据
 * @param {*} callback  回调
 * @param {*} props 配置
 */
export function treeEach(data, callback, props = {}) {
  // children 对应的key
  const propsChildren = props.children || 'children'
  ;(function recursive(data, parent) {
    data.forEach((node, index, arr) => {
      const children = node[propsChildren]
      if (callback(node, index, arr, parent) !== false && checkValidArray(children)) {
        recursive(children, node)
      }
    })
  })(data, null)
}

/**
 * tree转换array
 * @param {*} data
 * @param {*} callback
 * @param {*} props
 * @returns
 */
export function treeToFlatArray(data, callback, props) {
  const result = []
  if (!callback) {
    callback = node => node
  }
  treeEach(
    data,
    (...params) => {
      result.push(callback(...params))
    },
    props
  )
  return result
}

/**
 * 查找树节点
 * @param {*} data
 * @param {*} callback
 * @param {*} props
 * @returns
 */
export function treeFind(data, callback, props = {}) {
  const propsChildren = props.children || 'children'
  return (function recursive(data, parent) {
    const len = data.length
    let find = null
    for (let index = 0; index < len; index++) {
      let node = data[index]
      if (callback(node, index, data, parent)) {
        find = node
        break
      }

      const children = node[propsChildren]
      if (checkValidArray(children)) {
        node = recursive(children, node)
        if (node) {
          find = node
          break
        }
      }
    }
    return find
  })(data, null)
}

/**
 * 树转换新树
 * @param {*} data
 * @param {*} callback
 * @param {*} props
 * @returns
 */
export function treeMap(data, callback, props = {}) {
  const propsChildren = props.children || 'children'
  return (function recursive(data, parent) {
    return data.map((node, index, arr) => {
      const newItem = callback(node, index, arr, parent)
      const children = newItem[propsChildren]
      if (checkValidArray(children)) {
        newItem[propsChildren] = recursive(children, newItem)
      }
      return newItem
    })
  })(data)
}

/**
 * 扁平数据转树形数据
 * @param {*} data 数据源
 * @param {*} id id字段 默认 'id'
 * @param {*} parentId 父节点字段 默认 'parentid'
 * @param {*} children 孩子节点字段 默认 'children'
 */
export function treeDataTranslate(data, props = {}) {
  const config = {
    id: props.id || 'id',
    parentId: props.parentId || 'parentid',
    childrenList: props.children || 'children'
  }

  const childrenListMap = {}
  const nodeIds = {}
  const tree = []

  data.forEach(d => {
    const parentId = d[config.parentId]
    if (childrenListMap[parentId] == null) {
      childrenListMap[parentId] = []
    }
    nodeIds[d[config.id]] = d
    childrenListMap[parentId].push(d)
  })

  data.forEach(d => {
    const parentId = d[config.parentId]
    if (nodeIds[parentId] == null) {
      tree.push(d)
    }
  })

  tree.forEach(t => {
    adaptToChildrenList(t)
  })

  function adaptToChildrenList(o) {
    if (childrenListMap[o[config.id]] !== null) {
      o[config.childrenList] = childrenListMap[o[config.id]]
    }
    if (o[config.childrenList]) {
      o[config.childrenList].forEach(c => {
        adaptToChildrenList(c)
      })
    }
  }
  return tree
}
