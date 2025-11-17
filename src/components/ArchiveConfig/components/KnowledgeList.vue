<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-02-17 13:52:19
-->
<template>
  <el-dialog :visible.sync="dialogVisible" title="选择目录" width="30%" append-to-body @close="handleClose">
    <el-input v-model="filterText" placeholder="输入关键字进行过滤">
      <i slot="suffix" class="el-input__icon el-icon-search"></i>
    </el-input>
    <el-tree
      ref="tree"
      class="filter-tree"
      node-key="id"
      show-checkbox
      default-expand-all
      :check-strictly="true"
      :data="treeData"
      :props="defaultProps"
      :filter-node-method="filterNode"
      :default-checked-keys="checkedKeys"
      @check="handleCheck"
    >
      <template slot-scope="{ node }">
        <el-tooltip v-if="node.label.length > 10" effect="dark" placement="top" :content="node.label">
          <span class="custom-tree-node">
            <span class="labelSpan">{{ node.label }}</span>
          </span>
        </el-tooltip>
        <span v-else class="custom-tree-node">
          <span class="labelSpan">{{ node.label }}</span>
        </span>
      </template>
    </el-tree>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'KnowledgeList',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    treeData: {
      type: Array,
      default: () => []
    },
    value: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      dialogVisible: this.visible,
      filterText: '',
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      checkedNodes: [], // 选中的节点
      checkedKeys: [] // 选中的节点的 key
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val
        if (val) {
          if (this.value.length > 0) {
            this.checkedNodes = []
            this.checkedKeys = []
            // 递归遍历树节点
            const traverseTree = nodes => {
              nodes.forEach(item => {
                this.value.forEach(val => {
                  if (val.catalogyCode === item.code) {
                    this.checkedNodes.push(item)
                    this.checkedKeys.push(item.id)
                  }
                })
                if (item.children && item.children.length > 0) {
                  traverseTree(item.children)
                }
              })
            }
            traverseTree(this.treeData)
          }
        }
      },
      immediate: true,
      deep: true
    },
    filterText(val) {
      this.$refs.tree.filter(val)
    }
  },
  methods: {
    // 过滤节点
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    // 节点选中事件
    handleCheck(data, checkedStatus) {
      this.checkedNodes = checkedStatus.checkedNodes
    },
    // 确定按钮
    handleConfirm() {
      const selectedNodes = this.checkedNodes ?? []
      this.$emit('confirm', selectedNodes)
      this.dialogVisible = false
    },
    // 关闭弹窗
    handleClose() {
      this.$emit('close')
    }
  }
}
</script>

<style scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
.labelSpan {
  margin-left: 5px;
}
.filter-tree {
  max-height: 550px;
  overflow-y: auto;
}
</style>
