/**
 * 判断是否为选择类型的
 * @param {String} code
 * */

// 用于设置表单组件中的cascader
export const treeMap = (data, callback, props = {}) => {
  const propsChildren = props.children || 'children'
  return (function recursive(data, parent) {
    return data.map((node, index, arr) => {
      const newItem = callback(node, index, arr, parent)
      const children = newItem[propsChildren]
      if (Array.isArray(children) && children.length) {
        newItem[propsChildren] = recursive(children, newItem)
      }
      return newItem
    })
  })(data)
}

// 1. 先验证 radio,select,checkbox,switch
// 2. 最后支持cascader

export const getCascaderLabels = (keys, options, fieldNames = {}) => {
  if (!keys?.length || !options?.length) return ''

  const {
    label = 'label', // 标签字段名
    value = 'value', // 值字段名
    children = 'children' // 子节点字段名
  } = fieldNames

  const keyToLabel = new Map()

  // 构建扁平化的key-label映射
  const flattenTree = nodes => {
    nodes.forEach(node => {
      keyToLabel.set(node[value], node[label])
      if (node[children]?.length) {
        flattenTree(node[children])
      }
    })
  }

  flattenTree(options)

  // 根据key获取对应的label
  return keys
    .map(key => keyToLabel.get(key))
    .filter(Boolean)
    .join('/')
}
