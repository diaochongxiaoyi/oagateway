/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-03-30 14:19:27
 */
import { systemCode } from '@/settings'
import { commonGet } from '@/utils/common-request'
import { SetSessionStorage } from '../../utils/index'
const state = {
  // 系统id
  systemId: '',
  // 用户信息
  sysuser: {},
  // 用户系统列表
  sysuserorg: [],
  userorg: [],
  // 业务实体id
  buss_organ_id: '',
  // 用户所在子部门
  deptId: '',
  token: '',
  // 是否加载菜单
  loadMenus: true,
  // 是否关闭菜单侧边栏
  showAside: true,
  // 用于keep-live返回列表刷新
  refresh: false,
  // 显示附件预览弹窗
  showFilePreview: false,
  // 预览附件Url
  fileUrl: '',
  // 流程归档事件回调
  showArchiveEvent: false,
  // 流程归档事件回调
  processInfo: {},
  dictCode: '',
  dictEidt: true,
  publicKey: '',
  privateKey: '',
  thirdSecretKey: ''
}

const mutations = {
  // 设置流程归档事件回调
  SET_ARCHIVE_EVENT: (state, processInfo, type) => {
    state.dictCode = type
    state.processInfo = processInfo
    state.showArchiveEvent = true
  },
  SET_ARCHIVE_TYPE: (state, type) => {
    state.dictCode = type
  },
  SET_ARCHIVE_EDIT: (state, idEditDisabled) => {
    state.dictEidt = idEditDisabled
  },
  SET_ARCHIVE_VISIBLE: (state, showArchiveEvent) => {
    state.showArchiveEvent = showArchiveEvent
  },
  // 设置附件预览弹窗
  SET_PREVIEW_FILE: (state, fileUrl) => {
    state.fileUrl = fileUrl
    state.showFilePreview = true
  },
  SET_PREVIEW_VISIBLE: (state, showFilePreview) => {
    state.showFilePreview = showFilePreview
  },
  // 设置系统id
  SET_SYSTEM_ID: (state, systemId) => {
    state.systemId = systemId
  },
  SET_TOKEN: (state, token) => {
    state.token = token
  },
  // 列表刷新状态
  REFRESH: (state, status) => {
    state.refresh = status
  },
  // 是否能加载菜单
  SET_LOAD_MENU: (state, loadMenus) => {
    state.loadMenus = loadMenus || false
  },
  // 修改 展开/收起 菜单
  CHANGE_SIDEBAR: (state, status) => {
    state.showAside = status
  },
  //查询用户组织id
  SAVE_USER_MENU_ROLE_ORG: (state, data) => {
    state.userorg = data
  },
  // 保存用户信息
  SAVE_USER: (state, data) => {
    // 用户信息
    state.sysuser = data.sysuser
    // 用户系统集合
    state.sysuserorg = data.sysuserorg
    // 获取系统id 和 默认业务实体id
    const systems = data.sysuserorg.filter(item => item.syscode === systemCode)
    // 系统id
    state.systemId = systems?.[0]?.sysid ?? ''
    // 业务实体id
    state.buss_organ_id = systems?.[0]?.buss_organ_id ? Number(systems?.[0]?.buss_organ_id) : ''
    // 部门id
    state.deptId = data.sysuser?.deptId ?? ''
    // 修改最近登录用户 用于登录界面的回显
    localStorage.setItem('recentUserName', data.sysuser.username)
    // 允许加载菜单
    state.loadMenus = true
  },
  CLEAR_USER: state => {
    // 用户信息
    state.sysuser = {}
    // 用户系统集合
    state.sysuserorg = []
    state.userorg = []
    // token
    state.token = ''
    // 清空业务实体
    state.buss_organ_id = ''
  },
  // 修改TOKEN
  CHANGE_TOKEN: (state, token) => {
    state.token = token
  },
  // 设置业务实体
  SET_CURRENT_BUSS_ORGAN_ID: (state, id) => {
    state.buss_organ_id = id
  },
  SET_SYSAESKEY_INFO: (state, obj) => {
    state.publicKey = obj.publicKey
    state.privateKey = obj.privateKey
    state.thirdSecretKey = obj.thirdSecretKey
    SetSessionStorage('publicKey', obj.publicKey)
    SetSessionStorage('privateKey', obj.privateKey)
  }
}

const actions = {
  // 展开/收起 菜单
  changeSideBar({ commit, state }) {
    commit('CHANGE_SIDEBAR', !state.showAside)
  },
  // 获取要预览的文件
  fetchPreviewFile({ commit, state, dispatch }, file) {
    commonGet('common', 'getPreviewLink', { filePath: file.filePath }).then(res => {
      if (res && res.code === 200) {
        commit('SET_PREVIEW_FILE', res.result.clean)
      }
    })
  },
  workFlowArchiveEvent({ commit, state }, processInfo) {
    //这里应该是调用详情接口，然后把数据传给弹窗
    // console.log('processInfo', processInfo)
    commit('SET_ARCHIVE_EVENT', processInfo)
  },
  workFlowArchiveType({ commit, state }, type) {
    //这里应该是调用详情接口，然后把数据传给弹窗
    console.log('type', type)
    commit('SET_ARCHIVE_TYPE', type)
  },
  workFlowArchiveEdit({ commit, state }, idEditDisabled) {
    //这里应该是调用详情接口，然后把数据传给弹窗
    commit('SET_ARCHIVE_EDIT', idEditDisabled)
  },
  getAllPublicKey({ commit, state }) {
    commonGet('base', 'getSystemId', { sysCode: 'oaGateway' }).then(res => {
      if (res && res.code === 200) {
        if (res.result.records[0]?.id) {
          commonGet('base', 'getAllSysAesKeyInfo', { id: res.result.records[0].id }).then(response => {
            commit('SET_SYSAESKEY_INFO', response.result)
          })
        }
      }
    })
  }
}

export default {
  // namespaced: true,
  state,
  mutations,
  actions
}
