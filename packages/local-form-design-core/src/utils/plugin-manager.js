/*
 * @Descripttion: 插件管理器
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-19 09:25:07
 */
class PluginManager {
  // 组件集合
  components = {}
  mcomponents = {}
  // 组件配置集合
  componentConfigs = {}
  // 组件分组集合
  schemaGroup = []
  // 组件分组合并defaultSchema集合
  schemaGroupList = []

  // 系统字段组件
  systemSchemas = []
  // 外部面板扩展集合
  viewsContainers = {
    formConfigPanel: null
  }
  //组件权限
  componentPermission = []
  //=====================================================
  /**
   * PluginManager 内部组件添加
   * @param type 组件类型
   * @param component 组件
   */
  _component(type, component) {
    this.components[type] = component
  }
  _mcomponent(type, component) {
    this.mcomponents[type] = component
  }
  /**
   * PluginManager 内部组件添加全部配置集合
   * @param {*} type
   * @param {*} component
   */
  _componentConfig(type, component) {
    this.componentConfigs[type] = component
  }
  /**
   * 获取所有插件管理中的所有组件
   * @returns components
   */
  getComponents() {
    return this.components
  }

  /**
   * 添加组件到插件管理器中
   * @param {*} componentConfig
   */
  registerComponent(componentConfig) {
    // 添加组件
    this._component(componentConfig.defaultSchema.type, componentConfig.component)
    this._mcomponent(componentConfig.defaultSchema.type, componentConfig.mcomponent)
    // 添加组件配置集合
    this._componentConfig(componentConfig.defaultSchema.type, componentConfig)
  }

  /**
   * 通过type 查询相应的组件
   * @returns component
   */
  getComponent(type, platform = 'PC') {
    if (platform == 'PC') {
      return this.components[type]
    } else {
      return this.mcomponents[type]
    }
  }

  /**
   * 通过type获取ComponentConfing
   * @param {*} type
   * @returns
   */
  getComponentConfingByType(type) {
    const componentConfig = this.componentConfigs[type]
    return componentConfig
  }
  //=====================================================
  /**
   * 设置系统字段
   * @param {*} schemas
   */
  setSystemSchemas(schemas = []) {
    this.systemSchemas = schemas
    this.computedSchemaGroupList()
  }
  /**
   * 设置组件基础分组
   * @param {*} schemaGroup
   * @returns
   */
  setSchemaGroup(schemaGroup) {
    this.schemaGroup = schemaGroup
    this.computedSchemaGroupList()
  }
  getSchemaGroupList() {
    return this.schemaGroupList
  }

  /**
   * 合并组件基础分组和对应组件的defaultSchema配置
   */
  computedSchemaGroupList() {
    // 基础组件 BASIC',
    // 高级组件 'ADVANCED',
    // 布局组件 'CONTAINER',
    // 系统组件 'SYSTEM',
    // 自定义扩展组件 'CUSTOM'
    // console.log('this.componentConfigs', this.componentConfigs)

    const values = Object.values(this.componentConfigs)
    // console.log('values', values)

    const schemaGroupList = this.schemaGroup.map(item => {
      if (item.category == 'SYSTEM') {
        return {
          ...item,
          list: this.systemSchemas
        }
      }
      const list = values.filter(component => component.defaultSchema.category == item.category).map(it => it.defaultSchema)
      return {
        ...item,
        list
      }
    })
    // console.log('schemaGroupList', schemaGroupList)
    this.schemaGroupList = schemaGroupList
  }
  //=====================================================

  registerFormConfigPanel(component) {
    this.viewsContainers.formConfigPanel = component
  }
  getFormConfigPanel() {
    return this.viewsContainers.formConfigPanel
  }
  //=====================================================
  /**
   * 设置组件权限集合
   * @param {*} permissions
   */
  setComponentPermissions(permissions) {
    this.componentPermission = permissions
  }
  getComponentPermissions() {
    return this.componentPermission
  }
  //=====================================================
}

export const pluginManager = new PluginManager()
