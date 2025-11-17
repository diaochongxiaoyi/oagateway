/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: qinwc qinwc@jxcc.com
 * @Date: 2022-06-02 16:56:18
 */
// 仅仅保留tab标签中的缓存
export default {
  // 仅仅保留tab标签中的缓存
  beforeRouteUpdate(to, from, next) {
    // 在当前路由改变(只是后面参数不一样)，且该组件被复用时调用，（同一功能的新增、编辑、详情界面）此时不会进入下面的beforeRouteLeave方法
    // 只会执行beforeRouteUpdate方法，所以这里也要加一个仅仅保留tab标签中的缓存的执行动作
    // 项目中新建，编辑界面之前切换不会进入beforeRouteLeave，只会走beforeRouteUpdate
    this._clearTheTabCache(from)
    next()
  },
  // 仅仅保留tab标签中的缓存
  beforeRouteLeave(to, from, next) {
    // 在导航离开渲染该组件的对应路由时调用
    this._clearTheTabCache(from)
    next()
  },
  methods: {
    _clearTheTabCache(from) {
      // 当前tab栏的path集合
      const editTableTabsPathArr = this.$store.getters.editableTabs.map(it => it.path)
      //内部邮件没有导航栏 固定加一些

      //不存在tab栏中
      if (editTableTabsPathArr.length && !editTableTabsPathArr.includes(from.path)) {
        if (this.$vnode && this.$vnode.data.keepAlive) {
          if (this.$vnode.parent && this.$vnode.parent.componentInstance && this.$vnode.parent.componentInstance.cache) {
            if (this.$vnode.componentOptions) {
              const key =
                this.$vnode.key == null
                  ? this.$vnode.componentOptions.Ctor.cid +
                    (this.$vnode.componentOptions.tag ? `::${this.$vnode.componentOptions.tag}` : '')
                  : this.$vnode.key
              const cache = this.$vnode.parent.componentInstance.cache
              const keys = this.$vnode.parent.componentInstance.keys
              if (cache[key]) {
                if (keys.length) {
                  const index = keys.indexOf(key)
                  if (index > -1) {
                    keys.splice(index, 1)
                  }
                }
                delete cache[key]
              }
            }
          }
        }
      }
    },
    // 详情页默认的table样式
    detailTableHeaderStyle() {
      return 'height:36px;padding:0px;background-color:#FAFAFA;color:#333333;'
    },
    // 统一的消息提示
    _handleMessage(exec, options = {}) {
      this.$confirm(options.msg || '是否确定', options.title || '提示', {
        confirmButtonText: options.confirmText || '确定',
        cancelButtonText: options.cancelText || '取消',
        type: options.type || 'warning'
      }).then(() => exec())
    },
    _back() {
      if (this.$route.query.noGoBack) {
        this.$router.push({ path: '/dashboard' })
      } else {
        this.$store.dispatch('tabs/delTab', this.$route)
        this.$router.go(-1)
      }
    },
    _saveBack() {
      this.$store.dispatch('tabs/delTab', this.$route)
      this.$store.commit('REFRESH', true)
      this.$router.go(-1)
    },
    _saveToList(path) {
      this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.push({ path: path })
    },
    /**
     * @description 处理人员，职位，组织类型的名称
     * @param {object} formData 当前的表单数据
     * @param {Array} formColumns 表单的字段
     * @returns {object} attachcolumnMap
     */
    async _getUserPositionOrgAttachColumnsData(formData, formColumns = []) {
      const attachColumnMap = {}
      //  获取操作函数
      const getUserPositionOrgTypeFunc = type =>
        [
          { type: 'user', func: '_fetchUserNameById' }, // 人员选择
          { type: 'organization', func: '_fetchOrgNameById' }, // 组织选择
          { type: 'position', func: '_fetchPositionNameById' } // 职位选择
          // 'current-user', // 当前用户
          // 'current-position', // 当前职位
          // 'current-organization' // 当前部门
        ].find(item => type.includes(item.type))?.func

      const schemas = this.pageSchema?.schemas?.[0].children || []

      //   会等待异步操作
      for (const schema of schemas) {
        const curVal = formData[schema.fieldCode]
        const funcName = getUserPositionOrgTypeFunc(schema.type)
        if (funcName) {
          const targetAttachColumnObj = formColumns.find(i => i.fieldCode === schema.fieldCode)?.attachColumn ?? {}
          const attachFieldCode = targetAttachColumnObj?.fieldCode
          if (attachFieldCode && curVal) {
            attachColumnMap[attachFieldCode] = await this[funcName](curVal)
          }
        }
      }
      return attachColumnMap
    },
    /**
     * @description 获取下拉，单选，多选,级联的attachColumns的值label值，并返回
     * @param {object} formData
     * @param {Array} formColumns
     * @return {object}
     * */
    _getOptionsAttchColumnsData(formData, formColumns = []) {
      const isAttachColumnsType = type => ['select', 'radio', 'checkbox', 'cascade'].includes(type)
      // 收集所有的optionList
      const result = []
      formColumns.forEach(columnInfo => {
        if (isAttachColumnsType(columnInfo.type)) {
          if (columnInfo.attachColumn) {
            result.push({
              fieldCode: columnInfo.fieldCode,
              type: columnInfo.type,
              attachColumnsFieldCode: columnInfo?.attachColumn?.fieldCode,
              optionList: columnInfo?.options ?? []
            })
          }
        }
      })

      const attachColumnMap = {}
      result.forEach(re => {
        const curVal = formData[re.fieldCode]
        if (curVal) {
          //特殊处理级联
          if (re.type === 'cascade') {
            const valPath = this.findLabelsByValuePathForCascader(re.optionList, curVal)
            if (valPath) {
              attachColumnMap[re.attachColumnsFieldCode] = valPath
            }
          } else {
            const optionList = re.optionList || []
            // 'select', 'radio', 'checkbox',
            const targetLabelList = optionList.filter(i => curVal.includes(i.value)).map(k => k.label)
            const targetLabel = targetLabelList.join(',') // 多选的类型要特殊处理select,checkbox
            attachColumnMap[re.attachColumnsFieldCode] = targetLabel
          }
        }
      })

      return attachColumnMap
    },
    // 设置tab标签名称
    _updateTabName(name) {
      this.$store.dispatch('tabs/updateTabName', { route: this.$route, name })
    },
    _handleDelFlag(list, row) {
      if (row.id) {
        // 已有数据
        const index = list.findIndex(it => it.id == row.id)
        row.delFlag = 1
        this.$set(list, index, row)
      } else {
        // 新增数据
        const index = list.findIndex(it => it._id == row._id)
        list.splice(index, 1)
      }
    }
  }
}
