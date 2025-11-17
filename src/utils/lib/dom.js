/**
 *
 * thanks `seajs-css`
 *
 * refer to: https://github.com/seajs/seajs-css/blob/master/src/seajs-css.js
 *
 */

const IS_CSS_RE = /\.css(?:\?|$)/i

const isOldWebKit = +navigator.userAgent.replace(/.*(?:AppleWebKit|AndroidWebKit)\/?(\d+).*/i, '$1') < 536

function loadResource(url, { charset = 'utf-8', crossorigin = true, needRemove = true }, callback) {
  const doc = document
  const head = doc.head || doc.getElementsByTagName('head')[0] || doc.documentElement
  const baseElement = head.getElementsByTagName('base')[0]

  const isCSS = IS_CSS_RE.test(url)

  const node = doc.createElement(isCSS ? 'link' : 'script')

  if (charset) {
    node.charset = charset
  }

  if (crossorigin) {
    node.setAttribute('crossorigin', crossorigin)
  }

  addOnload(node, callback, url)

  if (isCSS) {
    node.rel = 'stylesheet'
    node.href = url
  } else {
    node.async = true
    node.src = url
  }

  baseElement ? head.insertBefore(node, baseElement) : head.appendChild(node)

  function addOnload(node, callback) {
    const supportOnload = 'onload' in node

    // for Old WebKit and Old Firefox
    if (isCSS && (isOldWebKit || !supportOnload)) {
      setTimeout(() => {
        pollCss(node, callback)
      }, 1) // Begin after node insertion
      return
    }

    if (supportOnload) {
      node.onload = onload
      node.onerror = function () {
        onload(true)
      }
    } else {
      node.onreadystatechange = function () {
        if (/loaded|complete/.test(node.readyState)) {
          onload()
        }
      }
    }

    function onload(error) {
      // Ensure only run once and handle memory leak in IE
      node.onload = node.onerror = node.onreadystatechange = null

      // Remove the script to reduce memory leak
      if (!isCSS && needRemove) {
        head.removeChild(node)
      }

      // Dereference the node
      node = null

      callback && callback(error)
    }
  }

  function pollCss(node, callback) {
    const sheet = node.sheet
    let isLoaded

    // for WebKit < 536
    if (isOldWebKit && sheet) {
      isLoaded = true
    } else if (sheet) {
      // for Firefox < 9.0
      try {
        if (sheet.cssRules) {
          isLoaded = true
        }
      } catch (ex) {
        // The value of `ex.name` is changed from "NS_ERROR_DOM_SECURITY_ERR"
        // to "SecurityError" since Firefox 13.0. But Firefox is less than 9.0
        // in here, So it is ok to just rely on "NS_ERROR_DOM_SECURITY_ERR"
        if (ex.name === 'NS_ERROR_DOM_SECURITY_ERR') {
          isLoaded = true
        }
      }
    }

    setTimeout(() => {
      if (isLoaded) {
        // Place callback here to give time for style rendering
        callback()
      } else {
        pollCss(node, callback)
      }
    }, 20)
  }
}

/**
 * @description 异步加载js脚本/css文件
 *
 * @memberof Api
 *
 * @param {string} url 资源文件地址
 * @param {object} opts 加载时的相关配置
 * @param {string} [opts.charset] 脚本的编码格式,默认:utf-8
 * @param {boolean} [opts.crossorigin] 是否开启允许跨域标志，默认:true
 * @param {boolean} [opts.needRemove] 在脚本加载完成之后是否删除对应的script标记,默认:true
 *
 * @returns {promise} promise对象
 */
export function loadRes(url, opts = {}) {
  return new Promise((resolve, reject) => {
    loadResource(url, opts, err => {
      err instanceof Error ? reject(err) : resolve()
    })
  })
}

/**
 * 判断元素是否存在指定的样式名称
 *
 * @export
 * @param {HTMLElement} ele 元素
 * @param {String} cls 样式名称
 *
 * @return {Boolean} 是否包含 true | false
 */
export function hasClass(ele, cls) {
  if (ele.classList && ele.classList.contains) {
    return ele.classList.contains(cls)
  }
  return ele.className.match(new RegExp('(\\s|^)' + cls + '(\\s|$)'))
}

/**
 * 为元素添加样式类
 *
 * @export
 * @param {HTMLElement} ele 指定元素对象
 * @param {String} cls 样式类名称
 */
export function addClass(ele, cls) {
  if (ele.classList && ele.classList.add) {
    /**
     * refer to : https://caniuse.com/#search=classList
     *
     * reason: some browsers doesn't support multiple paramters for the `add()` and `remove()`
     */
    cls.split(' ').forEach(c => ele.classList.add(c))
  } else if (!hasClass(ele, cls)) {
    ele.className += ' ' + cls
  }
}

/**
 * 从指定元素中移除指定样式类
 *
 * @export
 * @param {HTMLElement} ele 指定元素对象
 * @param {String} cls 样式类名称
 */
export function removeClass(ele, cls) {
  if (ele.classList && ele.classList.remove) {
    /**
     * refer to : https://caniuse.com/#search=classList
     *
     * reason: some browsers doesn't support multiple paramters for the `add()` and `remove()`
     */
    cls.split(' ').forEach(c => ele.classList.remove(c))
  } else if (hasClass(ele, cls)) {
    const reg = new RegExp('(\\s|^)' + cls + '(\\s|$)')
    ele.className = ele.className.replace(reg, ' ')
  }
}

/**
 * 在指定元素上切换样式
 *
 * @export
 * @param {HTMLElement} ele 指定元素对象
 * @param {String} cls 样式类名称
 */
export function toggleClass(ele, cls) {
  if (ele.classList && ele.classList.toggle) {
    ele.classList.toggle(cls)
  } else {
    hasClass(ele, cls) ? removeClass(ele, cls) : addClass(ele, cls)
  }
}
