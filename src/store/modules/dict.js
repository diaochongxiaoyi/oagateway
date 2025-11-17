/*
 * @Descripttion:  字典缓存
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-05-18 20:33:45
 */
import { commonGet } from '@/utils/common-request'
const state = {
  dictionaryData: {},
  permissionsDictionaryData: {},
  dictionaryRecord: {} // 字典缓存
}
const mutations = {
  setDictionaryData(state, payload) {
    state.dictionaryData = payload
  },
  setPermissionsDictionaryData(state, payload) {
    state.permissionsDictionaryData = payload
  },
  setDictionaryRecord(state, payload) {
    Object.assign(state.dictionaryRecord, payload)
  }
}
const actions = {
  getDictionaryList({ commit, dispatch }) {
    commonGet('common', 'dictDataTreeList', {}, {}, true)
      .then(res => {
        console.log(res)
        if (res.code === 200) {
          const arr = res.result
          const _obj = {}
          arr.forEach(function (items) {
            _obj[items.dictType] = items.child
          })
          let _string = JSON.stringify(_obj)
          _string = _string.replace(RegExp('value', 'g'), 'label')
          _string = _string.replace(RegExp('code', 'g'), 'value')
          localStorage.setItem('dictionaryList', _string)
          commit('setDictionaryData', JSON.parse(_string))
        }
      })
      .catch(error => {
        console.log(error)
      })
  },
  // 获取字典数据
  getDictionaryData({ commit }) {
    commonGet('base', 'dictDataTreeList', {}, {}, true)
      .then(res => {
        // console.log(res)
        if (res.code === 200) {
          const JSON = {}
          res.result.forEach(item => {
            if (!JSON[item.type]) {
              JSON[item.type] = []
            }
            JSON[item.type].push(item)
          })
          state.dictionaryData = { ...JSON }
          commit('setDictionaryData', { ...JSON })
          commonGet('base', 'getUserDataField', {}, {}, true).then(data => {
            if (data.code === 200) {
              commit('setPermissionsDictionaryData', data.result)
              const dictData = state.dictionaryData
              const permissionsData = {}
              try {
                for (const i in data.result) {
                  data.result[i].forEach(k => {
                    console.log(k)
                    dictData[i].forEach(item => {
                      if (item.code === k) {
                        if (!permissionsData[k + '~permissions']) {
                          permissionsData[k + '~permissions'] = []
                        }
                        permissionsData[k + '~permissions'].push({
                          code: k,
                          description: item.description,
                          name: item.name,
                          sortNo: item.sortNo,
                          type: k + '~permissions'
                        })
                      }
                    })
                  })
                }
              } catch (error) {
                console.log(error)
              }
              commit('setDictionaryData', { ...dictData, ...permissionsData })
            }
          })
        }
      })
      .catch(error => {
        console.log(error)
      })
  }
}
export default {
  // namespaced: true,
  state,
  mutations,
  actions
}
