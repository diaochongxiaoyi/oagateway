/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-12 16:55:17
 */
import Vue from 'vue'
import Router from 'vue-router'
import newMatters from './new-matters.vue'

Vue.use(Router)

export default new Router({
  //去掉浏览器后面的“#”
  mode: 'history',
  routes: [
    {
      path: '/newMatters',
      name: 'newMatters',
      component: newMatters
    }
  ]
})
