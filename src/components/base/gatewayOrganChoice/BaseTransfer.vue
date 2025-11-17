<template>
  <el-container class="tree-transfer">
    <!-- 左侧容器 -->
    <el-main class="left-tree">
      <div class="tree-header">
        <div class="tree-top">
          <div class="tree-title">
            <el-checkbox v-model.trim="leftCheckAll" :indeterminate="isLeftIndeterminate" @change="leftCheckAllChange">全选</el-checkbox>
            {{ leftTreeCheckedKeys.length }}/{{ leftTreeAllKeys.length }}
          </div>
        </div>
        <el-input v-if="showFilter" v-model.trim="leftFilterText" class="base-transfer-input" placeholder="输入名称过滤" size="mini" />
      </div>

      <!-- 左树 -->
      <div class="tree-container">
        <el-tree
          ref="leftTree"
          :data="selfLeftData"
          show-checkbox
          :node-key="leftProps.key"
          :default-expanded-keys="leftTreeExpandedKey"
          :filter-node-method="leftFilterNode"
          highlight-current
          :props="leftProps"
          @check="leftTreeChecked"
          @node-click="handleLeftNodeClick"
        >
          <span slot-scope="{ node, data }">
            <span class="blockLabel" :title="data[leftProps.title]" @dblclick.stop="handleLeftTextDblClick(node)">
              {{ node.label }}
            </span>
          </span>
        </el-tree>
      </div>
    </el-main>
    <!-- 按钮 -->
    <el-main class="transfer-button">
      <div v-if="multiple" style="overflow-wrap: break-word; margin-bottom: 20px">
        <el-button type="primary" circle @click="addAll">>></el-button>
      </div>
      <div style="overflow-wrap: break-word; margin-bottom: 20px">
        <el-button type="primary" icon="el-icon-arrow-right" circle :disabled="leftTreeCheckedKeys.length === 0" @click="add" />
      </div>
      <div style="overflow-wrap: break-word; margin-bottom: 20px">
        <el-button type="primary" icon="el-icon-arrow-left" circle :disabled="rightTreeCheckedKeys.length === 0" @click="remove" />
      </div>
      <div v-if="multiple" style="overflow-wrap: break-word">
        <el-button type="primary" circle @click="removeAll"> &lt;&lt; </el-button>
      </div>
    </el-main>
    <!-- 右侧容器 -->
    <el-main class="right-tree">
      <div class="tree-header">
        <div class="tree-top">
          <div class="tree-title">
            <el-checkbox v-model.trim="rightCheckAll" :indeterminate="isRightIndeterminate" @change="rightCheckAllChange">全选</el-checkbox>
            {{ rightTreeCheckedKeys.length }}/{{ rightTreeAllKeys.length }}
          </div>
        </div>
        <el-input v-if="showFilter" v-model.trim="rightFilterText" class="base-transfer-input" placeholder="输入名称过滤" size="mini" />
      </div>

      <!-- 右树 -->
      <div class="tree-container">
        <el-tree
          ref="rightTree"
          :data.sync="selfRightData"
          show-checkbox
          :node-key="rightProps.key"
          highlight-current
          :filter-node-method="rightFilterNode"
          :default-expanded-keys="rightTreeExpandedKey"
          :props="rightProps"
          @check="rightTreeChecked"
          @node-click="handleRightNodeClick"
        >
          <span slot-scope="{ node, data }">
            <span class="blockLabel" :title="data[rightProps.title]" @dblclick.stop="handleRightTextDblClick(node)">
              {{ node.label }}
            </span>
          </span>
        </el-tree>
      </div>
    </el-main>
  </el-container>
</template>

<script>
export default {
  name: 'BaseTransfer',
  props: {
    leftProps: {
      type: Object,
      default: () => {
        return {
          key: 'id',
          label: 'name',
          children: 'children',
          title: 'deptName'
        }
      }
    },
    rightProps: {
      type: Object,
      default: () => {
        return {
          key: 'id',
          label: 'name',
          children: 'children',
          title: 'deptName'
        }
      }
    },
    leftData: {
      type: Array,
      default: () => []
    },
    rightData: {
      type: Array,
      default: () => []
    },
    multiple: {
      type: Boolean,
      default: true
    },
    showFilter: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      selfLeftData: [],
      selfRightData: [],

      leftTreeAllKeys: [],
      isLeftIndeterminate: false,
      leftCheckAll: false,
      rightTreeLeafKeys: [],
      rightTreeAllKeys: [],
      isRightIndeterminate: false,
      rightCheckAll: false,
      leftFilterText: '',
      rightFilterText: '',

      leftTreeExpandedKey: [],
      rightTreeExpandedKey: [],
      leftTreeCheckedKeys: [],
      leftTreeCheckedNodes: [],
      leftTreeHalfCheckedKeys: [],
      leftTreeHalfCheckedNodes: [],
      rightTreeCheckedKeys: [],
      rightTreeCheckedNodes: [],
      rightTreeHalfCheckedKeys: [],
      rightTreeHalfCheckedNodes: [],

      clickTimer: null,
      rightClickTimer: null
    }
  },
  watch: {
    leftData: {
      handler(val) {
        this.selfLeftData = JSON.parse(JSON.stringify(val))
        this.leftTreeAllKeys = this.getAllKey(val, this.leftProps.key)
        if (val.length > 0) {
          this.disabledLeftNode()
        }
      },
      deep: true
    },
    rightData: {
      handler(val) {
        this.selfRightData = JSON.parse(JSON.stringify(val))
        this.rightTreeAllKeys = this.getAllKey(this.selfRightData, this.rightProps.key)
        this.rightTreeLeafKeys = this.getLeafkey(this.selfRightData)
        if (val.length > 0) {
          this.disabledRightNode()
        }
      },
      immediate: true,
      deep: true
    },
    leftFilterText(val) {
      this.$refs.leftTree?.filter(val)
    },
    rightFilterText(val) {
      this.$refs.rightTree?.filter(val)
    }
  },
  mounted() {
    setTimeout(() => {
      this.selfLeftData = JSON.parse(JSON.stringify(this.leftData))
      this.selfRightData = JSON.parse(JSON.stringify(this.rightData))
      this.leftTreeAllKeys = this.getAllKey(this.selfLeftData, this.leftProps.key)
      this.rightTreeAllKeys = this.getAllKey(this.selfRightData, this.rightProps.key)
      this.rightTreeLeafKeys = this.getLeafkey(this.selfRightData)
      this.disabledLeftNode()
      this.disabledRightNode()
    }, 300)
  },
  methods: {
    isNumberType(key, data) {
      if (!data || data.length === 0) return true
      const firstItem = data[0]
      return typeof firstItem[key] === 'number'
    },

    // 左树单击勾选
    handleLeftNodeClick(data, node) {
      if (node.disabled) return
      const leftTree = this.$refs.leftTree
      if (!leftTree) return

      this.clickTimer = setTimeout(() => {
        const isChecked = leftTree.getCheckedKeys().includes(node.key)
        leftTree.setChecked(node.key, !isChecked)
        this.$nextTick(() => this.leftTreeChecked())
      }, 300)
    },

    // 左树文本双击迁移
    handleLeftTextDblClick(node) {
      if (!node || node.disabled || !node.data) return
      const leftTree = this.$refs.leftTree
      if (!leftTree) return

      // 清除单击定时器，避免冲突
      if (this.clickTimer) {
        clearTimeout(this.clickTimer)
        this.clickTimer = null
      }

      // 关键修复：手动将当前节点添加到选中节点列表
      this.leftTreeCheckedNodes = [node.data] // 直接指定要迁移的节点
      this.leftTreeCheckedKeys = [node.key] // 同步选中key

      // 执行迁移（无需清空勾选，因为已手动指定选中节点）
      this.$nextTick(() => {
        this.add() // 此时add方法能获取到leftTreeCheckedNodes
      })
    },

    // 右树单击勾选
    handleRightNodeClick(data, node) {
      if (node.disabled) return
      const rightTree = this.$refs.rightTree
      if (!rightTree) return

      this.rightClickTimer = setTimeout(() => {
        const isChecked = rightTree.getCheckedKeys().includes(node.key)
        rightTree.setChecked(node.key, !isChecked)
        this.$nextTick(() => this.rightTreeChecked())
      }, 300)
    },

    // 右树文本双击迁移
    handleRightTextDblClick(node) {
      if (!node || node.disabled || !node.data) return
      const rightTree = this.$refs.rightTree
      if (!rightTree) return

      // 清除单击定时器
      if (this.rightClickTimer) {
        clearTimeout(this.rightClickTimer)
        this.rightClickTimer = null
      }

      // 关键修复：手动将当前节点添加到选中节点列表
      this.rightTreeCheckedNodes = [node.data] // 直接指定要迁移的节点
      this.rightTreeCheckedKeys = [node.key] // 同步选中key

      // 执行迁移
      this.$nextTick(() => {
        this.remove() // 此时remove方法能获取到rightTreeCheckedNodes
      })
    },

    leftCheckAllChange(val) {
      const leftTree = this.$refs.leftTree
      if (!leftTree) return

      if (val) {
        const topAvailableKey = []
        this.selfLeftData.forEach(topItem => {
          if (!topItem.disabled) {
            topAvailableKey.push(topItem[this.leftProps.key])
          }
        })
        leftTree.setCheckedKeys(topAvailableKey)
        this.isLeftIndeterminate = false
      } else {
        leftTree.setCheckedKeys([])
      }
      this.$nextTick(() => {
        this.leftTreeChecked()
      })
    },

    rightCheckAllChange(val) {
      const rightTree = this.$refs.rightTree
      if (!rightTree) return

      if (val) {
        const topAvailableKey = []
        this.selfRightData.forEach(topItem => {
          if (!topItem.disabled) {
            topAvailableKey.push(topItem[this.rightProps.key])
          }
        })
        rightTree.setCheckedKeys(topAvailableKey)
        this.isRightIndeterminate = false
      } else {
        rightTree.setCheckedKeys([])
      }
      this.$nextTick(() => {
        this.rightTreeChecked()
      })
    },

    leftFilterNode(value, data) {
      if (!value) return true
      return data[this.leftProps.label].indexOf(value) !== -1
    },

    rightFilterNode(value, data) {
      if (!value) return true
      return data[this.rightProps.label].indexOf(value) !== -1
    },

    disabledLeftNode(arr = this.selfLeftData) {
      return arr.map(item => {
        if (item.children && item.children instanceof Array) {
          item.children = this.disabledLeftNode(item.children)
        }
        const isExist = this.rightTreeLeafKeys.some(key => {
          return item[this.leftProps.key] === key
        })
        const isAllChildDisabled =
          item.children instanceof Array && item.children.length > 0 && item.children.every(child => child.disabled)
        this.$set(item, 'disabled', item.isDisabled || isExist || isAllChildDisabled)
        return item
      })
    },

    disabledRightNode(arr = this.selfRightData) {
      return arr.map(item => {
        if (item.children && item.children instanceof Array) {
          item.children = this.disabledRightNode(item.children)
        }
        const isAllChildDisabled =
          item.children instanceof Array && item.children.length > 0 && item.children.every(child => child.disabled)
        this.$set(item, 'disabled', item.isDisabled || isAllChildDisabled)
        return item
      })
    },

    getLeafkey(data = this.selfRightData, returnArr = []) {
      if (data && data instanceof Array) {
        data.forEach(item => {
          const children = item[this.rightProps.children]
          if (!children || JSON.stringify(children) === '[]') {
            returnArr.push(item[this.rightProps.key])
          } else {
            this.getLeafkey(children, returnArr)
          }
        })
      }
      return returnArr
    },

    getAllKey(data, keyProp, returnArr = []) {
      if (data && data instanceof Array) {
        data.forEach(item => {
          returnArr.push(item[keyProp])
          this.getAllKey(item[this.rightProps.children], keyProp, returnArr)
        })
      }
      return returnArr
    },

    leftTreeChecked() {
      const leftTree = this.$refs.leftTree
      if (!leftTree) {
        this.leftTreeCheckedKeys = []
        this.leftTreeCheckedNodes = []
        this.leftTreeHalfCheckedKeys = []
        this.leftTreeHalfCheckedNodes = []
        return
      }
      this.leftTreeCheckedKeys = leftTree.getCheckedKeys() || []
      this.leftTreeCheckedNodes = leftTree.getCheckedNodes() || []
      this.leftTreeHalfCheckedKeys = leftTree.getHalfCheckedKeys() || []
      this.leftTreeHalfCheckedNodes = leftTree.getHalfCheckedNodes() || []
    },

    rightTreeChecked() {
      const rightTree = this.$refs.rightTree
      if (!rightTree) {
        this.rightTreeCheckedKeys = []
        this.rightTreeCheckedNodes = []
        this.rightTreeHalfCheckedKeys = []
        this.rightTreeHalfCheckedNodes = []
        return
      }
      this.rightTreeCheckedKeys = rightTree.getCheckedKeys() || []
      this.rightTreeCheckedNodes = rightTree.getCheckedNodes() || []
      this.rightTreeHalfCheckedKeys = rightTree.getHalfCheckedKeys() || []
      this.rightTreeHalfCheckedNodes = rightTree.getHalfCheckedNodes() || []
    },

    add() {
      this.leftCheckAll = false
      this.rightCheckAll = false

      // 修复：如果是双击触发，直接使用手动设置的checkedNodes
      const nodesToAdd =
        this.leftTreeCheckedNodes.length > 0 ? this.leftTreeCheckedNodes : [...this.leftTreeHalfCheckedNodes, ...this.leftTreeCheckedNodes]

      // 检查是否有节点需要迁移
      if (nodesToAdd.length === 0) return

      // 处理单选限制（如果需要）
      if (!this.multiple && nodesToAdd.length + this.selfRightData.length > 1) {
        this.$message.warning('只能选择一项，请重新选择！')
        return
      }

      // 迁移节点到右树
      nodesToAdd.forEach(node => {
        const isExist = this.rightTreeAllKeys.some(key => key === node[this.leftProps.key])
        if (!isExist) {
          const obj = { ...node }
          obj[this.rightProps.key] = node[this.leftProps.key]
          obj[this.rightProps.label] = node[this.leftProps.label]
          this.$refs.rightTree?.append(obj, node.parentid)
        }
      })

      // 更新状态
      this.rightTreeAllKeys = this.getAllKey(this.selfRightData, this.rightProps.key)
      this.rightTreeLeafKeys = this.getLeafkey(this.selfRightData)
      this.disabledLeftNode()
      this.$refs.leftTree?.setCheckedKeys([])
      this.leftTreeCheckedNodes = [] // 清空选中列表
      this.leftTreeCheckedKeys = []
      this.emitData()
    },

    addAll() {
      this.leftCheckAllChange(true)
      this.$nextTick(() => {
        this.add()
      })
    },

    remove() {
      this.leftCheckAll = false
      this.rightCheckAll = false
      const rightTree = this.$refs.rightTree
      if (!rightTree) return

      // 修复：如果是双击触发，直接使用手动设置的checkedNodes
      const nodesToRemove =
        this.rightTreeCheckedNodes.length > 0
          ? this.rightTreeCheckedNodes
          : [...this.rightTreeHalfCheckedNodes, ...this.rightTreeCheckedNodes]

      if (nodesToRemove.length === 0) return

      // 从右树移除节点
      nodesToRemove.forEach(node => {
        rightTree.remove(node)
      })

      // 更新状态
      rightTree.setCheckedKeys([])
      this.rightTreeAllKeys = this.getAllKey(this.selfRightData, this.rightProps.key)
      this.rightTreeLeafKeys = this.getLeafkey(this.selfRightData)
      this.rightTreeCheckedNodes = [] // 清空选中列表
      this.rightTreeCheckedKeys = []
      this.disabledLeftNode()
      this.emitData()
    },

    removeAll() {
      this.rightCheckAllChange(true)
      this.$nextTick(() => {
        this.remove()
      })
    },

    emitData() {
      this.$nextTick(() => {
        const obj = {
          newKeys: this.getAllKey(this.selfRightData, this.rightProps.key),
          newDatas: this.selfRightData
        }
        this.$emit('getDatas', obj)
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.tree-transfer {
  width: 100%;
  height: 100%;
  display: flex;
  .left-tree,
  .right-tree {
    width: 43%;
    height: 100%;
    background: #fff;
    border: solid 1px #cfd8dc;
    border-radius: 5px;
    position: relative;
    padding: 5px;
    display: flex;
    flex-direction: column;
    .tree-header {
      height: 35px;
    }
    .tree-container {
      flex: 1;
      overflow: auto;
    }
    .base-transfer-input {
      width: 100%;
    }
  }
}
.transfer-button {
  width: 70px !important;
  position: relative;
  margin: 0 auto;
  text-align: center;
  align-self: center;
  padding: 0;
  .el-button {
    padding: 12px;
  }
}
.tree-top {
  background-color: #cfd8dc;
  font-size: 16px;
  border-radius: 5px;
}
.tree-title {
  margin-left: 10px;
  padding: 3px;
}

/* 优化树节点样式，分离 checkbox 和文本 */
.el-tree-node__content {
  .el-checkbox {
    margin-right: 8px;
    cursor: pointer;
  }
  .el-tree-node__label {
    cursor: pointer;
  }
}
.el-tree-node__content .el-checkbox {
  user-select: none;
}
.blockLabel {
  display: block;
  width: 150px;
  line-height: 26px;
}
</style>
