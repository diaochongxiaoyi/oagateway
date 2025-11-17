/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2022-12-29 08:42:10
 */
export const uploaderMixin = {
  inject: ['uploader']
}

export const supportMixin = {
  data() {
    return {
      support: true
    }
  },
  mounted() {
    this.support = this.uploader.uploader.support
  }
}
