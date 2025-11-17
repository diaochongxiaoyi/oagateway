const modulesFiles = require.context('./modules', true, /\.js$/)

// you do not need `import app from './modules/app'`

const api = modulesFiles.keys().reduce((modules, modulePath) => {
  const moduleName = modulePath.replace(/^\.\/(.*)\.\w+$/, '$1')
  const value = modulesFiles(modulePath)
  modules[moduleName] = value.default
  return modules
}, {})

export default api
