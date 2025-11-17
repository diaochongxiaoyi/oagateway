/*
 * @Descripttion: 字段联动组件操作公共方法
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-13 16:07:50
 */
export default {
  watch: {
    modelValue: {
      handler(nVal, oVal) {
        if (this.designer.state.mode == 'builder') {
          // 联动配置集合
          const relationList = this.schema.componentProps.relation
          //联动类型 隐藏 hide 只读 readonly 必填 require 编辑 editable
          if (relationList && relationList.length) {
            //1. 根据oVal 还原上一步的联动操作
            this._rollBackRelation(relationList, oVal)
            //2. 根据nVal 执行当前步的联动操作
            this._executeRelation(relationList, nVal)
          }
        }
      }
    }
  },
  methods: {
    // 回滚联动
    _rollBackRelation(relationList, oVal) {
      const readonlyIds = []
      const editableIds = []
      const requireIds = []
      const hideIds = []
      Array.from(relationList).forEach(item => {
        // 不可编辑
        if (item.status == 'readonly') {
          if (oVal === item.option) {
            readonlyIds.push(...item.fields)
          }
        }
        // 可编辑
        if (item.status == 'editable') {
          if (oVal === item.option) {
            editableIds.push(...item.fields)
          }
        }

        // 必填
        if (item.status == 'require') {
          if (oVal === item.option) {
            requireIds.push(...item.fields)
          }
        }

        // 隐藏
        if (item.status == 'hide') {
          if (oVal === item.option) {
            hideIds.push(...item.fields)
          }
        }
      })
      // 反向操作  将不可编辑移除掉
      if (readonlyIds.length) {
        this.designer.removeInternalFieldDisabledIds(Array.from(new Set(readonlyIds)))
      }

      // 反向操作 将可编辑
      if (editableIds.length) {
        this.designer.removeInternalFieldUnDisabledIds(Array.from(new Set(editableIds)))
      }

      // 反向操作 将必填移除掉
      if (requireIds.length) {
        this.designer.removeInternalFieldRequireIds(Array.from(new Set(requireIds)))
      }
      // 反向操作 将隐藏移除掉
      if (hideIds.length) {
        this.designer.removeInternalFieldHideIds(Array.from(new Set(hideIds)))
      }
    },
    // 执行联动
    _executeRelation(relationList, nVal) {
      const readonlyIds = []
      const editableIds = []
      const requireIds = []
      const hideIds = []

      Array.from(relationList).forEach(item => {
        // 只读
        if (item.status == 'readonly') {
          if (nVal === item.option) {
            readonlyIds.push(...item.fields)
          }
        }
        // 编辑
        if (item.status == 'editable') {
          if (nVal === item.option) {
            editableIds.push(...item.fields)
          }
        }

        // 必填
        if (item.status == 'require') {
          if (nVal === item.option) {
            requireIds.push(...item.fields)
          }
        }

        // 隐藏
        if (item.status == 'hide') {
          if (nVal === item.option) {
            hideIds.push(...item.fields)
          }
        }
      })
      // 可编辑控制
      if (editableIds.length) {
        this.designer.setInternalFieldUnDisabledIds(Array.from(new Set(editableIds)))
      }
      // 不可编辑控制
      if (readonlyIds.length) {
        this.designer.setInternalFieldDisabledIds(Array.from(new Set(readonlyIds)))
      }
      // 必填控制
      if (requireIds.length) {
        this.designer.setInternalFieldRequireIds(Array.from(new Set(requireIds)))
      }
      // 隐藏控制
      if (hideIds.length) {
        this.designer.setInternalFieldHideIds(Array.from(new Set(hideIds)))
      }
      console.log('this.designer', this.designer.state)
    }
  }
}
