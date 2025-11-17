/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-11-14 08:18:30
 */
import { copy } from './obj'

/**
 * merge vue component options
 * 	always used in `plugins`
 *
 * @param {object} $vm
 * @param {object} opts
 */
export function mergeVMOpts($vm, opts) {
  const defaults = {}
  for (const i in $vm.$options.props) {
    if (i !== 'value' || $vm.$options.props[i].default) {
      defaults[i] = $vm.$options.props[i].default
    }
  }

  const _options = copy({}, defaults, opts)

  for (const i in _options) {
    $vm[i] = _options[i]
  }
}

/**
 * valid is virtual node
 *
 * @export
 * @param {Object} node
 * @returns
 */
export function isVNode(node) {
  // eslint-disable-next-line no-prototype-builtins
  return node !== null && typeof node === 'object' && node.hasOwnProperty('componentOptions')
}

/**
 * 找到指定名称的父组件
 *
 * @export
 * @params {VNode} vm 当前的虚拟dom对象
 * @params {String} cmpName 指定的父组件名称
 * @returns
 */
export function findParentComponent(vm, cmpName) {
  let parent = vm.$parent

  while (parent) {
    if (parent.$options.name === cmpName) {
      return parent
    }
    parent = parent.$parent
  }

  return null
}

/**
 * 找到指定名称的子组件集合
 *
 * @export
 * @params {VNode} vm 当前的虚拟dom对象
 * @params {String} childCmpName 指定的子组件名称
 * @returns
 */
export function findChildComponents(vm, childCmpName) {
  let arr = []
  vm.$children.forEach(child => {
    const name = child.$options.name
    if (name === childCmpName) {
      arr.push(child)
    } else {
      arr = arr.concat(findChildComponents(child, childCmpName))
    }
  })
  return arr
}
