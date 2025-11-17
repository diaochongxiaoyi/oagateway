/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-05-31 21:27:38
 */
import store from '@/store'
import { requireAuth } from '@/settings'
export default {
  install(Vue) {
    /**
     * 按钮权限检查
     * 使用---> v-btn="'permission-code'"
     */
    Vue.directive('btn', {
      inserted(el, binding) {
        const permissionButton = store.getters.permissionButton || []
        if (binding.value) {
          if (!permissionButton.includes(binding.value) && requireAuth) {
            el.parentNode.removeChild(el)
          }
        }
      }
    })
    /**
     * debounce 防抖
     * 使用 v-debounce=""
     * 自定义间隔事件 v-debounce:1000=""
     */
    Vue.directive('debounce', {
      inserted: (el, binding) => {
        const delay = binding.arg || 300
        let time
        el.addEventListener('click', () => {
          if (time) {
            clearTimeout(time)
          }
          time = setTimeout(() => {
            binding.value()
          }, delay)
        })
      }
    })
    /**
     * throttle 节流
     * 使用 v-throttle=""
     * 自定义间隔事件 v-throttle:1000=""
     */
    Vue.directive('throttle', {
      inserted: (el, binding) => {
        const delay = binding.arg || 300
        let time = null
        el.addEventListener('click', () => {
          if (!time) {
            time = setTimeout(() => {
              binding.value()
              time = null
            }, delay)
          }
        })
      }
    })
  }
}
