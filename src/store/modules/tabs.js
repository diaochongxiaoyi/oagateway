/*
 * @Descripttion: 标签tabs store
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-08 15:02:05
 */
const state = {
  editableTabs: []
}
const mutations = {
  // 添加tab标签
  ADD_TABS: (state, view) => {
    if (state.editableTabs.some(v => v.fullPath === view.fullPath)) return
    state.editableTabs.push(
      Object.assign({}, view, {
        name: view.meta.title || 'no-name'
      })
    )
  },
  // 更新单个tab标签
  UPDATE_TABS: (state, view) => {
    for (let v of state.editableTabs) {
      if (v.fullPath === view.fullPath) {
        v = Object.assign(v, view)
        break
      }
    }
  },
  // 更新tab数组
  UPDATE_EDITABLE_TABS: (state, data) => {
    state.editableTabs = data
  },
  // 删除tab标签
  DEL_TABS: (state, view) => {
    for (const [i, v] of state.editableTabs.entries()) {
      if (v.fullPath === view.fullPath) {
        state.editableTabs.splice(i, 1)
        break
      }
    }
  },
  // 删除全部tab标签
  DEL_ALL_TABS: state => {
    state.editableTabs = []
  }
}
const actions = {
  /**
   * 更新标签名
   * @param {*} param0
   * @param {*} param1
   */
  updateTabName({ commit }, { route, name }) {
    if (name) {
      commit('UPDATE_TABS', { fullPath: route.fullPath, name: name })
    }
  },
  // 添加标签
  addTab({ commit }, view) {
    commit('ADD_TABS', view)
  },
  // 更新标签
  updateTab({ commit }, view) {
    commit('UPDATE_TABS', view)
  },
  // 删除标签 单个
  delTab({ commit, state }, view) {
    return new Promise(resolve => {
      const tableTabs = state.editableTabs.filter(it => it.fullPath != view.fullPath)
      commit('UPDATE_EDITABLE_TABS', tableTabs)
      resolve([...tableTabs])
    })
  },
  // 删除 标签
  delTabWithType({ commit, state }, data) {
    return new Promise(resolve => {
      // type all left right  other
      const { tabIndex, type } = data
      let tableTabs = []
      if (type == 'all') {
        // 关闭所有
        tableTabs = []
      } else if (data.type == 'left') {
        // 关闭左边
        tableTabs = state.editableTabs.slice(tabIndex, state.editableTabs.length)
      } else if (data.type == 'right') {
        // 关闭右边
        tableTabs = state.editableTabs.slice(0, tabIndex + 1)
      } else if (data.type == 'other') {
        // 关闭其他
        tableTabs = [state.editableTabs[tabIndex]]
      }
      // 首页不能删
      if (!tableTabs.find(item => item.path === '/dashboard')) {
        tableTabs.unshift({
          name: '首页',
          path: '/dashboard',
          fullPath: '/dashboard',
          meta: { title: '首页' }
        })
      }
      commit('UPDATE_EDITABLE_TABS', tableTabs)
      resolve([...tableTabs])
    })
  },
  // 删除全部标签
  delAllTab({ commit, state }) {
    return new Promise(resolve => {
      commit('DEL_ALL_TABS')
      resolve([...state.editableTabs])
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
