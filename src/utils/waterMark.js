/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-01-13 09:29:54
 */
const watermark = {}

let currentLeaveLeftMargin = false
let currentFullSrc = true
let watermarkId = null

const setWatermark = (text, sourceBody, leaveLeftMargin = true, fullSrc = false) => {
  const id = Math.random() * 10000 + '-' + Math.random() * 10000 + '/' + Math.random() * 10000

  if (document.getElementById(id) !== null) {
    document.body.removeChild(document.getElementById(id))
  }

  const can = document.createElement('canvas')
  // 增加水印之间的左右间距
  can.width = 240
  // 增加水印之间的上下间距
  can.height = 160

  const cans = can.getContext('2d')
  cans.rotate((-20 * Math.PI) / 180)
  cans.font = '15px Vedana'
  cans.fillStyle = 'rgba(0, 0, 0, .2)'
  cans.textAlign = 'left'
  cans.textBaseline = 'Middle'
  cans.fillText(text, can.width / 20, can.height)

  const water_div = document.createElement('div')
  water_div.id = id
  water_div.className = 'watermarkClass'
  water_div.style.pointerEvents = 'none'
  water_div.style.background = 'url(' + can.toDataURL('image/png') + ') left top repeat'
  water_div.style.width = fullSrc ? '100%' : leaveLeftMargin ? 'calc(100% - 200px)' : 'calc(100% - 64px)'
  water_div.style.height = 'calc(100% - 180px)' // 初始高度，减去标题导航的高度
  water_div.style.position = 'fixed'
  water_div.style.top = fullSrc ? '0px' : '180px' // 初始位置，标题导航的高度
  // water_div.style.left = fullSrc ? '0px' : leaveLeftMargin ? '200px' : '64px'
  water_div.style.left = '100px'
  water_div.style.zIndex = '100000'
  water_div.style.opacity = '0.5'
  water_div.style.pointerEvents = 'none'

  document.body.appendChild(water_div)

  const adjustWatermark = () => {
    if (window.scrollY >= 180) {
      water_div.style.top = '0'
      water_div.style.height = '100%'
    } else {
      water_div.style.top = `${180 - window.scrollY}px`
      water_div.style.height = `calc(100% - ${180 - window.scrollY}px)`
    }
  }

  window.addEventListener('scroll', adjustWatermark)

  watermarkId = id
  return id
}

/**
 *  该方法只允许调用一次
 *  @param:
 *  @text == 水印内容
 *  @sourceBody == 水印添加的位置，不传就是body
 *  @leaveLeftMargin == 是否留左边200px的间距
 *  @fullSrc == 是否全屏
 * */
watermark.set = (text, sourceBody, leaveLeftMargin = true, fullSrc = false) => {
  currentLeaveLeftMargin = leaveLeftMargin
  currentFullSrc = fullSrc
  const existingWatermark = document.querySelector('.watermarkClass')
  if (existingWatermark) {
    existingWatermark.remove()
  }
  if (text == '') {
    return
  }
  setWatermark(text, sourceBody, currentLeaveLeftMargin, currentFullSrc)
}

export default watermark
