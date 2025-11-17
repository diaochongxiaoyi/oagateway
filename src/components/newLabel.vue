<template>
  <div style="text-align: left; height: 32px; overflow: hidden" :width="width">
    <el-input
      v-model="showContent"
      placeholder="请选择标签"
      data-value="dhoni"
      class="inputClass"
      :clearable="clearable"
      :disabled="disabled"
      :style="'width:' + width"
      :width="width"
      :size="size"
      readonly
      @clear="clearHandle"
      @click.native="!disabled && clickSelect()"
    >
      <span slot="suffix">
        <i
          v-show="showContent && clearable"
          class="el-icon-circle-close closeIcon"
          style="margin-left: 5px; cursor: pointer"
          @click.stop="clearHandle"
        ></i>
        <i
          style="font-size: 18px; line-height: 28px; float: right; margin-left: 0px"
          class="el-icon-s-operation"
          @click.stop="!disabled && clickSelect()"
        />
      </span>
      <!-- <i
        slot="suffix"
        style="font-size: 18px; line-height: 28px; float: right; margin-left: 0px"
        class="el-icon-s-operation"
        @click.stop="!disabled && clickSelect()"
      /> -->
    </el-input>
    <el-dialog
      v-if="dialogVisible"
      title="选择标签"
      append-to-body
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :modal-append-to-body="true"
      :width="dialogWidth"
      @before-close="clickCancel"
    >
      <el-container class="container">
        <el-aside class="orgTree">
          <el-input v-model="filterText" placeholder="输入标签名称进行过滤" />
          <el-tree
            ref="orgTree"
            class="filter-tree"
            :data.sync="labelList"
            :props="defaultProps"
            accordion
            node-key="id"
            show-checkbox
            check-strictly
            default-expand-all
            :filter-node-method="filterNode"
            @check-change="checkChanged"
          />
        </el-aside>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="clickCancel">取 消</el-button>
        <el-button size="mini" type="primary" @click="clickOk">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'BaseLabelChoiceKnowledge',
  props: {
    // 双向绑定的值
    value: {
      type: [Number, Array, String],
      default: null
    },
    id: {
      type: Number,
      default: 1
    },
    // 是否多选，默认为否
    multiple: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    // 数据对象中与value对应的字段名称
    valueField: {
      type: String,
      default: () => {
        return 'id'
      }
    },
    size: {
      type: String,
      default: () => {
        return 'mini'
      }
    },
    // input 宽度
    width: {
      type: String,
      default: '100%'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    dialogWidth: {
      type: String,
      default: '300px'
    },
    clearable: {
      type: Boolean,
      default: () => {
        return true
      }
    },
    content: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      selectedNode: [],
      backupSelectedNode: [],
      showContent: '',
      filterText: '',
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      defaultValue: '',
      dialogVisible: false,
      organizationList: [],
      labelList: []
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val) {
          if (this.labelList.length === 0) {
            this.init()
          }
        } else {
          this.showContent = ''
          this.selectedNode = []
        }
      },
      immediate: true,
      deep: true
    },
    filterText(val) {
      this.$refs.orgTree.filter(val)
    },
    dialogVisible(val) {
      if (val) {
        this.defaultValue = this.value
        this.getlabelTreeList()
        this.initCheckedKeys(this.value)
      }
    }
  },
  methods: {
    async init() {
      this.showContent = ''
      // 根据value获取描述、初始化右侧已选列表
      if (!this.value || this.value.length === 0) {
        this.selectedNode = []
        return
      }
      await this.getlabelTreeList()
      setTimeout(() => {
        this.recursiveTree(this.labelList, true)
      }, 50)
    },
    recursiveTree(nodes, isroot) {
      let temp = 0
      nodes.forEach(node => {
        if (this.value.includes(Number(node.id))) {
          // this.showContent += node.name + ', '
          temp = 1
          if (!this.selectedNode.some(i => i.id === node.id)) {
            this.selectedNode.push(node)
          }
        }
        if (node.children) {
          this.recursiveTree(node.children, false)
        }
      })
      // if (temp) this.showContent = this.showContent.trim().slice(0, -1)
      if (isroot) this.showContent = this.selectedNode.map(i => i.name).join(',')
    },
    getlabelTreeList() {
      return this.$commonGet('knowledge', 'labelTreeList').then(res => {
        if (res.code === 200) {
          this.labelList = res.result
          this.setCheckability(this.labelList)
        }
      })
    },
    //设置根节点不能选择
    setCheckability(nodes) {
      nodes.forEach(node => {
        // 根据rootFlag的值设置节点的可勾选状态
        if (node.rootFlag) {
          node.disabled = true // 假设我们添加或修改一个表示是否禁用的属性'disabled'
        }
        // 如果节点有子节点，递归调用本函数
        if (node.children && Array.isArray(node.children) && node.children.length > 0) {
          this.setCheckability(node.children)
        }
      })
    },
    // 点击选择按钮时打开dialog
    clickSelect() {
      this.dialogVisible = true
      this.getlabelTreeList()
    },
    checkChanged(data, checked) {
      if (checked) {
        if (!this.multiple) {
          this.selectedNode = []
          this.$refs.orgTree.setCheckedKeys([data[this.valueField]])
        }
        if (!this.selectedNode.some(node => node.id === data.id)) {
          // 如果不存在，则添加到数组中
          this.selectedNode.push(data)
        }
      } else {
        this.selectedNode = this.selectedNode.filter(item => {
          return item.id !== data.id
        })
      }
    },
    filterNode(value, data) {
      if (!value) return true
      return data[this.defaultProps.label].indexOf(value) !== -1
    },
    // 点击确定按钮时，通过input事件将值传给父组件（input事件将同步更新v-model绑定的字段）
    clickOk() {
      this.showContent = ''
      const selectedKey = this.selectedNode.map((item, index) => {
        if (index === 0) {
          this.showContent += item.name
        } else {
          this.showContent += '、' + item.name
        }
        return item.id
      })
      console.log(selectedKey)
      if (this.multiple) {
        // 多选返回数组
        this.showContent = this.selectedNode && this.selectedNode.map(item => item.name).join()
        this.$emit('input', selectedKey)
        this.$emit('change', { value: selectedKey, obj: this.selectedNode, index: this.$attrs.index })
        console.log(this.selectedNode)
        this.$emit('getOrgInfo', this.selectedNode)
      } else {
        // 单选返回字符串
        this.showContent = this.selectedNode && this.selectedNode[0] && this.selectedNode[0].name
        this.$emit('input', selectedKey[0])
        this.$emit('change', { value: selectedKey[0], obj: this.selectedNode[0], index: this.$attrs.index })
        console.log(this.selectedNode)
        this.$emit('getOrgInfo', this.selectedNode)
      }
      this.dialogVisible = false
    },
    clickCancel() {
      this.dialogVisible = false
      // 点击取消还原默认值
      this.$emit('input', this.defaultValue)
      this.selectedNode = [...this.backupSelectedNode]
    },
    clearHandle() {
      //   console.log(this.value)
      this.showContent = ''
      this.selectedNode.length = 0
      this.backupSelectedNode.length = 0
      const nullValue = this.value instanceof Array ? [] : null
      this.$emit('input', nullValue)
      this.$emit('getOrgInfo', this.selectedNode)
    },
    initCheckedKeys(value) {
      this.$nextTick(() => {
        if (value) {
          if (this.multiple) {
            this.$refs.orgTree.setCheckedKeys(value)
          } else {
            this.$refs.orgTree.setCheckedKeys([value])
          }
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.el-dialog {
  height: 300px;
  overflow: auto;
}
.container {
  width: 100%;
  height: 450px;

  /* padding-top:-10px !important */
}
.orgTree {
  width: 150px;
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  .filter-tree {
    overflow: auto;
    margin-top: 5px;
  }
  .left-tab {
    box-sizing: border-box;
    overflow: auto;
    height: 100%;
  }
}
.wrapper {
  width: 100%;
  /* height: 300px; */
}
.el-dialog__body {
  padding-top: 0px;
  padding-bottom: 0px;
}
.el-dialog__wrapper {
  z-index: 2030;
}
.customTR {
  .el-col {
    padding: 10px;
  }
}
.select-container {
  margin-left: 20px;
  width: 90%;
}
.inputClass {
  .closeIcon {
    display: none;
  }
  &:hover {
    .closeIcon {
      display: inline;
    }
  }
}
</style>
