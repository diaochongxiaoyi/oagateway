const version = require('element-ui/package.json').version // element-ui version from node_modules

class Theme {
  constructor(themeColor = '#409EFF', theme = 'dark') {
    this.ORIGINAL_THEME = '#409EFF'
    this.oldColor = '#409EFF'
    this.themeColor = themeColor
    this.theme = theme
    this.chalk = ''
    this.getCSSString()
  }
  changeTheme(theme, color) {
    window.document.documentElement.setAttribute('data-theme', theme)
    const themeCluster = this.getThemeCluster(color.replace('#', ''))
    const oldCluster = this.getThemeCluster(this.oldColor.replace('#', ''))

    const styles = [].slice.call(document.querySelectorAll('style')).filter(style => {
      const text = style.innerText
      return new RegExp(this.oldColor, 'i').test(text) && !/Chalk Variables/.test(text)
    })
    console.log(styles)
    styles.forEach(style => {
      const { innerText } = style
      if (typeof innerText !== 'string') return
      style.innerText = this.updateStyle(innerText, oldCluster, themeCluster)
    })
    const originalCluster = this.getThemeCluster(this.ORIGINAL_THEME.replace('#', ''))
    const newStyle = this.updateStyle(this.chalk, originalCluster, themeCluster)
    let styleTag = document.getElementById('chalk-style')
    if (!styleTag) {
      styleTag = document.createElement('style')
      styleTag.setAttribute('id', 'chalk-style')
      document.head.appendChild(styleTag)
    }
    styleTag.innerText = newStyle

    this.oldColor = color
    this.theme = theme
  }
  getHandler(color, oldColor) {
    const themeCluster = this.getThemeCluster(color.replace('#', ''))
    const originalCluster = this.getThemeCluster(oldColor.replace('#', ''))
    const newStyle = this.updateStyle(this.chalk, originalCluster, themeCluster)
    let styleTag = document.getElementById('chalk-style')
    if (!styleTag) {
      styleTag = document.createElement('style')
      styleTag.setAttribute('id', 'chalk-style')
      document.head.appendChild(styleTag)
    }
    styleTag.innerText = newStyle
  }
  getCSSString(callback) {
    window.document.documentElement.setAttribute('data-theme', 'dark')
    const url = `https://cdn.jxcc.com/element-ui/${version}/index.css`
    const xhr = new XMLHttpRequest()
    xhr.onreadystatechange = () => {
      if (xhr.readyState === 4 && xhr.status === 200) {
        this.chalk = xhr.responseText.replace(/@font-face{[^}]+}/, 'chalk-style')
        this.changeTheme(this.theme, this.themeColor)
      }
    }
    xhr.open('GET', url)
    xhr.send()
  }
  updateStyle(style, oldCluster, newCluster) {
    let newStyle = style
    oldCluster.forEach((color, index) => {
      newStyle = newStyle.replace(new RegExp(color, 'ig'), newCluster[index])
    })
    return newStyle
  }
  getThemeCluster(theme) {
    const tintColor = (color, tint) => {
      let red = parseInt(color.slice(0, 2), 16)
      let green = parseInt(color.slice(2, 4), 16)
      let blue = parseInt(color.slice(4, 6), 16)

      if (tint === 0) {
        // when primary color is in its rgb space
        return [red, green, blue].join(',')
      } else {
        red += Math.round(tint * (255 - red))
        green += Math.round(tint * (255 - green))
        blue += Math.round(tint * (255 - blue))

        red = red.toString(16)
        green = green.toString(16)
        blue = blue.toString(16)

        return `#${red}${green}${blue}`
      }
    }

    const shadeColor = (color, shade) => {
      let red = parseInt(color.slice(0, 2), 16)
      let green = parseInt(color.slice(2, 4), 16)
      let blue = parseInt(color.slice(4, 6), 16)

      red = Math.round((1 - shade) * red)
      green = Math.round((1 - shade) * green)
      blue = Math.round((1 - shade) * blue)

      red = red.toString(16)
      green = green.toString(16)
      blue = blue.toString(16)

      return `#${red}${green}${blue}`
    }

    const clusters = [theme]
    for (let i = 0; i <= 9; i++) {
      clusters.push(tintColor(theme, Number((i / 10).toFixed(2))))
    }
    clusters.push(shadeColor(theme, 0.1))
    return clusters
  }
}

export default Theme
