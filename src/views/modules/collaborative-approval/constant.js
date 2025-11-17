/*
 * @Descripttion: 维护协同审批的常量
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-04-12 10:20:36
 */
const BASE_URL = '/collaborative-approval'
export const URL = {
  approvTabsURL: {
    desc: '待办详情页',
    url: BASE_URL + '/approv-taps',
    path: 'approv-taps',
    component: () => import('./approv-taps.vue')
  },
  starWorkflowURL: {
    desc: '发起流程',
    url: BASE_URL + '/start-workflow',
    path: 'star-workflow',
    component: () => import('./start-workflow.vue')
  },
  doneDetailURL: {
    desc: '已办详情页',
    url: '/workflow-instance/doneDetail',
    path: 'done-detail',
    component: () => import('./done-detail.vue')
  },
  approvTapsURL: {
    desc: '已办详情页',
    url: BASE_URL + '/approv-taps',
    path: 'approv-taps',
    component: () => import('./approv-taps.vue')
  },
  todoListURL: {
    desc: '待办详情页',
    url: BASE_URL + '/todo-list',
    path: 'todo-list',
    component: () => import('./todo-list.vue')
  },
  doneListURL: {
    desc: '已办详情页',
    url: BASE_URL + '/done-list',
    path: 'done-list',
    component: () => import('./done-list.vue')
  }
}
