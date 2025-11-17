/*
 * @Descripttion: 渲染页面管理类
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-21 11:10:58
 */
class PageManager {
  // 页面组件实例集合
  componentInstances = {}
  // 页面子表单组件实例集合
  subComponentInstances = {}

  /**
   * 获取组件实例
   * @param {*} id
   * @returns
   */
  getComponentInstance(id) {
    return this.componentInstances[id]
  }

  getComponentInstances() {
    return this.componentInstances
  }
  /**
   * 添加组件实例
   * @param {*} id
   * @param {*} instance
   */
  addComponentInstance(id, instance) {
    this.componentInstances[id] = instance
  }
  /**
   * 移除组件实例
   * @param {*} id
   */
  removeComponentInstance(id) {
    delete this.componentInstances.value[id]
  }
  /**
   * 重置 PageManager
   */
  reset() {
    this.componentInstances = {}
    this.subComponentInstances = {}
  }
}

export const pageManager = new PageManager()
