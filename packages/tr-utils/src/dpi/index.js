/*
 * @Descripttion: 获取设备屏幕每英寸对应的像素个数
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-17 13:09:34
 */
function dom(callback = () => {}) {
  // create node
  const node = document.createElement('div')

  // set css
  node.style.cssText = `width: 1in; height: 1in; position: absolute; left: 0; top: 0; z-index: 2147483647; visibility: hidden;`

  // append to body
  document.body.appendChild(node)

  // running callback
  const result = callback(node)

  // remove node
  node.parentNode.removeChild(node)

  // exports
  return result
}

export function dpi() {
  const dpi = 96
  // in deviceXDPI
  if (window.devicePixelRatio) {
    return {
      x: dpi * window.devicePixelRatio,
      y: dpi * window.devicePixelRatio
    }
  }

  // use dom
  return dom(node => ({
    x: parseInt(node.offsetWidth),
    y: parseInt(node.offsetHeight)
  }))
}
