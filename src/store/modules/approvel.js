const state = {
  myStartMarkId: '',
  myTodoMarkId: '',
  myDoneMarkId: ''
}

const mutations = {
  setMyStartMarkId(state, payload) {
    state.myStartMarkId = payload
  },
  setMyTodoMarkId(state, payload) {
    state.myTodoMarkId = payload
  },
  setMyDoneMarkId(state, payload) {
    state.myDoneMarkId = payload
  }
}

export default {
  // namespaced: true,
  state,
  mutations
}
