<template>
  <div style="text-align: left; height: 32px; overflow: hidden" :width="width">
    <el-input
      v-if="!textMode"
      v-model="showContent"
      placeholder="请选择组织"
      data-value="dhoni"
      readonly
      :clearable="clearable"
      :disabled="disabled"
      :style="'width:' + width"
      :width="width"
      :size="size"
      @clear="clearHandle"
      @click.native="!disabled && clickSelect()"
    >
      <i
        slot="suffix"
        style="font-size: 18px; line-height: 28px; float: right; margin-left: 0px"
        class="el-icon-s-operation"
        @click="!disabled && clickSelect()"
      />
    </el-input>
    <!-- 只读状态下显示纯文本 -->
    <span v-if="textMode">{{ showContent }}</span>
    <el-dialog
      v-if="dialogVisible"
      title="选择组织"
      append-to-body
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :modal-append-to-body="true"
      :width="dialogWidth"
      @before-close="clickCancel"
    >
      <el-container class="container">
        <el-aside class="orgTree">
          <el-input v-model="filterText" placeholder="输入组织名称进行过滤" />
          <el-tree
            ref="orgTree"
            class="filter-tree"
            :data.sync="organizationList"
            :props="defaultProps"
            accordion
            node-key="id"
            lazy
            show-checkbox
            check-strictly
            :load="loadNode"
            :default-expanded-keys="[-1]"
            :filter-node-method="filterNode"
            @check-change="checkChanged"
          />
        </el-aside>
        <el-main>
          <el-table :data="selectedNode" class="select-container">
            <el-table-column prop="snumber" label="组织编号" />
            <el-table-column prop="snameL2" label="组织名称" />
            <el-table-column prop="snumber" label="操作" width="80">
              <template slot-scope="scope">
                <el-button size="mini" type="danger" icon="el-icon-delete" @click.prevent="removeRow(scope.row.id)" />
              </template>
            </el-table-column>
          </el-table>
        </el-main>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button size="mini" @click="clickCancel">取 消</el-button>
        <el-button size="mini" type="primary" @click="clickOk">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import _ from 'loadsh'
export default {
  name: 'BaseOrganizationChoice',
  components: {},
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
    // 文本模式，只显示描述
    textMode: {
      type: Boolean,
      default: false
    },
    dialogWidth: {
      type: String,
      default: '900px'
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
    },
    adminDeptId: {
      type: [String, Number],
      default: ''
    },
    orgId: {
      type: [String, Number, Array],
      default: ''
    },
    orgList: {
      type: Array,
      default: () => []
    },
    organIdList: {
      type: Array,
      default: () => []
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
        label: 'snameL2'
      },
      defaultValue: '',
      dialogVisible: false,
      organizationList: [],
      nodeFirst: null,
      resolve: null,
      selfDeptId: this.adminDeptId === '' ? this.$store.state.user.deptId : this.adminDeptId,
      selfOrgId:
        this.orgId === '' || (Array.isArray(this.orgId) && this.orgId.length == 0) ? this.$store.state.user.buss_organ_id : this.orgId
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val) {
          if (this.organizationList.length === 0) {
            this.init()
          }
        } else {
          this.showContent = ''
          this.selectedNode = []
        }
      },
      immediate: true
    },
    filterText(val) {
      this.$refs.orgTree.filter(val)
    },
    adminDeptId(newValue) {
      this.selfDeptId = newValue
    },
    orgId(newValue, oldValue) {
      this.selfOrgId = newValue
      if (!_.isEqual(oldValue, newValue)) {
        this.$nextTick(() => {
          // this.nodeFirst.childNodes = []
          this.nodeFirst = this.nodeFirst ? { ...this.nodeFirst, level: 0 } : { level: 0 }
          this.loadNode(this.nodeFirst, this.resolve)
        })
      }
    },
    dialogVisible(val) {
      if (val) {
        this.defaultValue = this.value
        this.init()
        this.initCheckedKeys(this.value)
      }
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    async init() {
      this.showContent = ''
      // 根据value获取描述、初始化右侧已选列表
      if (!this.value || this.value.length === 0) {
        this.selectedNode = []
        return
      }
      const obj = { id_bus: this.value }
      if (this.multiple) {
        obj.id_bus = this.value.join(',')
      }
      await this.$commonGet('base', 'organizationPageList', obj).then(res => {
        if (res.code === 200) {
          this.showContent = ''
          this.selectedNode = res.result.records
          res.result.records.forEach((item, index) => {
            if (index === res.result.records.length - 1) {
              this.showContent = this.showContent + item.snameL2
            } else {
              this.showContent = this.showContent + item.snameL2 + '、'
            }
          })
        }
      })
    },
    filterNode(value, data) {
      if (!value) return true
      return data[this.defaultProps.label].indexOf(value) !== -1
    },
    loadNode(node, resolve) {
      this.nodeFirst = node
      this.resolve = resolve
      if (node.level === 0) {
        // node.data.disabled = true
        let obj
        if (typeof this.selfOrgId === 'object') {
          if (this.selfOrgId.length === 0) {
            obj = { id_bus: this.$store.state.user.buss_organ_id, pageSize: 1000, orderByNumber: 1 }
          }
          obj = { id_bus: this.selfOrgId.join(','), pageSize: 1000, orderByNumber: 1 }
        } else {
          obj = { id: this.selfOrgId ? this.selfOrgId : this.selfDeptId, pageSize: 1000, orderByNumber: 1 }
        }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          if (res.code === 200) {
            if (obj.id_bus) {
              if (obj.id_bus === this.orgId.join(',')) {
                if (Array.isArray(this.organIdList) && this.organIdList.length) {
                  resolve(
                    res.result.records.map(item => ({
                      ...item,
                      // selectable: this.organIdList.includes(item.id), // 确保子节点与父节点可选性一致
                      disabled: !this.organIdList.includes(item.id) // 同时根据可选性设置disabled属性
                    }))
                  )
                } else {
                  resolve(res.result.records)
                }
              }
            } else resolve(res.result.records)
            const selectedKey = this.selectedNode.map(item => item.id)
            this.initCheckedKeys(selectedKey)
          } else {
            resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, pageSize: 1000, orderByNumber: 1 }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          if (res.code === 200) {
            let records = []
            if (Array.isArray(this.organIdList) && this.organIdList.length) {
              records = res.result.records.map(item => ({
                ...item,
                // selectable: this.organIdList.includes(item.id) || !node.data.disabled, // 确保子节点与父节点可选性一致
                disabled: !(this.organIdList.includes(item.id) || !node.data.disabled) // 同时根据可选性设置disabled属性
              }))
            } else {
              records = res.result.records
            }
            const children = this.findChildrenById(this.orgList, node.data.id)
            if (children) {
              resolve(records.filter(i => children.find(val => val.id == i.id)))
            } else resolve(records)
            const selectedKey = this.selectedNode.map(item => item.id)
            this.initCheckedKeys(selectedKey)
          } else {
            resolve([])
          }
        })
      }
    },
    checkChanged(data, checked) {
      if (checked) {
        if (!this.multiple) {
          this.selectedNode = []
          this.$refs.orgTree.setCheckedKeys([data[this.valueField]])
        }
        this.selectedNode.push(data)
      } else {
        this.selectedNode = this.selectedNode.filter(item => {
          return item.id !== data.id
        })
      }
    },
    removeRow(id) {
      // 移除右侧已选列表
      this.selectedNode = this.selectedNode.filter(item => {
        return item.id !== id
      })
      // 去除左侧check状态
      this.$refs.orgTree.setChecked(id, false)
    },
    // 点击选择按钮时打开dialog
    clickSelect() {
      this.dialogVisible = true
      this.filterText = ''
      this.initDialog()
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
    initDialog() {
      // 初始化checked节点
      // 初始化右侧已选列表
    },
    // 点击确定按钮时，通过input事件将值传给父组件（input事件将同步更新v-model绑定的字段）
    clickOk() {
      this.showContent = ''
      const selectedKey = this.selectedNode.map((item, index) => {
        if (index === 0) {
          this.showContent += item.snameL2
        } else {
          this.showContent += '、' + item.snameL2
        }
        return item.id
      })
      if (this.multiple) {
        // 多选返回数组
        this.showContent = this.selectedNode && this.selectedNode.map(item => item.snameL2).join()
        this.$emit('input', selectedKey)
        this.$emit('change', { value: selectedKey, obj: this.selectedNode, index: this.$attrs.index })
        this.$emit('getOrgInfo', this.selectedNode)
      } else {
        // 单选返回字符串
        this.showContent = this.selectedNode && this.selectedNode[0] && this.selectedNode[0].snameL2
        this.$emit('input', selectedKey[0])
        this.$emit('change', { value: selectedKey[0], obj: this.selectedNode[0], index: this.$attrs.index })
        this.$emit('getOrgInfo', this.selectedNode)
      }
      this.dialogVisible = false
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
    },
    findChildrenById(treeData, targetId) {
      if (!treeData) return null
      for (let i = 0; i < treeData.length; i++) {
        const node = treeData[i]
        // 检查当前节点ID是否匹配
        if (node.id === targetId) {
          // 找到匹配的节点，返回其children
          return node.children || null
        }
        // 如果当前节点有子节点，继续在子树中查找
        if (node.children) {
          const childrenResult = this.findChildrenById(node.children, targetId)
          if (childrenResult !== null) {
            // 在子树中找到了匹配的节点
            return childrenResult
          }
        }
      }
      // 如果遍历完都没有找到，返回null
      return null
    },
    clickCancel() {
      this.dialogVisible = false
      // 点击取消还原默认值
      this.$emit('input', this.defaultValue)
      this.selectedNode = [...this.backupSelectedNode]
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
</style>
