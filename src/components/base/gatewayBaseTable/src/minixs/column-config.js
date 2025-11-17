export default {
  data() {
    return {
      // 动态表头对应的数据
      columnSet: [],
      remoteColumnId: -999,
      delayDo: null
    }
  },
  watch: {
    tableName(nv, ov) {
      //tableName变化的时候，需要重新获取记录的table头设置数据
      this._loadColumn().then(res => {
        this.columnSet = res
      })
    }
  },
  methods: {
    // 表格头部拖拽
    _tableHeaderDragend(newWidth, oldWidth, column, event) {
      // 检查是否开启表格配置功能
      if (!this.columnSetting) {
        return
      }
      //延迟delayTime时间执行，永远用最新的数据
      const that = this
      if (this.delayDo) {
        clearTimeout(this.delayDo)
        this.delayDo = null
      }
      this.delayDo = setTimeout(function () {
        that._doDragend(newWidth, oldWidth, column, event)
      }, 500)
    },
    _doDragend(newWidth, oldWidth, column, event) {
      //记录调整的表格宽度，传递给后台存储
      const currentHeaderColumns = this.$refs['el-table'].$refs.tableHeader.columns
      this.columnSet.forEach(item => {
        item['width'] =
          currentHeaderColumns.find(columnItem => columnItem.property === item.prop)?.width ||
          currentHeaderColumns.find(columnItem => columnItem.property === item.prop)?.realWidth
      })
      //提交数据到后台中
      this._saveColumn()
    },
    // 保存配置后的表格列信息
    async _saveColumn(data) {
      const obj = {
        id: this.remoteColumnId,
        tableCol: JSON.stringify(data || this.columnSet),
        tableName: this.getColumnKey()
      }
      const response = await this.$saveColumn(obj)
      if (data) {
        this.columnSet = data
      }
      this.remoteColumnId = response
    },
    // 获取表格列的配置信息
    async _loadColumn() {
      // 检查是否开启表格配置功能
      if (!this.columnSetting) {
        return []
      }

      const { remoteColumn, remoteColumnId } = await this.$loadColumn({ tableName: this.getColumnKey() })
      if (remoteColumn.length) {
        this.remoteColumnId = remoteColumnId
        return remoteColumn
      } else {
        return this._initColumnSet()
      }
    },

    _resetColumn() {
      this.columnSet = this._initColumnSet()
      this._saveColumn()
    },

    // 初始化默认的column配置
    _initColumnSet() {
      const columns = this.columns.map(col => {
        return {
          label: col.label,
          prop: col.prop,
          // 是否显示
          show: true,
          // 是否固定
          fixed: false
        }
      })
      return columns
    },
    // 获取当前表的唯一key
    getColumnKey() {
      const hash = window.location.hash
      let pathKey
      if (hash) {
        pathKey = hash
      } else {
        pathKey = '#' + window.location.pathname
      }
      const columnKey = `${pathKey}-${this.tableName}`
      return columnKey
    }
  },
  mounted() {
    this._loadColumn().then(res => {
      this.columnSet = res
    })
  }
}
