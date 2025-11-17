/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-11-14 08:18:30
 */

/**
 * convert `location.search|location.hash` string to `key-value` object
 *
 * @param {string} [searchStr] special search string
 * @returns `key-value` object
 */
export function parse(searchStr) {
  if (!searchStr) {
    searchStr = window.location.search || window.location.hash.substring(window.location.hash.indexOf('?'))
  }
  if (searchStr[0] === '?') {
    searchStr = searchStr.substring(1)
  }
  const qs = {}
  const searchArr = searchStr.split('&')
  for (let i = 0, l = searchArr.length; i < l; i++) {
    const arr = searchArr[i].split('=')
    qs[arr[0]] = arr[1]
  }
  return qs
}

/**
 *
 * get extname from an url string
 *
 * @param {String} url url
 */
export function extname(url) {
  url = url.toLowerCase()

  const index = url.indexOf('?')

  if (~index) {
    url = url.substring(0, index)
  }

  const startIndex = url.lastIndexOf('.')

  return url.substring(startIndex + 1)
}
