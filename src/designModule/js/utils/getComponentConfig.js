import Icon from '@/designModule/assets/images/bigScreenIcon/export'
export default function getComponentConfig(type) {
  switch (type) {
    case 'imgTextList':
      return {
        name: '图文列表',
        title: '图文列表',
        icon: Icon.getNameList()[22],
        w: 10,
        h: 22,
        x: 0,
        y: 0,
        type
      }
    case 'abstractImgTextList':
      return {
        name: '摘要图文',
        title: '摘要图文',
        icon: Icon.getNameList()[22],
        w: 10,
        h: 22,
        x: 0,
        y: 0,
        type
      }
    case 'abstractList':
      return {
        name: '摘要列表',
        title: '摘要列表',
        icon: Icon.getNameList()[22],
        w: 10,
        h: 22,
        x: 0,
        y: 0,
        type
      }
    case 'textList':
      return {
        name: '文本列表',
        title: '文本列表',
        icon: Icon.getNameList()[22],
        w: 9,
        h: 22,
        x: 0,
        y: 0,
        type
      }
    case 'textListNew':
      return {
        name: '新版摘要图文',
        title: '新版摘要图文',
        icon: Icon.getNameList()[22],
        w: 9,
        h: 22,
        x: 0,
        y: 0,
        type
      }
    case 'baseBottom':
      return {
        name: '底部栏',
        title: '底部栏',
        icon: Icon.getNameList()[22],
        w: 100,
        h: 6,
        x: 0,
        y: 0,
        type
      }
    case 'baseWorkMessage':
      return {
        name: '待办已办',
        title: '待办已办',
        icon: Icon.getNameList()[22],
        w: 10,
        h: 20,
        x: 0,
        y: 0,
        type
      }
    case 'baseJournal':
      return {
        name: '电子期刊',
        title: '电子期刊',
        icon: Icon.getNameList()[27],
        w: 10,
        h: 18,
        x: 0,
        y: 0,
        type
      }
    case 'baseCalendar':
      return {
        name: '时间助手',
        title: '时间助手',
        icon: Icon.getNameList()[21],
        w: 7,
        h: 27,
        x: 0,
        y: 0,
        type
      }
    case 'baseSearch':
      return {
        name: '搜索内容',
        title: '搜索内容',
        icon: Icon.getNameList()[25],
        w: 10,
        h: 8,
        x: 0,
        y: 0,
        type
      }
    case 'basePrice':
      return {
        name: '主产品价格',
        title: '主产品价格',
        icon: Icon.getNameList()[26],
        w: 8,
        h: 18,
        x: 0,
        y: 0,
        type
      }
    case 'baseRate':
      return {
        name: '汇率',
        title: '汇率',
        icon: Icon.getNameList()[28],
        w: 8,
        h: 25,
        x: 0,
        y: 0,
        type
      }
    case 'baseWeather':
      return {
        name: '天气卡片',
        title: '天气卡片',
        icon: Icon.getNameList()[20],
        navTitle: true,
        w: 6,
        h: 18,
        x: 0,
        y: 0,
        type
      }
    case 'baseMenu':
      return {
        name: '菜单',
        title: '菜单',
        icon: Icon.getNameList()[19],
        w: 9,
        h: 24,
        x: 0,
        y: 0,
        type
      }
    case 'baseNav':
      return {
        name: '导航',
        title: '导航',
        icon: Icon.getNameList()[19],
        w: 24,
        h: 9,
        x: 0,
        y: 0,
        type
      }
    case 'baseStockChart':
      return {
        name: '股价图',
        title: '股价图',
        icon: Icon.getNameList()[23],
        w: 9,
        h: 15,
        x: 0,
        y: 0,
        type
      }
    case 'baseCarousel':
      return {
        name: '轮播图文',
        title: '轮播图文',
        icon: Icon.getNameList()[1],
        w: 8,
        h: 20,
        x: 0,
        y: 0,
        type
      }
    case 'baseImgCarousel':
      return {
        name: '轮播图片',
        title: '轮播图片',
        icon: Icon.getNameList()[1],
        w: 8,
        h: 20,
        x: 0,
        y: 0,
        type
      }
    case 'baseTextCarousel':
      return {
        name: '轮播文本',
        title: '轮播文本',
        icon: Icon.getNameList()[1],
        w: 8,
        h: 20,
        x: 0,
        y: 0,
        type
      }
    case 'bigNumber':
      return {
        name: '数字图',
        title: '数字',
        icon: Icon.getNameList()[16],
        w: 12,
        h: 6,
        x: 0,
        y: 0,
        type
      }
    case 'multipleNumberChart':
      return {
        name: '数字卡片',
        title: '数字卡片',
        icon: Icon.getNameList()[17],
        w: 12,
        h: 8,
        x: 0,
        y: 0,
        type
      }
    case 'textLink':
      return {
        name: '文本快捷方式',
        title: '文本快捷方式',
        icon: Icon.getNameList()[15],
        w: 12,
        h: 8,
        x: 0,
        y: 0,
        type
      }
    case 'iconLink':
      return {
        name: '图文快捷方式',
        title: '图文快捷方式',
        icon: Icon.getNameList()[15],
        w: 12,
        h: 8,
        x: 0,
        y: 0,
        type
      }
    case 'favoriteWorkflow':
      return {
        name: '常用流程',
        title: '常用流程',
        icon: Icon.getNameList()[15],
        w: 12,
        h: 8,
        x: 0,
        y: 0,
        type
      }
    case 'imageLink':
      return {
        name: '图片快捷方式',
        title: '图片快捷方式',
        icon: Icon.getNameList()[15],
        w: 12,
        h: 8,
        x: 0,
        y: 0,
        type
      }
    case 'picture':
      return {
        name: '图片',
        title: '图片',
        icon: Icon.getNameList()[24],
        w: 6,
        h: 20,
        x: 0,
        y: 0,
        type
      }
    case 'dashboardScrollRanking':
      return {
        name: '排名表',
        title: '排名表',
        icon: Icon.getNameList()[3],
        w: 12,
        h: 10,
        x: 0,
        y: 0,
        type
      }
    case 'tables':
      return {
        name: '表格',
        title: '表格',
        icon: Icon.getNameList()[4],
        w: 12,
        h: 10,
        x: 0,
        y: 0,
        type
      }
    case 'currentTime':
      return {
        name: '当前时间',
        title: '当前时间',
        icon: Icon.getNameList()[6],
        w: 12,
        h: 5,
        x: 0,
        y: 0,
        type
      }
    case 'timeCountDown':
      return {
        name: '倒计时',
        title: '倒计时',
        icon: Icon.getNameList()[7],
        w: 12,
        h: 5,
        x: 0,
        y: 0,
        type
      }
    case 'iframeChart':
      return {
        name: '外链',
        title: '外链',
        navTitle: true,
        icon: Icon.getNameList()[8],
        w: 12,
        h: 10,
        x: 0,
        y: 0,
        type
      }
    case 'digitalFlop':
      return {
        name: '翻牌器',
        title: '翻牌器',
        icon: null,
        img: require('@/designModule/BasicComponents/DigitalFlop/images/fanpaiqi.png'),
        w: 12,
        h: 10,
        x: 0,
        y: 0,
        type
      }
    case 'video':
      return {
        name: '播放器',
        title: '播放器',
        icon: Icon.getNameList()[12],
        w: 12,
        h: 10,
        x: 0,
        y: 0,
        type
      }
    //
    // case 'input':
    //   return {
    //     name: '输入框',
    //     title: '输入框',
    //     icon: Icon.getNameList()[13],
    //     className: 'com.jxcc.dashboard.core.module.chart.components.DashboardInputChart',
    //     w: 3,
    //     h: 4,
    //     x: 0,
    //     y: 0,
    //     type
    //   }
    case 'button':
      return {
        name: '按钮',
        title: '按钮',
        icon: Icon.getNameList()[14],
        w: 3,
        h: 4,
        x: 0,
        y: 0,
        type
      }
    default:
      return {}
  }
}
