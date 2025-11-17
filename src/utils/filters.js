/**
 * 格式化时间
 * @param date {Number, String} 转换的时间
 * @param format {Number} 格式
 * @param  dayNum {Number} 增减天数
 * @return {String}
 */

import store from '@/store'
import dayjs from 'dayjs'
import { commonPost } from '@/utils/common-request'

export function doImportExcel(apiModule, apiName, cb = function () {}, ownerOrgId) {
  const self = this
  const input = document.createElement('input')
  input.type = 'file'
  // Excel Files 97-2003  Excel Files 2007+
  input.accept = '.xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  input.multiple = true
  input.style.opacity = 0
  input.addEventListener('change', async e => {
    const curFiles = input.files
    if (curFiles.length) {
      const fileData = new FormData()
      for (const file of curFiles) {
        if (file.size > 1048576) {
          self.$message.error('单个文件大小超过100MB')
        }
        fileData.append('file', file)
        fileData.append('ownerOrgId', ownerOrgId)
      }
      try {
        self.$loading = true
        const resp = await commonPost(apiModule, apiName, fileData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        self.$loading = false
        cb(resp)
      } catch (err) {
        this.$loading = false
      }
    }
  })
  input.click()
}

export function formatDate(date = new Date(), format, dayNum = 0) {
  // dayjs格式化格式  YYYY-MM-DD HH:mm:ss
  if (!format) format = 'YYYY-MM-DD'
  if (!date) {
    return ''
  } else {
    return dayjs(date).add(dayNum, 'day').format(format)
  }
}

/**
 *
 * @param {*} date
 * @param {*} format
 * @param {*} dayNum
 * @returns
 */

export function timesChange(date, dateType = 'timestamp') {
  if (dateType === 'timestamp') {
    return new Date(date).getTime()
  } else {
    return formatDate(new Date(date).getTime(), dateType)
  }
}

export function zhongwenChange(time) {
  time = time.replace(/(年)/g, '-')
  time = time.replace(/(月)/g, '')
  return time
}

export function abnormalCheck(string) {
  const arg = string.split(',')
  return arg[0] < arg[1] || arg[0] < arg[1]
}

export function sum(arr, label) {
  let s = 0
  arr.forEach(val => {
    s += val[label] * 100
  })

  return s / 100
}

export function fomartnull(value) {
  return value || '--'
}

export function dictName(cellValue, type) {
  const list = store.getters.dictionaryData[type]
  if (cellValue && type && cellValue.indexOf(',') >= 0) {
    const cellValueList = cellValue.split(',')
    const cellValueNameList = []
    cellValueList.forEach(m => {
      const newList = list.filter(o => {
        return o.code === String(m)
      })
      if (newList.length) {
        cellValueNameList.push(newList[0].name)
      } else {
        cellValueNameList.push(m)
      }
    })
    return cellValueNameList.join(',')
  } else {
    const newList = list.filter(o => o.code === String(cellValue))
    if (cellValue === 'total' || cellValue === 'all' || cellValue === 'ALL') {
      return '全部'
    } else if (newList.length) {
      return newList[0].name
    } else {
      return cellValue || ''
    }
  }
}

export function dictNameList(type) {
  return store.getters.dictionaryData[type]
}

export function getDefaultTime() {
  const date = new Date()
  const y = date.getFullYear()
  const m = date.getMonth()
  const firstDay = new Date(y, m, 1).getTime()
  const lastDay = new Date(y, m + 1, 0).getTime()
  return [firstDay, lastDay]
}
// flow为接口返回的文件流
export function downloadFn(flow = null, filename) {
  if (!flow) return
  const blob = new Blob([flow])
  const blobUrl = window.URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.style.display = 'none'
  a.download = filename // 自定义下载的文件名
  a.href = blobUrl
  a.click()
}

export function onlyNumber(value) {
  // console.log(value)
  // 得到第一个字符是否为负号
  const t = value.charAt(0)
  // 先把非数字的都替换掉，除了数字和.
  value = value.replace(/[^\d.]/g, '')
  // 必须保证第一个为数字而不是.
  value = value.replace(/^\./g, '')
  // 保证只有出现一个.而没有多个.
  value = value.replace(/\.{2,}/g, '.')
  // 保证.只出现一次，而不能出现两次以上
  value = value.replace('.', '$#$').replace(/\./g, '').replace('$#$', '.')
  // 如果第一位是负号，则允许添加
  if (t === '-') {
    value = '-' + value
  }
  return value
}

// 获取浏览器类型
export function GetCurrentBrowser() {
  const ua = navigator.userAgent.toLocaleLowerCase()
  let browserType = null
  if (ua.match(/msie/) != null || ua.match(/trident/) != null) {
    browserType = 'IE'
  } else if (ua.match(/firefox/) != null) {
    browserType = 'firefox'
  } else if (ua.match(/ucbrowser/) != null) {
    browserType = 'UC'
  } else if (ua.match(/opera/) != null || ua.match(/opr/) != null) {
    browserType = 'opera'
  } else if (ua.match(/bidubrowser/) != null) {
    browserType = 'baidu'
  } else if (ua.match(/metasr/) != null) {
    browserType = 'sougou'
  } else if (ua.match(/tencenttraveler/) != null || ua.match(/qqbrowse/) != null) {
    browserType = 'QQ'
  } else if (ua.match(/maxthon/) != null) {
    browserType = 'maxthon'
  } else if (ua.match(/chrome/) != null) {
    const is360 = _mime('type', 'application/vnd.chromium.remoting-viewer')
    if (is360) {
      browserType = '360'
    } else {
      browserType = 'chrome'
    }
  } else if (ua.match(/safari/) != null) {
    browserType = 'Safari'
  } else {
    browserType = 'others'
  }
  return browserType

  function _mime(option, value) {
    const mimeTypes = navigator.mimeTypes
    for (const mt in mimeTypes) {
      if (mimeTypes[mt][option] === value) {
        return true
      }
    }
    return false
  }
}

/**
 * 月份间隔
 * @param date1 {date} 开始日期
 * @param date2 {date} 结束日期
 * @return {Array} 间隔的月份数组
 */
export function MonthsBetw(date1, date2) {
  // 用-分成数组
  date1 = date1.split('-')
  date2 = date2.split('-')
  // 获取年,月数
  const year1 = parseInt(date1[0])
  const month1 = parseInt(date1[1])
  const year2 = parseInt(date2[0])
  const month2 = parseInt(date2[1])
  // 通过年,月差计算月份差
  const months = (year2 - year1) * 12 + (month2 - month1) + 1
  const arr = []
  for (let i = 0; i < months; i++) {
    let newTime = ''
    const month = (date1[1] * 1 + i) % 12 === 0 ? '12' : (date1[1] * 1 + i) % 12
    let yearAdd = (date1[1] * 1 + i - ((date1[1] * 1 + i) % 12)) / 12
    if ((date1[1] * 1 + i) % 12 === 0) {
      yearAdd = yearAdd - 1
    }
    newTime = date1[0] * 1 + yearAdd + '-' + (month < 10 ? '0' + month : month)
    arr.push(newTime)
  }
  return arr
}

/**
 * 时间间隔
 * @param value1 {date} 开始日期
 * @param value2 {date} 结束日期
 * @param type {String} 类型
 * week	w	周
 * day	d	星期(星期日0，星期六6)
 * month	M	月份(0-11)
 * year	y	年
 * hour	h	小时
 * minute	m	分钟
 * second	s	秒
 * millisecond	ms	毫秒
 * @return {number} 间隔的时间，单位为传入的type，默认s
 */
export function TimeBetw(value1, value2, type = 's') {
  const date1 = dayjs(value1)
  const date2 = dayjs(value2)
  return date1.diff(date2, type)
}

export function formatUser(value) {
  if (Number(value) === -3) {
    return '系统管理员'
  }
  const userList = store.state.user.userList
  const user = userList.find(item => {
    return Number(item.id) === Number(value)
  })
  return user && user.name
}

export function colorStatus(type = 'num', status) {
  if (type === 'num') {
    switch (status) {
      case '0':
        return '#409eff'
      case '1':
        return '#e6a23c'
      case '2':
        return '#f56c6c'
      case '3':
        return '#67c23a'
      default:
        return '#999999'
    }
  }
}

export default {
  formatDate,
  abnormalCheck,
  fomartnull,
  dictName,
  dictNameList,
  downloadFn,
  getDefaultTime,
  GetCurrentBrowser,
  MonthsBetw,
  zhongwenChange,
  formatUser,
  sum,
  timesChange,
  colorStatus,
  doImportExcel
}
