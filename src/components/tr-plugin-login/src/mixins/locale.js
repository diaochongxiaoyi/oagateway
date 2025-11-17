/*
 * @Descripttion: 多语言兼容
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-10-22 08:29:34
 */
export default {
  methods: {
    /**
     * 多语言兼容方法
     * @param {*} key 必填
     * @param {*} defaultValue 必填
     * @returns
     */
    t(key, defaultValue) {
      const $t = Object.getPrototypeOf(this).$t
      if (typeof $t === 'function') {
        return $t.apply(this, [key])
      } else {
        return defaultValue
      }
    }
  }
}
