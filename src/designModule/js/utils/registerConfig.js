/**
 * 对象属性合并，与 Object.assign 语法不同
 * @param target
 * @param source
 * @returns {{}}
 */
function configDeepMerge(target, source) {
  const merged = {}
  for (const each in source) {
    // eslint-disable-next-line no-prototype-builtins
    if (target.hasOwnProperty(each) && source.hasOwnProperty(each)) {
      if (typeof target[each] === 'object' && typeof source[each] === 'object') {
        merged[each] = configDeepMerge(target[each], source[each])
      } else {
        merged[each] = source[each]
      }
      // eslint-disable-next-line no-prototype-builtins
    } else if (source.hasOwnProperty(each)) {
      merged[each] = source[each]
    }
  }
  for (const eachTarget in target) {
    // eslint-disable-next-line no-prototype-builtins
    if (!(eachTarget in source) && target.hasOwnProperty(eachTarget)) {
      merged[eachTarget] = target[eachTarget]
    }
  }
  return merged
}
// 自动注册路由
function registerRouters(config, router) {
  // 没有router对象不注册路由
  if (!router) {
    return
  }
  const routers = [
    // 页面管理
    // {
    //   path: config?.routers?.pageManagementUrl,
    //   redirect: config?.routers?.pageListUrl,
    //   component: () => import('@/designModule/Layout/BigScreenHomeLayout'),
    //   children: [
    //     {
    //       path: config?.routers?.pageListUrl,
    //       name: 'DashboardList',
    //       component: () => require.ensure([], () => require('@/designModule/DashboardMag')),
    //       meta: {
    //         title: '仪表盘管理'
    //       }
    //     },
    //     {
    //       path: config?.routers?.dataSourceUrl,
    //       component: () => import('@/designModule/DataSourceManagement'),
    //       meta: {
    //         title: '数据源管理'
    //       }
    //     },
    //     {
    //       path: config?.routers?.dataSetUrl,
    //       component: () => import('@/designModule/DataSetManagement'),
    //       meta: {
    //         title: '数据集管理'
    //       }
    //     },
    //     {
    //       path: config?.routers?.SourceUrl || '/dashboard-source',
    //       component: () => import('@/designModule/SourceManagement'),
    //       meta: {
    //         title: '资源库'
    //       }
    //     },
    //     {
    //       path: config?.routers?.componentUrl,
    //       component: () => import('@/designModule/DashboardComponentMag'),
    //       meta: {
    //         title: '组件管理'
    //       }
    //     }
    //   ]
    // },
    // {
    //   path: config?.routers?.designUrl,
    //   name: 'Design',
    //   component: () => require.ensure([], () => require('@/views/modules/design-manage/net-design/module'))
    // },
    // {
    //   path: config?.routers?.previewUrl,
    //   name: 'Preview',
    //   component: () => require.ensure([], () => require('@/designModule/DashboardRun'))
    // },
    // {
    //   path: '/dashboard-redirect',
    //   name: 'Redirect',
    //   component: () => import('@/designModule/Layout/Redirect/index.vue')
    // },
    // {
    //   path: config?.routers?.appPreviewUrl,
    //   name: 'AppPreview',
    //   component: () => require.ensure([], () => require('@/designModule/AppDashboardRun'))
    // },
    // {
    //   path: config?.routers?.bizComponentDesignUrl,
    //   component: () => import('@/designModule/BizComponent'),
    //   meta: {
    //     title: '业务组件'
    //   }
    // },
    // {
    //   path: config?.routers?.bizComponentPreviewUrl,
    //   component: () => import('@/designModule/BizComponent/Preview.vue'),
    //   meta: {
    //     title: '业务组件预览'
    //   }
    // }
  ]
  // 如果router有addRoutes方法
  if (router?.addRoutes) {
    router?.addRoutes(routers)
  } else {
    // eslint-disable-next-line no-unused-expressions
    routers?.forEach(route => {
      // eslint-disable-next-line no-unused-expressions
      router?.addRoute(route)
    })
  }
}

// 注册配置
export function registerTheme(config) {
  const defaultTheme = {
    '--db-background-header': '#007aff', // 头部颜色
    '--db-background-primary': 'rgba(64,158,255,0.1)', // elment-ui主题色对应的背景色
    '--db-background-1': '#fff', // 整体背景色
    '--db-background-2': '#fff', // 布局背景色
    '--db-el-background-1': '#fff', // 组件背景色，输入框...
    '--db-el-background-2': '#F5F7FA', // 组件背景色，按钮、分页、加载...
    '--db-el-background-3': '#F5F7FA', // 组件背景色，表格头部、下拉框hover...
    '--db-el-title': '#36474f', // 标题字体颜色
    '--db-el-text': '#36474f', // 一般字体颜色
    '--db-el-color-primary': '#409EFF', // elment-ui主题色，激活
    '--db-el-border': 'transparent' // 边框颜色
  }
  const mergedTheme = { ...defaultTheme, ...config?.customTheme }
  const style = document.createElement('style')
  style.type = 'text/css'
  let themeStr = ''
  for (const key in mergedTheme) {
    themeStr += `${key}:${mergedTheme[key]};`
  }
  // 给body添加class db-body-theme-wrap
  document.body.classList.add('db-body-theme-wrap')
  style.innerHTML = `.db-body-theme-wrap {${themeStr}}`
  document.getElementsByTagName('head')[0].appendChild(style)
}

// 注册配置
// export default function (config, router) {
//   // 默认路由
//   config.routers = {
//     pageManagementUrl: '/dashboard/management',
//     pageListUrl: '/dashboard-list',
//     dataSourceUrl: '/dashboard-dataSource',
//     dataSetUrl: '/dashboard-dataSet',
//     SourceUrl: '/dashboard-source',
//     componentUrl: '/dashboard-components',
//     designUrl: '/dashboard/design',
//     previewUrl: '/dashboard/preview',
//     appPreviewUrl: '/dashboard/app-preview',
//     bizComponentDesignUrl: '/dashboard-biz-component-design',
//     bizComponentPreviewUrl: '/dashboard-biz-component-preview',
//     ...config.routers
//   }
//   window.DS_CONFIG = {}
//   window.DS_CONFIG = configDeepMerge(window.DS_CONFIG, config)
//
//   // // 注册路由
//   registerRouters(config, router)
//   // 注册自定义主题
//   registerTheme(config)
// }

export default {
  registerTheme
}
