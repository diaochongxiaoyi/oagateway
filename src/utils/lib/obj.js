/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-11-14 08:18:30
 */

/**
 * deep copy object
 *
 * @export
 * @param {object} target output object
 * @param {array<object>} sources source object
 * @return merged object
 */
export function copy(target, ...sources) {
  if (!target) target = {}
  for (let l = sources.length; l--; ) {
    for (const key in sources[l]) {
      const val = sources[l][key]
      if (Array.isArray(val)) {
        if (!target[key]) {
          target[key] = []
        }
        copy(target[key], val)
      } else if (typeof val === 'object') {
        if (!target[key]) {
          target[key] = {}
        }
        copy(target[key], val)
      } else {
        target[key] = sources[l][key]
      }
    }
  }
  return target
}

export function copyArray(source) {
  const len = source.length,
    out = []
  let i = 0
  for (; i < len; i++) {
    if (source[i] instanceof Array) {
      out[i] = copyArray(source[i])
    } else out[i] = source[i]
  }
  return out
}

function isType(type) {
  return function (obj) {
    return Object.prototype.toString.call(obj) === `[object ${type}]`
  }
}

export const isString = isType('String')
export const isObject = isType('Object')
export const isFunction = isType('Function')
export const isNumber = isType('Number')
export const isArray = isType('Array')
