/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-10 09:36:46
 */
import { name } from '@/settings'
window.getAccessToken = () => {
  return window.sessionStorage.getItem('accessToken')
}
class Storage {
  getItem(key) {
    return window.sessionStorage.getItem(`${name}-${key}`)
  }
  setItem(key, value) {
    return window.sessionStorage.setItem(`${name}-${key}`, value)
  }
  removeItem(key) {
    return window.sessionStorage.removeItem(`${name}-${key}`)
  }
  clear() {
    return window.sessionStorage.clear()
  }
}

const storage = new Storage()
export default storage
