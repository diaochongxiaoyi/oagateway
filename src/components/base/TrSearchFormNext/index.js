import TrSearchFormNext from './index.vue'

// 为组件提供 install 安装方法，供按需引入
TrSearchFormNext.install = Vue => {
  Vue.component(TrSearchFormNext.name, TrSearchFormNext)
}

export default TrSearchFormNext
