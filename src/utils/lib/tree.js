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
