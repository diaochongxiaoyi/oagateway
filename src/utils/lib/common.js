/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-12-02 10:46:24
 */

// 下载文件
export function downloadFile(obj, name, suffix) {
  const url = window.URL.createObjectURL(new Blob([obj]))
  const link = document.createElement('a')
  link.style.display = 'none'
  link.href = url
  const fileName = new Date().getTime() + '-' + name + '.' + suffix
  link.setAttribute('download', fileName)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

/**
 * @param {Function} func
 * @param {number} wait
 * @param {boolean} immediate
 * @return {*}
 */
export function debounce(func, wait, immediate) {
  let timeout, args, context, timestamp, result

  const later = function () {
    // 据上一次触发时间间隔
    const last = +new Date() - timestamp

    // 上次被包装函数被调用时间间隔 last 小于设定时间间隔 wait
    if (last < wait && last > 0) {
      timeout = setTimeout(later, wait - last)
    } else {
      timeout = null
      // 如果设定为immediate===true，因为开始边界已经调用过了此处无需调用
      if (!immediate) {
        result = func.apply(context, args)
        if (!timeout) context = args = null
      }
    }
  }

  return function (...args) {
    context = this
    timestamp = +new Date()
    const callNow = immediate && !timeout
    // 如果延时不存在，重新设定延时
    if (!timeout) timeout = setTimeout(later, wait)
    if (callNow) {
      result = func.apply(context, args)
      context = args = null
    }

    return result
  }
}

/**
 * @param {string} val
 * @returns {string}
 */
export function html2Text(val) {
  const div = document.createElement('div')
  div.innerHTML = val
  return div.textContent || div.innerText
}

// 多个tr-block-form tr-table 表单验证
export function multiFormValidate(formRefs = [], exec) {
  let promise
  if (typeof exec !== 'function') {
    promise = new Promise((resolve, reject) => {
      exec = function (valid) {
        // valid ? resolve(valid) : reject(valid)
        resolve(valid)
      }
    })
  }
  Promise.all(
    formRefs.map(it => {
      if (it && it.getFormInstance()) {
        return it.getFormInstance().validate()
      }
    })
  )
    .then(res => {
      exec(true)
    })
    .catch(e => {
      console.log('校验未通过', e)
      window.ELEMENT.Message({
        message: '校验未通过',
        type: 'warning'
      })
      if (promise) {
        exec(false)
      }
    })
  if (promise) {
    return promise
  }
}

// 多级校验
export const multiFormValidateSync = (formRefs = []) => {
  return new Promise(resolve => {
    const validateArr = formRefs.map(ref => {
      if (ref) {
        if (ref.getFormInstance()) {
          return ref.getFormInstance().validate()
        } else {
          return ref.validate()
        }
      }
    })
    Promise.all(validateArr)
      .then(() => resolve())
      .catch(() => {
        window.ELEMENT.Message({
          message: '校验未通过',
          type: 'warning'
        })
      })
  })
}

export function rule(message) {
  return [
    { required: true, message: message || '必填项', trigger: 'blur' },
    { required: true, message: message || '必填项', trigger: 'change' }
  ]
}

// 查询接口参数转换GET请求，将parameterMap中的字符串转为后端通用查询的数据
export function formatSearchParamsGet(params) {
  if (params.parameterMap) {
    const keys = Object.keys(params.parameterMap)
    if (keys && keys.length > 0) {
      keys.forEach((item, index) => {
        if (item.charAt(item.length - 1) !== '_' && item !== 'pageNum' && item !== 'pageSize') {
          params[`l[${index}].k`] = item
          params[`l[${index}].v`] = params.parameterMap[item]
        }
      })
    }
    delete params.parameterMap
  }
  return params
}
