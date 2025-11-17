/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-03-30 14:19:27
 */
import { commonGet } from '@/utils/common-request'
import { cloneDeep } from 'lodash'
import utils from '@/utils/lib'
import { resetRouterWithMenu } from '@/router'

const permission = {
  namespaced: true,
  state: {
    // 权限菜单
    permissionRoute: [],
    // 权限按钮
    permissionButton: [],
    showBackgroundBtn: false
  },
  mutations: {
    SET_PREMISSION_ROUTE: (state, menuTree) => {
      state.permissionRoute = menuTree
    },
    SET_PREMISSION_BUTTON: (state, buttons) => {
      state.permissionButton = buttons
    },
    setShowBackgroundBtn: (state, showBackgroundBtn) => {
      state.showBackgroundBtn = showBackgroundBtn
    }
  },
  actions: {
    // 根据用户获取权限 路由和按钮权限
    getUserPermission({ commit, state, dispatch }, params) {
      return new Promise((resolve, reject) => {
        commonGet('base', 'newMenuByUser', params)
          .then(res => {
            // 检查是否有菜单权限配置
            // if (res?.result?.menu === ) {
            //   // window.ELEMENT.Message({ message: '没有权限，请联系管理员开通', type: 'error' })
            //   // reject('没有权限，请联系管理员开通')
            //   resolve()
            // }
            // 检查是否有菜单权限配置
            let temp = []
            if (res.result.menu.length > 0) {
              temp = res.result.menu.filter(o => {
                return o.menuurl === '/manageBackend'
              })
              if (temp.length > 0) {
                commit('setShowBackgroundBtn', true)
              }
              // 菜单
              const menu = cloneDeep(res.result.menu)
              commit('SET_PREMISSION_ROUTE', menu)
              // 按钮
              const buttons = res.result.button.filter(it => it.uniqueq).map(it => it.uniqueq)
              commit('SET_PREMISSION_BUTTON', buttons)
              // 非本地开发重置路由
              if (process.env.NODE_ENV !== 'development') {
                // 菜单按钮 全量数据
                const allbuth = cloneDeep(res.result.allbuth)
                const menuMap = new Map()
                utils.tree.treeEach(allbuth, node => {
                  if (node.menuurl) {
                    menuMap.set(node.menuurl, node)
                  }
                })
                resetRouterWithMenu(menuMap)
              }
              resolve()
            } else {
              commit('setShowBackgroundBtn', false)
              resolve()
            }
          })
          .catch(err => {
            reject(err)
          })
      })
    }
  }
}

export default permission
