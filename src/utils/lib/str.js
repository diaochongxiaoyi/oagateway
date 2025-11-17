/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-11-14 08:18:30
 */

/**
 * `camel-case` to `-` join
 *
 * @param {string} input a string which use `camel-case`
 * @param {boolean} [upper] is need to be upper string. default:false
 * @return a string which is joining with `-`
 */
export function reverseCamelCase(input, upper) {
  return input ? input.replace(/([A-Z])/g, '-$1')[upper ? 'toUpperCase' : 'toLowerCase']() : ''
}

/**
 * converting a string to a `camel-case`
 *
 * @param {string} input a string input value
 * @param {string} [seperator="-"] string seperator char
 * @returns a `camel-case` string
 */
export function toCamelCase(input, seperator = '-') {
  return input ? input.replace(new RegExp(`${seperator}(\\w)`, 'g'), ($0, $1) => $1.toUpperCase()) : ''
}

/**
 * Remove the leading and trailing spaces of a string
 *
 * @param {string} input the string which will be stripped of spaces
 * @return a string that have been stripped of spaces
 */
export function trim(input) {
  return input ? input.replace(/(^\s*)|(\s*$)/g, '') : ''
}

/**
 * create random string
 *
 * @param {number} len length of random string,default: 32
 * @return random string which length equals `len`
 */
export function randomStr(len = 32) {
  len = len || 32
  const chars = 'ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678'
  const maxPos = chars.length
  let pwd = ''
  for (let i = 0; i < len; i++) {
    pwd += chars.charAt(Math.floor(Math.random() * maxPos))
  }
  return pwd
}

/**
 * remove html tag and return a pure string
 *
 * @export
 * @param {string} input input string
 * @returns
 */
export function clearHtmlTag(input) {
  return input
    ? input
        .replace(/<script[^>]*?>[\s\S]*?<\/script>/gi, '')
        .replace(/<style[^>]*?>[\s\S]*?<\/style>/gi, '')
        .replace(/<[^<>]+>/g, '')
        .replace(/(^\s*)|(\s*&)/g, '')
        .replace(/[\r\n]/g, '')
        .replace(/&?nbsp;/g, '')
    : ''
}

/**
 * @param {string} input value
 * @returns {number} output value
 */
export function byteLength(str) {
  // returns the byte length of an utf8 string
  let s = str.length
  for (let i = str.length - 1; i >= 0; i--) {
    const code = str.charCodeAt(i)
    if (code > 0x7f && code <= 0x7ff) s++
    else if (code > 0x7ff && code <= 0xffff) s += 2
    if (code >= 0xdc00 && code <= 0xdfff) i--
  }
  return s
}

/**
 * @returns {string}
 */
export function createUniqueString() {
  const timestamp = +new Date() + ''
  const randomNum = parseInt((1 + Math.random()) * 65536) + ''
  return (+(randomNum + timestamp)).toString(32)
}
