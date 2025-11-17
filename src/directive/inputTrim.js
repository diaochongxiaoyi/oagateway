const findEle = (parent, type) => {
  return parent.querySelector(type)
}

const trigger = (el, type) => {
  const e = document.createEvent('HTMLEvents')
  e.initEvent(type, true, true)
  el.dispatchEvent(e)
}

function debounce(delay, fn) {
  let timeout = null
  return function () {
    const args = arguments
    if (timeout) window.clearTimeout(timeout)
    timeout = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

/**
 * trim 处理方法
 * @param {*} text
 * @returns
 */
const trimCompat = text => {
  //首先去除所有前后的\t符号
  const realText = text.replace(/(^\t*)|(\t*$)/g, '')
  //再去除所有的前后空格
  return realText.trim()
}

const inputTrim = {
  // trim 组件传递参数 true/false  默认为true
  bind: function (el, bindings, vnode) {
    const trim = vnode.componentInstance?.$attrs?.trim ?? true
    //判断是否是el-input组件，并且需要进行处理
    if (vnode.componentOptions.tag === 'el-input' && trim) {
      const $inputEle = findEle(el, 'input')
      if ($inputEle) {
        el.$inputEle = $inputEle

        $inputEle.handle = debounce(200, () => {
          const text = trimCompat($inputEle.value)
          if ($inputEle.value == text) {
            return
          }
          setTimeout(() => {
            $inputEle.value = text
            vnode.context.inputValue = text
            trigger($inputEle, 'input')
          })
        })
        $inputEle.addEventListener('input', $inputEle.handle)
      }
    }
  },
  unbind: function (el) {
    if (el.$inputEle && el.$inputEle.handle) {
      el.$inputEle.removeEventListener('input', el.$inputEle.handle)
    }
  }
}

export default inputTrim
