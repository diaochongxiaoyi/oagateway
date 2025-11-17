import { commonGet } from '@/utils/common-request'
import dayjs from 'dayjs'

const state = {
  state: null,
  startTime: null,
  endTime: null,
  takeEffect: false,
  designIndex: null
}

const mutations = {
  // 设置系统id
  SET_STATE: (state, value) => {
    state.state = value
  },
  SET_TIME: (state, time) => {
    if (time.length > 0) {
      state.startTime = time[0]
      state.endTime = time[1]
    }
  },
  setDesignIndex: (state, value) => {
    state.designIndex = value
  }
}

const actions = {
  getPageSetting({ commit, dispatch }) {
    commonGet('pageSetting', 'getOneGrayInfo').then(res => {
      if (res.code === 200 && res.result) {
        commit('SET_STATE', res.result.state)
        commit('SET_TIME', [res.result.startTime, res.result.endTime])

        if (res.result.state === '1') {
          if (state.startTime && state.endTime) {
            if (dayjs().valueOf() > dayjs(state.startTime).valueOf() && dayjs().valueOf() < dayjs(state.endTime).valueOf()) {
              const htmlNode = document.querySelector('#htmlStyle')
              htmlNode.style.filter = 'grayscale(100%)'
              state.takeEffect = true
            } else {
              const htmlNode = document.querySelector('#htmlStyle')
              htmlNode.style.filter = 'grayscale(0%)'
              state.takeEffect = false
            }
          }
        } else {
          const htmlNode = document.querySelector('#htmlStyle')
          htmlNode.style.filter = 'grayscale(0%)'
          state.takeEffect = false
        }
      }
    })
  },
  savePageSetting({ commit, dispatch }) {
    return new Promise((resolve, reject) => {
      commonGet('pageSetting', 'getOneGrayInfo').then(res => {
        if (res.code === 200 && res.result) {
          commit('SET_STATE', res.result.state)
          commit('SET_TIME', [res.result.startTime, res.result.endTime])
          if (res.result.state === '1') {
            if (state.startTime && state.endTime) {
              if (dayjs().valueOf() > dayjs(state.startTime).valueOf() && dayjs().valueOf() < dayjs(state.endTime).valueOf()) {
                state.takeEffect = true
              } else {
                state.takeEffect = false
              }
            }
          } else {
            state.takeEffect = false
          }
          resolve()
        }
      })
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
