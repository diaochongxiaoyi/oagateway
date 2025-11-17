/* eslint-disable sort-vars */
/* eslint-disable indent */
const week = ['\u65e5', '\u4e00', '\u4e8c', '\u4e09', '\u56db', '\u4e94', '\u516d']

const weekPrefix = {
  1: '\u5468', // 周
  2: '\u661f\u671f' // 星期
}

/**
 *
 * format date string or date value
 *
 *  y: year
 *  M: month
 *  d: day
 *  H: hour(24)
 *  h: hour(12)
 *  m: minute
 *  s: seconds
 *  W: week
 *
 * @export {(@vui/shared-utils).fmt}
 * @param {string|number} input time string or time number by `getTime`
 * @param {string} [fmt="yyyy-MM-dd HH:mm:ss"]
 * @returns
 */
export function date(input, fmt = 'yyyy-MM-dd HH:mm:ss') {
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
    /* eslint-disable no-undefined */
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

/**
 * format the textarea's input words for show
 *
 * @export {(@vui/shared-utils).fmt}
 * @param {string} input textarea's input words
 * @returns {string} formatted input
 */
export function textarea(input) {
  return input
    ? input
        .replace(/<[^<>]+>/g, '')
        .replace(/\n/g, '<br/>')
        .replace(/\s/g, '&nbsp;')
    : ''
}

/**
 * format money to thousands of cents
 *
 * @export {(@vui/shared-utils).fmt}
 * @param {string|number} input money
 * @returns {string} formatted string
 */
export function money(input) {
  if (typeof input === 'number') {
    input = '' + input
  }

  return input ? input.replace(/(\d{1,3})(?=(\d{3})+(?:$|\.))/g, '$1,') : ''
}

/**
 * Force decimal points to be accurate to percentiles
 *
 * @param {string} input input string or number value
 * @return a string like "1.00" or "22.00"
 */
export function toPercentiles(input) {
  let f = parseFloat(input)
  if (isNaN(f)) return false
  f = Math.round(input * 100) / 100
  let s = f.toString(),
    rs = s.indexOf('.')
  if (rs < 0) {
    rs = s.length
    s += '.'
  }
  while (s.length <= rs + 2) {
    s += '0'
  }
  return s
}

/**
 * convert bytes number to real size string
 *
 * @param {number} input current file size(bytes)
 * @param {number} base=1024  conversion base
 * @param {Number} decimals=2 use toFixed() ,max=2
 * @return a string like "1MB" or "22KB"
 */
export function toFileSize(input, decimals = 2, base = 1024) {
  if (input === 0) return '0 B'
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'],
    i = Math.floor(Math.log(input) / Math.log(base))
  return parseFloat((input / Math.pow(base, i)).toFixed(decimals)) + ' ' + sizes[i]
}

export function toIOSTime(timeStr) {
  // console.log(timeStr);
  if (~navigator.userAgent.toLowerCase().indexOf('iphone')) {
    return timeStr.replace(/\s/, 'T')
  }
  return timeStr
}

export function toPeriodStr(originTime) {
  if (typeof originTime === 'string') {
    originTime = toIOSTime(originTime)
  }

  originTime = new Date(originTime).getTime()

  const time = new Date().getTime()

  const diff = time - originTime

  if (diff <= 5 * 60 * 1000) {
    return '刚刚'
  }

  if (diff > 60 * 60 * 1000) {
    if (diff < 2 * 60 * 60 * 1000) {
      return '1小时前发布'
    }
    return '2小时前'
  }
  return parseInt(diff / (1000 * 60), 10) + '分钟前'
}

export function toNameAvatarWord(name) {
  return name ? (name.length > 2 ? name.substring(name.length - 2) : name) : ''
}
