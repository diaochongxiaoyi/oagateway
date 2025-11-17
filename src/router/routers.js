/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-05-18 20:33:45
 */
import router from './index'
import store from '@/store'

// 白名单 免登录页面
const whiteList = ['/login']

router.beforeEach((to, from, next) => {
  if (store.state.user.token === '') {
    if (whiteList.indexOf(to.path) !== -1) {
      next()
    } else {
      // 否则全部重定向到登录页
      next({
        path: '/login',
        query: {
          redirect: to.fullPath
        }
      })
    }
  } else {
    if (store.getters.loadMenus) {
      store.commit('SET_LOAD_MENU', false)
      // 根据系统id 和 业务实体id 获取菜单和按钮配置
      const params = {
        sysid: store.getters.systemId
      }
      store.dispatch('permission/getUserPermission', params).then(() => {
        next({ ...to, replace: true })
      })
      // .catch(res => {
      //   debugger
      //   next({
      //     path: '/login',
      //   })
      // })
    } else {
      next()
    }
  }
})

router.afterEach(() => {})
