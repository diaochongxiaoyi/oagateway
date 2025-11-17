<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-07-05 09:38:39
-->
<template>
  <el-dialog title="目录信息" :visible.sync="dialogVisible" width="600px" @close="handleClose">
    <div class="dialog-content">
      <div class="text-container">
        <span class="dialog-text">请勾选分类:</span>
      </div>
      <div class="tree-container">
        <div style="margin-bottom: 15px">
          <el-input v-model="filterText" placeholder="请输入关键字进行过滤" />
        </div>
        <el-tree
          ref="treeRef"
          :data="treeData"
          node-key="id"
          :props="defaultProps"
          show-checkbox
          :filter-node-method="filterNode"
          :default-expand-all="true"
          check-strictly
        />
      </div>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="handleConfirm">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: 'attion-tree-select',
  props: {
    orgParentIds: {
      default: '',
      type: String
    }
  },
  data() {
    return {
      dialogVisible: false, // 控制弹窗的显示隐藏
      filterText: '', // 过滤关键字
      defaultProps: {
        children: 'children',
        label: 'name',
        disabled: data => data.rootFlag
      },
      treeData: [],
      checkedIds: []
    }
  },
  watch: {
    filterText(val) {
      this.$refs.treeRef.filter(val)
    }
  },
  methods: {
    // 打开弹窗
    open() {
      this.dialogVisible = true
      this.loadTree()
    },
    // 关闭弹窗
    handleClose() {
      this.dialogVisible = false
      this.$emit('closed') // 关闭时触发事件，可选
    },
    loadTree() {
      this.$commonPost('knowledge', 'catalogyTree', { orgParentIds: this.orgParentIds }).then(res => {
        if (res.code == 200) {
          this.treeData = res?.result ?? []
          this.initCheckedState()
        }
      })
    },
    // 递归查找并收集所有符合条件的节点ID
    collectFavorFlagIds(data, ids = []) {
      data.forEach(node => {
        if (node.favorFlag === true) {
          ids.push(node.id)
        }
        if (node.children && node.children.length > 0) {
          this.collectFavorFlagIds(node.children, ids)
        }
      })
      return ids
    },

    initCheckedState() {
      // 使用递归函数收集所有符合条件的节点ID
      this.checkedIds = this.collectFavorFlagIds(this.treeData)
      // 设置所有符合条件节点的勾选状态
      this.$refs.treeRef.setCheckedKeys(this.checkedIds, true)
    },
    // 确认按钮点击事件
    async handleConfirm() {
      // 获取选中节点
      const checkedKeys = this.$refs.treeRef.getCheckedKeys()
      const add = checkedKeys.filter(id => !this.checkedIds.includes(id))
      const remove = this.checkedIds.filter(id => !checkedKeys.includes(id))
      if (add && Array.isArray(add) && add.length) await this.$commonPost('knowledge', 'catalogyFavor', add)
      //   if (res.code == 200) {
      if (remove && Array.isArray(remove) && remove.length) await this.$commonPost('knowledge', 'cancelCatalogyFavor', remove)
      // if (res2.code == 200) {
      this.$emit('changeFavor')
      //     }
      //   }

      this.handleClose()
    },
    // 过滤树节点方法
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    }
  }
}
</script>

<style lang="scss" scoped>
.dialog-content {
  // display: flex;
  // align-items: flex-start; /* 顶部对齐 */
  // justify-content: center; /* 水平居中 */
  width: 280px;
  margin: 0 auto;
  position: relative;
}

.text-container {
  position: absolute;
  margin-left: -90px;
  font-weight: 700;
  height: 28px;
  line-height: 28px;
}

.tree-container {
  flex-grow: 1; /* 让el-tree自适应剩余空间 */
}
</style>
