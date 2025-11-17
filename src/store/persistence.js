export default (options = {}) => {
  const storage = options.storage || (window && window.localStorage)
  const key = options.key || 'vuex-storage-persistence'
  const encryption = options.encryption || false
  const paths = options.paths || [] // 需要做数据持久化的模块，只能以模块为维度
  const beforeSetState = options.beforeSetState || '' // 同步store前的方法处理，参数为获取的storage中的值
  // 获取state的值
  const getState = (key, storage) => {
    let value = storage.getItem(key)
    if (encryption) value = window.decodeURIComponent(window.atob(value))
    try {
      let stateJson = JSON.parse(value)
      // 如果存在该方法，先执行方法，参数为获取的storage中的值
      if (beforeSetState) {
        stateJson = beforeSetState(JSON.parse(value))
      }
      return typeof value !== 'undefined' ? stateJson : undefined
    } catch (err) {
      console.warn(err)
    }
    return undefined
  }
  // 设置state的值
  const setState = (key, state, storage) => {
    let newJson = {}
    // 判断是否设置了需要做持久化的模块，默认所有模块都做数据持久化
    if (paths && paths.length > 0) {
      paths.forEach(item => {
        newJson[item] = state[item]
      })
    } else {
      newJson = { ...state }
    }

    let dataString = JSON.stringify(newJson)
    if (encryption) dataString = window.btoa(window.encodeURIComponent(dataString))
    storage.setItem(key, dataString)
  }
  return store => {
    // 初始化时获取数据，如果有的话，把原来的vuex的state替换掉
    // 从缓存内获取值并合并到store中
    const data = Object.assign(store.state, getState(key, storage))

    if (data) {
      // 如果存在data,反向初始化一下storage
      setState(key, data, storage)
      // 同时讲合并来的数据还给store
      store.replaceState(data)
    }
    // 订阅 store 的 mutation。handler 会在每个 mutation 完成后调用，
    // 接收 mutation 和经过 mutation 后的状态作为参数
    store.subscribe((mutation, state) => {
      setState(key, state, storage)
    })
  }
}
