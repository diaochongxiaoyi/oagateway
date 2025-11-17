/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 16:32:22
 */
const setModules = {} // 设置模块
const dataModules = {} // 数据模块
function importComponentSettingConfig(files) {
  files
    .keys()
    .filter(key => {
      return key.match(/settingConfig/)
    })
    .forEach(key => {
      const reg = new RegExp('(.\\/)(.*)(\\/)')
      let moduleName = key.match(reg)[0].replace(/(\.\/)|(\/)/g, '')
      moduleName = moduleName.replace(moduleName[0], moduleName[0].toLowerCase())
      setModules[moduleName] = files(key).settingConfig
      dataModules[moduleName] = files(key).dataConfig
    })
}
importComponentSettingConfig(require.context('@/designModule/BasicComponents', true, /\.js$/))
importComponentSettingConfig(require.context('@/designModule/Borders', true, /\.js$/))
importComponentSettingConfig(require.context('@/designModule/Decorations', true, /\.js$/))
importComponentSettingConfig(require.context('@/designModule/ListComponents', true, /\.js$/))
importComponentSettingConfig(require.context('@/designModule/CarouselComponents', true, /\.js$/))
export { setModules, dataModules }
