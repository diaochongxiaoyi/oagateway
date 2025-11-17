/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-02 14:43:15
 */
/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-22 23:24:01
 */
import Layout from '@/views/layout'
import store from '@/store'
export default [
  {
    path: '/login',
    meta: { title: '登录', noCache: true },
    component: () => import('@/views/login'),
    hidden: true
  },
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path*',
        component: () => import('@/views/features/redirect')
      }
    ]
  },
  {
    path: '/',
    component: Layout,
    redirect: '/design-manage/net-design/module/preview',
    children: [
      {
        path: '/dashboard',
        meta: { title: '首页' },
        component: () => import('@/views/dashboard')
      }
    ]
  },

  {
    path: '/error-page',
    component: () => import('@/views/modules/error-page/index.vue')
  },
  {
    path: '/error',
    component: () => import('@/views/layout'),
    redirect: 'noRedirect',
    name: 'ErrorPages',
    hidden: true,
    meta: {
      title: 'Error Pages',
      icon: '404'
    },
    children: [
      {
        path: '/401',
        component: () => import('@/views/error-page/401'),
        name: 'Page401',
        meta: {
          title: '401',
          noCache: true
        }
      },
      {
        path: '/404',
        component: resolve => require([`@/views/error-page/404`], resolve),
        name: 'Page404',
        meta: {
          title: '404',
          noCache: true
        }
      },
      {
        path: '/405',
        component: resolve => require([`@/views/error-page/405`], resolve),
        name: 'Page405',
        meta: {
          title: '405',
          noCache: true
        }
      }
    ]
  },
  { path: '*', redirect: '/404', hidden: true },
  {
    path: '/design-manage/net-design/module/preview',
    component: () => import('@/views/modules/design-manage/net-design/module/preview.vue')
  },

  {
    path: '/baseSearch',
    component: () => import('@/views/modules/design-manage/net-design/module/SearchResult.vue')
  },
  {
    path: '/design-manage/net-design/module/index',
    component: () => import('@/views/modules/design-manage/net-design/module/index.vue')
  },
  {
    path: '/innerEmail',
    component: () => import('@/views/modules/innerEmail/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'toDos'
      },
      {
        path: 'itemView',
        name: 'itemView',
        component: () => import('@/views/modules/innerEmail/item-view.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerEmail/itemView')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'newMatters',
        name: 'newMatters',
        component: () => import('@/views/modules/innerEmail/new-matters.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerEmail/newMatters')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'toDos',
        meta: {
          keepAlive: true
        },
        name: 'toDos',
        component: () => import('@/views/modules/innerEmail/to-dos.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerEmail/toDos')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'doneList',
        meta: {
          keepAlive: true
        },
        name: 'doneList',
        component: () => import('@/views/modules/innerEmail/done-list.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerEmail/doneList')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },

      {
        path: 'todos-detail',
        name: 'todos-detail',
        component: () => import('@/views/modules/innerEmail/todos-detail.vue')
      },
      {
        path: 'email-search',
        name: 'todos-detail',
        component: () => import('@/views/modules/innerEmail/email-search.vue')
      },
      {
        path: 'recycling-detail',
        name: 'recycling-detail',
        component: () => import('@/views/modules/innerEmail/recycling-detail.vue')
      },
      {
        path: 'doneDetails',
        name: 'doneDetails',
        component: () => import('@/views/modules/innerEmail/done-details.vue')
      },
      {
        path: 'favoritesList',
        meta: {
          keepAlive: true
        },
        name: 'favoritesList',
        component: () => import('@/views/modules/innerEmail/favorites-list.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerEmail/favoritesList')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'draftBox',
        name: 'draftBox',
        component: () => import('@/views/modules/innerEmail/draft-box/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerEmail/draftBox')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'recyclingList',
        meta: {
          keepAlive: true
        },
        name: 'recyclingList',
        component: () => import('@/views/modules/innerEmail/recycling-list.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerEmail/recyclingList')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'itemClassificationAll',
        name: 'itemClassificationAll',
        component: () => import('@/views/modules/innerEmail/item-classific/item-classification-all.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerEmail/itemClassificationAll')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'itemClassification',
        name: 'itemClassification',
        meta: {
          keepAlive: true
        },
        component: () => import('@/views/modules/innerEmail/item-classific/item-classification.vue'),
        beforeEnter: (to, from, next) => {
          to.meta.from = from
          next()
        }
      },
      {
        path: 'itemClassificationDetails',
        name: 'itemClassificationDetails',
        component: () => import('@/views/modules/innerEmail/item-classific/item-classification-details.vue')
      },
      {
        path: 'favoritesDetails',
        name: 'favoritesDetails',
        component: () => import('@/views/modules/innerEmail/favorites/favorites-details.vue')
      }
    ]
  },
  {
    path: '/informSubmission',
    component: () => import('@/views/modules/informSubmission/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'leaveAdd'
      },
      {
        path: 'leaveAdd',
        name: '出差请假报备',
        component: () => import('@/views/modules/informSubmission/leaveAdd.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/informSubmission/leaveAdd')) {
            next()
          } else {
            next('/error/404')
          }
        }
      },
      {
        path: 'leaveList',
        name: '出差请假查询',
        component: () => import('@/views/modules/informSubmission/leaveList.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/informSubmission/leaveList')) {
            next()
          } else {
            next('/error/404')
          }
        }
      },
      {
        path: 'dutyAdd',
        name: '值班信息报送',
        component: () => import('@/views/modules/informSubmission/dutyAdd.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/informSubmission/dutyAdd')) {
            next()
          } else {
            next('/error/404')
          }
        }
      },
      {
        path: 'dutyList',
        meta: {
          keepAlive: true
        },
        name: '值班信息查询',
        component: () => import('@/views/modules/informSubmission/dutyList.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/informSubmission/dutyList')) {
            next()
          } else {
            next('/error/404')
          }
        }
      },
      {
        path: 'dutyMessage',
        name: '值班信息详情',
        component: () => import('@/views/modules/informSubmission/dutyMessage.vue')
      },
      {
        path: 'tripMessage',
        name: '出差信息详情',
        component: () => import('@/views/modules/informSubmission/tripMessage.vue')
      }
    ]
  },
  {
    path: '/userSetting',
    component: () => import('@/views/modules/userSetting/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'userInform'
      },
      {
        path: 'emailModManage',
        name: 'emailModManage',
        component: () => import('@/views/modules/userSetting/email-mod-manage.vue')
      },
      {
        path: 'emailModNeworedit',
        name: 'emailModNeworedit',
        component: () => import('@/views/modules/userSetting/email-mod-neworedit.vue')
      },
      {
        path: 'userInform',
        name: 'userInform',
        component: () => import('@/views/modules/userSetting/user-inform.vue')
      },
      {
        path: 'changePassword',
        name: 'changePassword',
        component: () => import('@/views/modules/userSetting/change-password.vue')
      }
    ]
  },
  {
    path: '/workReport',
    name: '工作汇报',
    component: () => import('@/views/modules/work-report/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'reportAdd'
      },
      {
        path: 'reportAdd',
        name: 'reportAdd',
        component: () => import('@/views/modules/work-report/report-add.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/workReport/reportAdd')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'reportAddform',
        name: '汇报填写',
        component: () => import('@/views/modules/work-report/report-add-form.vue')
        // beforeEnter: (to, from, next) => {
        //   if (store.getters.permissionButton.includes('/workReport/reportAdd')) {
        //     next()
        //   } else {
        //     next('/error-page')
        //   }
        // }
      },
      {
        path: 'formDesign',
        name: '模板设计',
        component: () => import('@/views/modules/work-report/form-design.vue')
      },
      {
        path: 'reportCount',
        name: '汇报统计',
        component: () => import('@/views/modules/work-report/report-count.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/workReport/reportCount')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'reportList',
        name: '汇报查看',
        component: () => import('@/views/modules/work-report/report-list.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/workReport/reportList')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'reportTemplate',
        name: '汇报模板',
        component: () => import('@/views/modules/work-report/report-template.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/workReport/reportTemplate')) {
            next()
          } else {
            next('/error-page')
          }
        }
      }
    ]
  },
  {
    path: '/knowledgeCenter',
    name: 'knowledgeCenter',
    component: () => import('@/views/modules/knowledge-center/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'mainPage'
      },
      {
        path: 'mainPage',
        name: 'mainPage',
        component: () => import('@/views/modules/knowledge-center/main-page.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/knowledgeCenter/mainPage')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'knowledgeList',
        name: 'knowledgeList',
        component: () => import('@/views/modules/knowledge-center/knowledge-list.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/knowledgeCenter/knowledgeList')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'myKnowledge',
        name: 'myKnowledge',
        component: () => import('@/views/modules/knowledge-center/my-knowledge.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/knowledgeCenter/myKnowledge')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'newKnowledge',
        name: 'newKnowledge',
        component: () => import('@/views/modules/knowledge-center/new-knowledge.vue'),
        beforeEnter: (to, from, next) => {
          console.log('beforeroute', to, from)
          next()
        }
      },
      {
        path: 'knowledgeView',
        name: 'knowledgeView',
        component: () => import('@/views/modules/knowledge-center/knowledge-view.vue')
      },
      {
        path: 'knowledgeSearch',
        name: 'knowledgeSearch',
        component: () => import('@/views/modules/knowledge-center/knowledge-search.vue')
      },
      // {
      //   path: 'knowledgeCenter/knowledgeManage',
      //   name: 'knowledgeManage',
      //   component: () => import('@/views/modules/knowledge-center/knowledge-manage.vue')
      // },
      {
        path: 'knewledgeManageList',
        name: 'knewledgeManageList',
        component: () => import('@/views/modules/knowledge-center/knowledgeManage/knewledgeList.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/knowledgeCenter/knewledgeManageList')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'labelManage',
        name: 'labelManage',
        component: () => import('@/views/modules/knowledge-center/knowledgeManage/labelManage.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/knowledgeCenter/labelManage')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'directoryManage',
        name: 'directoryManage',
        component: () => import('@/views/modules/knowledge-center/knowledgeManage/directoryManage.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/knowledgeCenter/directoryManage')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'knowledgeApproval',

        name: '知识审批',
        component: () => import('@/views/modules/knowledge-center/knowledgeManage/knowledgeApproval.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/knowledgeCenter/knowledgeApproval')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'knowledgeApprovalDetail',
        name: 'knowledgeApprovalDetail',
        component: () => import('@/views/modules/knowledge-center/knowledgeManage/knowledgeApprovalDetail.vue')
      },
      {
        path: 'recnetlyBrowsed',
        name: 'recnetlyBrowsed',
        component: () => import('@/views/modules/knowledge-center/recently-browsed.vue')
      }
    ]
  },
  {
    path: '/scheduleManagement',
    name: 'scheduleManagement',
    component: () => import('@/views/modules/scheduleManagement/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'mySchedule'
      },
      {
        path: 'mySchedule',
        name: 'mySchedule',
        component: () => import('@/views/modules/scheduleManagement/mySchedule/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/scheduleManagement/mySchedule')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'leaderSetting',
        name: 'leaderSetting',
        component: () => import('@/views/modules/scheduleManagement/leaderSetting/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/scheduleManagement/leaderSetting')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'leaderSchedule',
        name: 'leaderSchedule',
        component: () => import('@/views/modules/scheduleManagement/leaderSchedule/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/scheduleManagement/leaderSchedule')) {
            next()
          } else {
            next('/405')
          }
        }
      }
    ]
  },
  {
    path: '/meetingManage',
    name: 'meetingManage',
    component: () => import('@/views/modules/meeting-manage/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'myMeeting'
      },
      {
        path: 'myMeeting',
        name: 'myMeeting',
        component: () => import('@/views/modules/meeting-manage/my-meeting/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/meetingManage/myMeeting')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'addMeeting',
        name: 'addMeeting',
        component: () => import('@/views/modules/meeting-manage/my-meeting/add-meeting.vue')
      },
      {
        path: 'meetingDetail',
        name: 'meetingDetail',
        component: () => import('@/views/modules/meeting-manage/my-meeting/meeting-detail.vue')
      },
      {
        path: 'meetingReservation',
        name: 'meetingReservation',
        component: () => import('@/views/modules/meeting-manage/meeting-reservation/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/meetingManage/meetingReservation')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'meetingroomDetail',
        name: 'meetingroomDetail',
        component: () => import('@/views/modules/meeting-manage/meeting-reservation/meetingroom-detail.vue')
      },
      {
        path: 'meetingApproval',
        name: 'meetingApproval',
        component: () => import('@/views/modules/meeting-manage/meeting-approval/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/meetingManage/meetingApproval')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'approvalDetail',
        name: 'approvalDetail',
        component: () => import('@/views/modules/meeting-manage/meeting-approval/approval-detail.vue')
      },
      {
        path: 'meetingManage',
        name: 'meetingManage',
        component: () => import('@/views/modules/meeting-manage/meeting-manage/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/meetingManage/meetingManage')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'meetingManageDetail',
        name: 'meetingManageDetail',
        component: () => import('@/views/modules/meeting-manage/meeting-manage/meeting-detail.vue')
      },
      {
        path: 'occupancyDetail',
        name: 'occupancyDetail',
        component: () => import('@/views/modules/meeting-manage/meeting-manage/occupancy-detail.vue')
      },
      {
        path: 'meetingroomManage',
        name: 'meetingroomManage',
        component: () => import('@/views/modules/meeting-manage/meetingroom-manage/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/meetingManage/meetingroomManage')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'addMeetingroom',
        name: 'addMeetingroom',
        component: () => import('@/views/modules/meeting-manage/meetingroom-manage/add-meetingroom.vue')
      },
      {
        path: 'meetingSummary',
        name: 'meetingSummary',
        component: () => import('@/views/modules/meeting-manage/meeting-summary/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/meetingManage/meetingSummary')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'addSummary',
        name: 'addSummary',
        component: () => import('@/views/modules/meeting-manage/meeting-summary/add-summary.vue')
      },
      {
        path: 'summaryDetail',
        name: 'summaryDetail',
        component: () => import('@/views/modules/meeting-manage/meeting-summary/summary-detail.vue')
      },
      {
        path: 'summaryApproval',
        name: 'summaryApproval',
        component: () => import('@/views/modules/meeting-manage/summary-approval/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/meetingManage/summaryApproval')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'summaryApprovalDetail',
        name: 'summaryApprovalDetail',
        component: () => import('@/views/modules/meeting-manage/summary-approval/summary-approval.vue')
      }
    ]
  },
  {
    path: '/visitManage',
    name: 'visitManage',
    component: () => import('@/views/modules/visit-manage/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'visitApplication'
      },
      {
        path: 'visitApplication',
        name: 'visitApplication',
        component: () => import('@/views/modules/visit-manage/visit-application/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/visitManage/visitApplication')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'addVisit',
        name: 'addVisit',
        component: () => import('@/views/modules/visit-manage/visit-application/add-visit.vue')
      },
      {
        path: 'visitDetail',
        name: 'visitDetail',
        component: () => import('@/views/modules/visit-manage/visit-application/visit-detail.vue')
      },
      {
        path: 'visitApproval',
        name: 'visitApproval',
        component: () => import('@/views/modules/visit-manage/visit-approval/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/visitManage/visitApproval')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'approvalDetail',
        name: '来访审批详情',
        component: () => import('@/views/modules/visit-manage/visit-approval/approval-detail.vue')
      },
      {
        path: 'campusSetting',
        name: 'campusSetting',
        component: () => import('@/views/modules/visit-manage/campus-setting/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/visitManage/campusSetting')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'applicationRecords',
        name: 'applicationRecords',
        component: () => import('@/views/modules/visit-manage/application-records/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/visitManage/applicationRecords')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'verificationRecords',
        name: 'verificationRecords',
        component: () => import('@/views/modules/visit-manage/verification-records/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/visitManage/verificationRecords')) {
            next()
          } else {
            next('/405')
          }
        }
      }
    ]
  },
  {
    path: '/officeSupplies',
    name: 'officeSupplies',
    component: () => import('@/views/modules/officeSupplies/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'apply/apply/list'
      },
      {
        path: 'apply/apply/list',
        name: 'myApply',
        component: () => import('@/views/modules/officeSupplies/apply/apply/list'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/apply/apply/list')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'apply/apply/detail',
        name: 'detail',
        component: () => import('@/views/modules/officeSupplies/apply/apply/detail'),
        beforeEnter: (to, from, next) => {
          next()
        }
      },
      {
        path: 'apply/apply/add',
        name: 'addApply',
        component: () => import('@/views/modules/officeSupplies/apply/apply/add'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/apply/apply/add')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'supplies/supplies/detail',
        name: 'suppliesdetail',
        component: () => import('@/views/modules/officeSupplies/supplies/supplies/detail'),
        beforeEnter: (to, from, next) => {
          next()
        }
      },
      {
        path: 'supplies/supplies/add',
        name: 'addSupplies',
        component: () => import('@/views/modules/officeSupplies/supplies/supplies/add'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/supplies/supplies/add')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'category/category/list',
        name: 'category',
        component: () => import('@/views/modules/officeSupplies/category/category/list'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/category/category/list')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'category/category/detail',
        name: 'categorydetail',
        component: () => import('@/views/modules/officeSupplies/category/category/detail'),
        beforeEnter: (to, from, next) => {
          next()
        }
      },
      {
        path: 'apply/approval/list',
        name: 'approval',
        component: () => import('@/views/modules/officeSupplies/apply/approval/list'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/apply/approval/list')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'supplies/supplies/list',
        name: 'supplies',
        component: () => import('@/views/modules/officeSupplies/supplies/supplies/list'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/supplies/supplies/list')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'supplies/store/list',
        name: 'supplies',
        component: () => import('@/views/modules/officeSupplies/supplies/store/list'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/supplies/store/list')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'statistic/personal/list',
        name: 'personal',
        component: () => import('@/views/modules/officeSupplies/statistic/personal/list'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/statistic/personal/list')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'statistic/personal/detail',
        name: 'personalDetail',
        component: () => import('@/views/modules/officeSupplies/statistic/personal/detail'),
        beforeEnter: (to, from, next) => {
          next()
        }
      },
      {
        path: 'statistic/dept/list',
        name: 'dept',
        component: () => import('@/views/modules/officeSupplies/statistic/dept/list'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/statistic/dept/list')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'statistic/dept/detail',
        name: 'personalDetail',
        component: () => import('@/views/modules/officeSupplies/statistic/dept/detail'),
        beforeEnter: (to, from, next) => {
          next()
        }
      },
      {
        path: 'supplies/supplies/fixCount',
        name: 'supplies',
        component: () => import('@/views/modules/officeSupplies/supplies/supplies/fixCount'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/officeSupplies/supplies/supplies/fixCount')) {
            next()
          } else {
            next('/error-page')
          }
        }
      }
    ]
  },
  {
    path: '/newsCenter',
    name: 'newsCenter',
    component: () => import('@/views/modules/newsCenter/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'mainPage'
      },
      {
        path: 'mainPage',
        name: 'newsMainPage',
        component: () => import('@/views/modules/newsCenter/main-page.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/newsCenter/mainPage')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'allNews',
        name: 'allNews',
        component: () => import('@/views/modules/newsCenter/all-news.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/newsCenter/allNews')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'specialTopicList',
        name: 'specialTopicList',
        component: () => import('@/views/modules/newsCenter/special-topic-list.vue')
      },
      {
        path: 'columnsList',
        name: 'columnsList',
        component: () => import('@/views/modules/newsCenter/columns-list.vue')
      },
      {
        path: 'thematicManage',
        name: '专题管理',
        component: () => import('@/views/modules/newsCenter/thematic-manage/index.vue')
      },
      {
        path: 'thematicManage/add',
        name: '新增专题管理',
        component: () => import('@/views/modules/newsCenter/thematic-manage/add.vue')
      },
      {
        path: 'thematicManage/view',
        name: '专题管理详情',
        component: () => import('@/views/modules/newsCenter/thematic-manage/view.vue')
      },
      {
        path: 'thematicManage/template',
        name: '专题模板',
        component: () => import('@/views/modules/newsCenter/thematic-manage/template.vue')
      },
      {
        path: 'columnManage',
        name: '栏目管理',
        component: () => import('@/views/modules/newsCenter/cloumns-manage/index.vue')
      },
      {
        path: 'columnManage/add',
        name: '新增栏目管理',
        component: () => import('@/views/modules/newsCenter/cloumns-manage/add.vue')
      },
      {
        path: 'columnManage/view',
        name: '栏目管理详情',
        component: () => import('@/views/modules/newsCenter/cloumns-manage/view.vue')
      },
      {
        path: 'myNews',
        name: '我的新闻',
        component: () => import('@/views/modules/newsCenter/my-news/index.vue')
      },
      {
        path: 'newsAudit',
        name: '新闻审核',
        component: () => import('@/views/modules/newsCenter/news-audit/index.vue')
      },
      {
        path: 'newsAudit/add',
        name: '新闻审核详情',
        component: () => import('@/views/modules/newsCenter/news-audit/add.vue')
      },
      {
        path: 'newsAudit/view',
        name: '新闻审核查看',
        component: () => import('@/views/modules/newsCenter/news-audit/view.vue')
      },
      {
        path: 'myNews/add',
        name: '发布新闻',
        component: () => import('@/views/modules/newsCenter/my-news/add.vue')
      },
      {
        path: 'newsManage',
        name: '新闻管理',
        component: () => import('@/views/modules/newsCenter/news-manage/index.vue')
      },
      {
        path: 'bannerManage',
        name: '横幅图',
        component: () => import('@/views/modules/newsCenter/banner-manage/index.vue')
      },
      {
        path: 'carouselManage',
        name: '轮播图',
        component: () => import('@/views/modules/newsCenter/carousel-manage/index.vue')
      },
      {
        path: 'bannerManage/add',
        name: '横幅图新增',
        component: () => import('@/views/modules/newsCenter/banner-manage/add.vue')
      },
      {
        path: 'bannerManage/view',
        name: '横幅图详情',
        component: () => import('@/views/modules/newsCenter/banner-manage/view.vue')
      },
      {
        path: 'cloumns/list',
        name: '栏目列表',
        component: () => import('@/views/modules/newsCenter/cloumns-list/index.vue')
      },
      {
        path: 'thema/list',
        name: '专题列表',
        component: () => import('@/views/modules/newsCenter/thema-list/index.vue')
      },
      {
        path: 'thema/view',
        name: '专题详情',
        component: () => import('@/views/modules/newsCenter/thema-list/view.vue')
      },

      {
        path: 'myNews/view',
        name: '新闻详情',
        component: () => import('@/views/modules/newsCenter/my-news/view.vue')
      },
      {
        path: 'newsRelease',
        name: '新闻发布',
        component: () => import('@/views/modules/newsCenter/my-news/add.vue')
      },
      {
        path: 'staticAnalysis',
        name: '统计分析',
        component: () => import('@/views/modules/newsCenter/staticAnalysis.vue')
      }
    ]
  },

  {
    path: '/vehicleManagement',
    name: '用车管理',
    component: () => import('@/views/modules/vehicleManagement/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'vehicleApply'
      },
      {
        path: 'vehicleApply',
        name: '用车申请',
        component: () => import('@/views/modules/vehicleManagement/vehicleApply/index.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/vehicleManagement/vehicleApply')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'vehicleApply/add',
        name: '新增用车申请',
        component: () => import('@/views/modules/vehicleManagement/vehicleApply/add.vue')
      },
      {
        path: 'vehicleApply/view',
        name: '新增用车详情',
        component: () => import('@/views/modules/vehicleManagement/vehicleApply/view.vue')
      },
      {
        path: 'vehicleApproval',
        name: '用车审批列表',
        component: () => import('@/views/modules/vehicleManagement/vehicleApproval/index.vue')
      },
      {
        path: 'vehicleApproval/add',
        name: '用车审批',
        component: () => import('@/views/modules/vehicleManagement/vehicleApproval/add.vue')
      },
      {
        path: 'vehicleApproval/view',
        name: '新增栏目管理',
        component: () => import('@/views/modules/vehicleManagement/vehicleApproval/view.vue')
      },
      {
        path: 'vehicleAllocation',
        name: '车辆分配',
        component: () => import('@/views/modules/vehicleManagement/vehicleAllocation/index.vue')
      },
      {
        path: 'vehicleMessage',
        name: '车辆信息',
        component: () => import('@/views/modules/vehicleManagement/vehicleMessage/index.vue')
      },
      {
        path: 'vehicleMessage/add',
        name: '新增车辆信息',
        component: () => import('@/views/modules/vehicleManagement/vehicleMessage/add.vue')
      },
      {
        path: 'vehicleMessage/view',
        name: '车辆信息详情',
        component: () => import('@/views/modules/vehicleManagement/vehicleMessage/view.vue')
      },
      {
        path: 'maintenanceInformation',
        name: '维保信息',
        component: () => import('@/views/modules/vehicleManagement/maintenanceInformation/index.vue')
      },
      {
        path: 'maintenanceInformation/add',
        name: '新增维保信息',
        component: () => import('@/views/modules/vehicleManagement/maintenanceInformation/add.vue')
      },
      {
        path: 'maintenanceInformation/view',
        name: '维保信息详情',
        component: () => import('@/views/modules/vehicleManagement/maintenanceInformation/view.vue')
      },
      {
        path: 'driverManage',
        name: '司机管理',
        component: () => import('@/views/modules/vehicleManagement/driverManage/index.vue')
      },
      {
        path: 'driverManage/add',
        name: '新增司机管理',
        component: () => import('@/views/modules/vehicleManagement/driverManage/add.vue')
      },
      {
        path: 'driverManage/view',
        name: '司机管理列表',
        component: () => import('@/views/modules/vehicleManagement/driverManage/view.vue')
      },
      {
        path: 'statistical',
        name: '车辆统计分析',
        component: () => import('@/views/modules/vehicleManagement/statistical.vue')
      },
      {
        path: 'maintenanceList',
        name: '维保数据',
        component: () => import('@/views/modules/vehicleManagement/maintenanceList.vue')
      }
    ]
  },
  {
    path: '/questionnaireManage',
    name: 'questionnaireManage',
    component: () => import('@/views/modules/questionnaireManage/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'questionnaireManageMain'
      },
      {
        path: 'questionnaireManageMain',
        name: 'questionnaireManageMain',
        component: () => import('@/views/modules/questionnaireManage/questionnaireManage.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/questionnaireManage/questionnaireManageMain')) {
            next()
          } else {
            next('/error-page')
          }
        },
        meta: {
          keepAlive: true
        }
      },
      {
        path: 'newQuestionnaire',
        name: 'newQuestionnaire',
        component: () => import('@/views/modules/questionnaireManage/newQuestionnaire.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/questionnaireManage/newQuestionnaire')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'setQuestionnaire',
        name: 'setQuestionnaire',
        component: () => import('@/views/modules/questionnaireManage/setQuestionnaire.vue')
      },
      {
        path: 'editSurvey',
        name: 'editSurvey',
        component: () => import('@/views/modules/questionnaireManage/common/edit-survey.vue')
      },
      {
        path: 'feedbackList',
        name: 'feedbackList',
        component: () => import('@/views/modules/questionnaireManage/feedbackList.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/questionnaireManage/feedbackList')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'answerPaperList',
        name: 'answerPaperList',
        component: () => import('@/views/modules/questionnaireManage/answerPaperList.vue')
      },
      {
        path: 'fillSurvey',
        name: 'fillSurvey',
        component: () => import('@/views/modules/questionnaireManage/common/fill-survey.vue')
      },
      {
        path: 'recycle',
        name: 'recycle',
        component: () => import('@/views/modules/questionnaireManage/recycle.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/questionnaireManage/recycle')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'questionnaireFilling',
        name: 'questionnaireFilling',
        component: () => import('@/views/modules/questionnaireManage/questionnaireFilling.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/questionnaireManage/questionnaireFilling')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: 'statisticAnalysis',
        name: 'statisticAnalysis',
        component: () => import('@/views/modules/questionnaireManage/statistic-analysis.vue')
      },
      {
        path: 'feedBack',
        name: 'feedBack',
        component: () => import('@/views/modules/questionnaireManage/common/feedBack.vue')
      }
    ]
  },
  {
    path: '/onlyOfficePreview',
    name: 'onlyOfficePreview',
    component: () => import('@/views/modules/innerEmail/onlyOfficePreview.vue')
  },
  {
    path: '/onlyOfficeOnlyView',
    name: 'onlyOfficeOnlyView',
    component: () => import('@/views/modules/knowledge-center/onlyOfficePreview.vue')
  },
  {
    path: '/informSubmission',
    component: () => import('@/views/modules/informSubmission/index.vue')
    // children: [
    //   {
    //     path: '/',
    //     redirect: 'index'
    //   },
    //   {
    //     path: 'index',
    //     name: 'index',
    //     component: () => import('@/views/modules/informSubmission/index.vue')
    //   },
    //   {
    //     path: 'dutyMessage',
    //     name: 'dutyMessage',
    //     component: () => import('@/views/modules/informSubmission/dutyMessage.vue')
    //   },
    //   {
    //     path: 'tripMessage',
    //     name: 'tripMessage',
    //     component: () => import('@/views/modules/informSubmission/tripMessage.vue')
    //   }
    // ]
  },
  {
    path: '/addressBook/index',
    component: () => import('@/views/modules/addressBook/index.vue')
  },
  // 协同审批
  {
    path: '/collaborative-approval',
    component: () => import('@/views/modules/collaborative-approval/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'todo-list',
        name: 'todo-list'
      },
      {
        path: 'flow-start',
        name: '流程发起',
        component: () => import('@/views/modules/collaborative-approval/flow-start.vue')
      },
      {
        path: '/single-approveFlow/approv-taps',
        name: '待办详情',
        component: () => import('@/views/modules/collaborative-approval/approv-taps.vue')
      },
      {
        path: 'start-workflow',
        name: '发起流程详情',
        component: () => import('@/views/modules/collaborative-approval/start-workflow.vue')
      },
      {
        path: 'todo-list',
        name: 'todo-list',
        component: () => import('@/views/modules/collaborative-approval/todo-list.vue'),
        meta: {
          keepAlive: true
        }
      },
      {
        path: 'form-search',
        name: '表单数据查询',
        component: () => import('@/views/modules/collaborative-approval/form-search.vue')
      },
      {
        path: 'done-list',
        name: 'done-list',
        component: () => import('@/views/modules/collaborative-approval/done-list.vue'),
        meta: {
          keepAlive: true
        }
      },
      {
        path: '/workflow-instance/doneDetail',
        name: '已办详情',
        component: () => import('@/views/modules/collaborative-approval/done-detail.vue')
      },
      {
        path: 'my-draft',
        name: '我的草稿',
        component: () => import('@/views/modules/collaborative-approval/my-draft.vue')
      },
      {
        path: 'my-start',
        name: '我的发起',
        component: () => import('@/views/modules/collaborative-approval/my-start.vue'),
        meta: {
          keepAlive: true
        }
      },
      {
        path: 'my-notice',
        name: 'my-notice',
        component: () => import('@/views/modules/collaborative-approval/my-notice.vue'),
        meta: {}
      },
      {
        path: 'approv-taps',
        name: '我的发起',
        component: () => import('@/views/modules/collaborative-approval/approv-taps.vue')
      },
      {
        path: 'workflow-agent',
        name: '流程委托',
        component: () => import('@/views/modules/collaborative-approval/workflow-agent/list.vue')
      },
      {
        path: 'personal-settings',
        name: '个人常用意见',
        component: () => import('@/views/modules/collaborative-approval/personal-settings.vue')
      },
      {
        path: 'signature-manage',
        name: '签章管理',
        component: () => import('@/views/modules/collaborative-approval/signature-manage.vue')
      }
    ]
  },
  // 通知公告
  {
    path: '/innerNotice',
    component: () => import('@/views/modules/innerNotice/layoutIndex.vue'),
    children: [
      {
        path: '/',
        redirect: '/innerNotice/noticeIndex'
      },
      {
        path: '/innerNotice/noticeIndex',
        name: '公告主页',
        component: () => import('@/views/modules/innerNotice/module/noticeIndex'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerNotice/noticeIndex')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: '/innerNotice/allNotice',
        name: '全部公告',
        component: () => import('@/views/modules/innerNotice/module/allNotice/allNotice'),
        meta: {
          keepAlive: true
        },
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerNotice/allNotice')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: '/innerNotice/categoryNotice',
        name: '公告分类',
        component: () => import('@/views/modules/innerNotice/module/allNotice/categoryNotice.vue')
      },
      {
        path: '/innerNotice/myNotice',
        name: '我的公告',
        component: () => import('@/views/modules/innerNotice/module/myNotice'),
        meta: {
          keepAlive: true
        },
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerNotice/myNotice')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: '/innerNotice/noticePublish',
        name: '公告发布',
        component: () => import('@/views/modules/innerNotice/module/noticePublish'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerNotice/noticePublish')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: '/innerNotice/approveNotice',
        name: '公告审核',
        component: () => import('@/views/modules/innerNotice/module/noticeApprove'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerNotice/approveNotice')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: '/innerNotice/noticeTemplate',
        name: '模板管理',
        component: () => import('@/views/modules/innerNotice/module/noticeTemplate'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/innerNotice/noticeTemplate')) {
            next()
          } else {
            next('/error-page')
          }
        }
      },
      {
        path: '/innerNotice/addNoticeTemplate',
        name: '新增模板',
        component: () => import('@/views/modules/innerNotice/module/noticeTemplate/addNoticeTemp.vue')
      },
      {
        path: '/innerNotice/noticeDetail',
        name: '公告详情',
        component: () => import('@/views/modules/innerNotice/module/noticeDetail/view')
      },
      {
        path: '/innerNotice/approveNoticeDetail',
        name: '审批公告详情',
        component: () => import('@/views/modules/innerNotice/module/noticeDetail/approve.vue')
      }
    ]
  },
  // 报表中心
  {
    path: '/reportCenter/reportCenter',
    name: '报表中心',
    component: () => import('@/views/modules/reportCenter/reportCenter')
  },

  // 督办
  {
    path: '/partySupervise',
    name: 'partySupervise',
    component: () => import('@/views/modules/partySupervise/index'),
    children: [
      {
        path: '/',
        redirect: '/partySupervise/index'
      },
      {
        path: '/partySupervise/index',
        name: '督办主页',
        component: () => import('@/views/modules/partySupervise/module/index')
      },
      {
        path: '/partySupervise/front',
        name: '督办主页--前台',
        component: () => import('@/views/modules/partySupervise/module/front-index')
      },
      {
        path: '/partySupervise/view-list',
        name: '督办--详情',
        component: () => import('@/views/modules/partySupervise/module/view-list.vue')
      },
      {
        path: '/partySupervise/maintenance-list',
        name: '督办--事项维护',
        component: () => import('@/views/modules/partySupervise/module/maintenance-list.vue')
      },
      {
        path: '/partySupervise/add',
        name: '督办--新增事项维护',
        component: () => import('@/views/modules/partySupervise/module/add.vue')
      },
      {
        path: '/partySupervise/view/index',
        name: '督办--事项维护详情',
        component: () => import('@/views/modules/partySupervise/module/view/index.vue')
      }
    ]
  },
  // 新版督办
  {
    path: '/superviseManage',
    component: () => import('@/views/modules/superviseManage/index.vue'),
    children: [
      {
        path: '/',
        redirect: 'mainPage'
      },
      {
        path: 'main-page',
        name: 'main-page',
        component: () => import('@/views/modules/superviseManage/main-page.vue')
      },
      {
        path: 'contactPerson',
        name: 'contactPerson',
        component: () => import('@/views/modules/superviseManage/contactPerson.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/superviseManage/contactPerson')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'itemType',
        name: 'itemType',
        component: () => import('@/views/modules/superviseManage/itemType.vue'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/superviseManage/itemType')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'checkList',
        name: 'checkList',
        component: () => import('@/views/modules/superviseManage/checkList'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/superviseManage/checkList')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'matters',
        name: 'matters',
        component: () => import('@/views/modules/superviseManage/matters'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/superviseManage/matters')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'approve',
        name: 'approve',
        component: () => import('@/views/modules/superviseManage/approve'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/superviseManage/approve')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'leadMatters',
        name: 'leadMatters',
        component: () => import('@/views/modules/superviseManage/leadMatters'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/superviseManage/leadMatters')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'industryPolicy',
        name: 'industryPolicy',
        component: () => import('@/views/modules/superviseManage/industryPolicy'),
        beforeEnter: (to, from, next) => {
          if (store.getters.permissionButton.includes('/superviseManage/industryPolicy')) {
            next()
          } else {
            next('/405')
          }
        }
      },
      {
        path: 'itemService',
        name: 'itemService',
        component: () => import('@/views/modules/superviseManage/checkList/module/itemService.vue')
      },
      {
        path: 'specificMeasures',
        name: 'specificMeasures',
        component: () => import('@/views/modules/superviseManage/matters/module/specificMeasures.vue')
      },
      {
        path: 'finishTime',
        name: 'finishTime',
        component: () => import('@/views/modules/superviseManage/matters/module/finishTime.vue')
      },
      {
        path: 'matterDetail',
        name: 'matterDetail',
        component: () => import('@/views/modules/superviseManage/matters/module/matterDetail.vue')
      },
      {
        path: 'finishTimeApprove',
        name: 'finishTimeApprove',
        component: () => import('@/views/modules/superviseManage/approve/module/finishTimeApprove.vue')
      }
    ]
  }
]
