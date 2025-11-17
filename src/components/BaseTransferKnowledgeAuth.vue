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
          check-on-click-node
          :node-key="leftProps.key"
          :default-expanded-keys="leftTreeExpandedKey"
          :filter-node-method="leftFilterNode"
          highlight-current
          :props="leftProps"
          @check="leftTreeChecked"
        />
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
        <!--  eslint-disable-next-line vue/no-parsing-error -->
        <el-button type="primary" circle @click="removeAll"> << </el-button>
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
          check-on-click-node
          :data.sync="selfRightData"
          show-checkbox
          :node-key="rightProps.key"
          highlight-current
          :filter-node-method="rightFilterNode"
          :default-expanded-keys="rightTreeExpandedKey"
          :props="rightProps"
          @check="rightTreeChecked"
        />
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
          children: 'children'
        }
      }
    },
    rightProps: {
      type: Object,
      default: () => {
        return {
          key: 'id',
          label: 'name',
          children: 'children'
        }
      }
    },
    leftData: {
      type: Array,
      default: () => {
        return []
      }
    },
    rightData: {
      type: Array,
      default: () => {
        return []
      }
    },
    ifAbleChoice: {
      type: Boolean,
      default: false,
      require: false
    },
    ableChoiceUser: {
      type: Array,
      default: () => {
        return []
      }
    },
    ableChoiceDep: {
      type: Array,
      default: () => {
        return []
      }
    },
    // 是否多选，默认为是
    multiple: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    showFilter: {
      type: Boolean,
      default: () => {
        return true
      }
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
      // 左树checked状态
      leftTreeCheckedKeys: [],
      leftTreeCheckedNodes: [],
      leftTreeHalfCheckedKeys: [],
      leftTreeHalfCheckedNodes: [],
      // 右树checked状态
      rightTreeCheckedKeys: [],
      rightTreeCheckedNodes: [],
      rightTreeHalfCheckedKeys: [],
      rightTreeHalfCheckedNodes: []
    }
  },
  watch: {
    leftData: {
      handler(val) {
        this.selfLeftData = JSON.parse(JSON.stringify(val))
        this.leftTreeAllKeys = this.getAllKey(val)
        // console.log('leftData')
        if (val.length > 0) {
          this.disabledLeftNode()
        }
      },
      deep: true
    },
    rightData: {
      handler(val) {
        // console.log('BaseTransfer rightData', val)
        this.selfRightData = JSON.parse(JSON.stringify(val))
        this.rightTreeAllKeys = this.getAllKey(this.selfRightData)
        this.rightTreeLeafKeys = this.getLeafkey(this.selfRightData)
        if (val.length > 0) {
          this.disabledRightNode()
        }
      },
      immediate: true,
      deep: true
    },
    leftFilterText(val) {
      this.$refs.leftTree.filter(val)
    },
    rightFilterText(val) {
      this.$refs.rightTree.filter(val)
    }
  },
  mounted() {
    console.log(this.ableChoiceDep, 20)
  },
  methods: {
    leftCheckAllChange(val) {
      if (val) {
        // 查询有效节点
        const topAvailableKey = []
        this.selfLeftData.forEach(topItem => {
          // console.log(topItem)
          if (!topItem.disabled) {
            topAvailableKey.push(topItem[this.leftProps.key])
          }
        })
        // 将有效节点都check
        this.$refs.leftTree.setCheckedKeys(topAvailableKey)
        this.isLeftIndeterminate = false
      } else {
        this.$refs.leftTree.setCheckedKeys([])
      }
      // 重新获取checked节点
      this.$nextTick(() => {
        this.leftTreeChecked()
      })
    },
    rightCheckAllChange(val) {
      if (val) {
        // 查询有效节点
        const topAvailableKey = []
        this.selfRightData.forEach(topItem => {
          // console.log(topItem)
          if (!topItem.disabled) {
            topAvailableKey.push(topItem[this.leftProps.key])
          }
        })
        // 将有效节点都check
        this.$refs.rightTree.setCheckedKeys(topAvailableKey)
        this.isLeftIndeterminate = false
      } else {
        this.$refs.rightTree.setCheckedKeys([])
      }
      // 重新获取checked节点
      this.$nextTick(() => {
        this.rightTreeChecked()
      })
    },
    // 可选列表过滤函数
    leftFilterNode(value, data) {
      if (!value) return true
      return data[this.leftProps.label].indexOf(value) !== -1
    },
    // 已选列表过滤函数
    rightFilterNode(value, data) {
      if (!value) return true
      return data[this.rightProps.label].indexOf(value) !== -1
    },
    // 根据右树列表，禁用左树节点
    disabledLeftNode(arr = this.selfLeftData) {
      // console.log('执行了disabledLeftNode')
      // // console.log(arr);
      // 使用map循环左树所有节点
      return arr.map(item => {
        // // console.log(item[this.leftProps.label]);
        // 嵌套循环处理子节点
        if (item.children && item.children instanceof Array) {
          item.children = this.disabledLeftNode(item.children)
        }
        // 在右树子节点的keys中查找该节点的key，如找到则禁用该节点
        const isExist = this.rightTreeLeafKeys.some(key => {
          return item[this.leftProps.key] === key
        })
        // 循环该节点所有的child，如所有child的disabled属性为true时禁用该节点
        const isAllChildDisabled =
          item.children instanceof Array &&
          item.children.length > 0 &&
          item.children.every(child => {
            return child.disabled
          })
        const ableChoiceDepList = Array.isArray(this.ableChoiceDep) && !this.ableChoiceDep.includes(item.deptId * 1)
        const disabledChoice =
          this.ifAbleChoice && Array.isArray(this.ableChoiceUser) && !this.ableChoiceUser.includes(item[this.leftProps.key] * 1)
        console.log(ableChoiceDepList, item.isDisabled, isExist, isAllChildDisabled, disabledChoice, 19)
        if (item.isDisabled || isExist || isAllChildDisabled || (disabledChoice && ableChoiceDepList)) {
          this.$set(item, 'disabled', true)
        } else {
          this.$set(item, 'disabled', false)
        }

        return item
      })
    },
    // 根据右树列表，禁用左树节点
    disabledRightNode(arr = this.selfRightData) {
      // console.log('执行了disabledLeftNode')
      // // console.log(arr);
      // 使用map循环左树所有节点
      return arr.map(item => {
        // // console.log(item[this.leftProps.label]);
        // 嵌套循环处理子节点
        if (item.children && item.children instanceof Array) {
          item.children = this.disabledRightNode(item.children)
        }
        // 循环该节点所有的child，如所有child的disabled属性为true时禁用该节点
        const isAllChildDisabled =
          item.children instanceof Array &&
          item.children.length > 0 &&
          item.children.every(child => {
            return child.disabled
          })
        console.log(item.isDisabled, isAllChildDisabled, 10101)
        if (item.isDisabled || isAllChildDisabled) {
          this.$set(item, 'disabled', true)
        } else {
          this.$set(item, 'disabled', false)
        }
        return item
      })
    },
    // 获取右树所有叶子节点的key；
    getLeafkey(data = this.selfRightData, returnArr = []) {
      if (data && data instanceof Array) {
        data.forEach(item => {
          const children = item[this.rightProps.children]
          // // console.log(item[this.rightProps.children]);
          if (!children || JSON.stringify(children) === '[]') {
            returnArr.push(item[this.rightProps.key])
          } else {
            this.getLeafkey(children, returnArr)
          }
        })
      }
      // // console.log(returnArr);
      return returnArr
    },
    // 获取树形结构数组的所有节点的key
    getAllKey(data, returnArr = []) {
      if (data && data instanceof Array) {
        data.forEach(item => {
          returnArr.push(item[this.rightProps.key])
          this.getAllKey(item[this.rightProps.children], returnArr)
        })
      }
      return returnArr
    },
    // 获取左树checked及halfChecked节点
    leftTreeChecked() {
      this.leftTreeCheckedKeys = this.$refs.leftTree.getCheckedKeys()
      this.leftTreeCheckedNodes = this.$refs.leftTree.getCheckedNodes()
      this.leftTreeHalfCheckedKeys = this.$refs.leftTree.getHalfCheckedKeys()
      this.leftTreeHalfCheckedNodes = this.$refs.leftTree.getHalfCheckedNodes()
    },
    // 获取右树checked及halfChecked节点
    rightTreeChecked() {
      // console.log('执行了rightTreeChecked')
      this.rightTreeCheckedKeys = this.$refs.rightTree.getCheckedKeys()
      this.rightTreeCheckedNodes = this.$refs.rightTree.getCheckedNodes()
      this.rightTreeHalfCheckedKeys = this.$refs.rightTree.getHalfCheckedKeys()
      this.rightTreeHalfCheckedNodes = this.$refs.rightTree.getHalfCheckedNodes()
    },
    // 向右树添加节点
    add() {
      this.leftCheckAll = false
      this.rightCheckAll = false
      const allNodeLength = this.leftTreeHalfCheckedNodes.length + this.leftTreeCheckedNodes.length + this.selfRightData.length
      if (!this.multiple && allNodeLength > 1) {
        this.$message.warning('只能选择一项，请重新选择！')
        return
      }
      // 先处理halfCheackedNodes
      // console.log(this.leftTreeHalfCheckedNodes, this.rightTreeAllKeys)
      this.leftTreeHalfCheckedNodes.forEach(node => {
        const isHalfCheckedNodesExist = this.rightTreeAllKeys.some(key => {
          // // console.log(key);
          return key === node[this.leftProps.key]
        })
        // console.log(!isHalfCheckedNodesExist)
        if (!isHalfCheckedNodesExist) {
          const obj = { ...node }
          obj[this.rightProps.key] = node[this.leftProps.key]
          obj[this.rightProps.label] = node[this.leftProps.label]
          this.$refs.rightTree.append(obj, node.parentid)
        }
      })
      // 再处理cheackedNodes
      // console.log(this.leftTreeCheckedNodes, this.rightTreeAllKeys)
      this.leftTreeCheckedNodes.forEach(node => {
        const isCheckedNodesExist = this.rightTreeAllKeys.some(key => {
          return key === node[this.leftProps.key]
        })
        // console.log(!isCheckedNodesExist, node.parentid)
        if (!isCheckedNodesExist) {
          const obj = { ...node }
          obj[this.rightProps.key] = node[this.leftProps.key]
          obj[this.rightProps.label] = node[this.leftProps.label]
          this.$refs.rightTree.append(obj, node.parentid)
        }
      })
      // console.log(this.selfRightData)

      this.rightTreeAllKeys = this.getAllKey(this.selfRightData)
      this.rightTreeLeafKeys = this.getLeafkey(this.selfRightData)
      this.disabledLeftNode()

      this.$refs.leftTree.setCheckedKeys([])
      this.leftTreeCheckedKeys.length = 0
      this.emitData()
    },
    addAll() {
      this.leftCheckAllChange(true)
      this.$nextTick(() => {
        this.add()
      })
    },
    // 移除右树节点
    remove() {
      this.leftCheckAll = false
      this.rightCheckAll = false
      const removeNode = this.$refs.rightTree.getCheckedNodes()
      removeNode.forEach(node => {
        this.$refs.rightTree.remove(node)
      })
      // this.disabledLeftNode()
      // this.selfLeftData.push(1111)
      this.$refs.rightTree.setCheckedKeys([])
      this.rightTreeAllKeys = this.getAllKey(this.selfRightData)
      this.rightTreeLeafKeys = this.getLeafkey(this.selfRightData)
      this.rightTreeCheckedKeys.length = 0
      this.disabledLeftNode()
      this.emitData()
    },
    removeAll() {
      this.rightCheckAllChange(true)
      this.$nextTick(() => {
        this.remove()
      })
    },
    // 将原始已分配key和最新已分配key传给父组件
    emitData() {
      this.$nextTick(() => {
        const obj = {
          originalKeys: this.getAllKey(this.originalDatas),
          newKeys: this.getAllKey(this.selfRightData),
          originalDatas: this.originalDatas,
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
  /* padding-top:-10px !important */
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
      height: 30px;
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
  position: relative; /*脱离文档流*/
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
  line-height: 25px;
}
.tree-title {
  /* text-align: center; */
  margin-left: 10px;
}
</style>
