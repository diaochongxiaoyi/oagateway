<template>
  <div style="text-align: left" class="cursor-default">
    <div v-if="showInput">
      <el-input
        v-if="!isButton && !textMode"
        v-model="showContent"
        :placeholder="placeholder"
        data-value="dhoni"
        :clearable="clearable"
        readonly
        :disabled="disabled"
        :style="'width:' + width"
        :width="width"
        @clear="clearHandle"
        @click.native="!disabled && clickSelect()"
      >
        <i
          slot="suffix"
          style="font-size: 18px; line-height: 28px; float: right; margin-left: 0px; cursor: pointer"
          class="el-icon-s-operation"
        />
      </el-input>
      <el-button v-if="isButton" :type="btnType" @click="clickSelect">{{ btnText }}</el-button>
      <slot name="tips" />
      <!-- 只读状态下显示纯文本 -->
      <span v-if="textMode && !isButton">{{ showContent }}</span>
    </div>
    <el-dialog
      v-if="dialogVisible"
      :title="title"
      append-to-body
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :modal-append-to-body="true"
      :width="dialogWidth"
      custom-class="base-user-dialog"
      @before-close="clickCancel"
    >
      <el-container class="container">
        <el-aside class="orgTree">
          <el-input v-model="filterText" class="fliter-input" placeholder="输入关键字进行过滤" />
          <el-tree
            ref="orgTree"
            class="filter-tree"
            :props="defaultProps"
            lazy
            :load="loadNode"
            node-key="id"
            :filter-node-method="filterNode"
            :highlight-current="true"
            @node-click="handleNodeClick"
          />
        </el-aside>
        <el-main class="user-choice-container">
          <el-form :inline="true" :model="searchData" @submit.native.prevent @keyup.enter.native="clickSearch">
            <el-form-item label="组织名称">
              <el-input v-model.trim="searchData.snameL2" v-input-trim placeholder="组织名称" clearable @keydown.enter="clickSearch" />
            </el-form-item>
            <el-form-item>
              <el-button @click="resetForm">重置</el-button>
              <el-button type="primary" @click="clickSearch">查询</el-button>
            </el-form-item>
          </el-form>
          <el-col :span="24" style="height: 360px">
            <base-transfer
              :left-props="leftProps"
              :right-props="rightProps"
              :left-data="leftData"
              :right-data="rightData"
              :multiple="multiple"
              :show-filter="false"
              @getDatas="getDatas"
            />
          </el-col>
          <el-col v-if="total && total > 0">
            <el-pagination
              :current-page="searchData.currentPage"
              :page-size.sync="searchData.pageSize"
              :page-sizes="pageSizes"
              :pager-count="4"
              layout="total, prev, pager, next, sizes"
              :total="total"
              @current-change="handleCurrentChange"
              @size-change="handleSizeChange"
            />
          </el-col>
        </el-main>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button @click="clickCancel">取 消</el-button>
        <el-button type="primary" @click="clickOk">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import BaseTransfer from './BaseTransfer'
import { treeToFlatArray } from '@/utils/tree-utils'
import { organizationPageListWithCache, userList, getUserByOrg } from '@jxcc/tr-plugin-api'
const defaultSearchData = {
  snameL2: '',
  strid: '',
  currentPage: 1,
  pageSize: 50
}
export default {
  name: 'GatewayOrganChoice',
  components: {
    BaseTransfer
  },
  props: {
    // 双向绑定的值
    value: {
      type: [Number, Array, String],
      default: null
    },
    // 是否多选，默认为否
    multiple: {
      type: Boolean,
      default: () => {
        return false
      }
    },
    // input 宽度
    width: {
      type: String,
      default: '100%'
    },
    title: {
      type: String,
      default: '选择组织'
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
      default: true
    },
    isButton: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请选择组织'
    },
    btnText: {
      type: String,
      default: '请选择组织'
    },
    // 左侧禁用
    leftKeyDisable: {
      type: Array,
      default: () => []
    },
    // 右侧禁用
    rightKeyDisable: {
      type: Array,
      default: () => []
    },
    btnType: {
      type: String,
      default: 'primary'
    },
    // 搜索那个组织下人员
    adminDeptId: {
      type: [String, Number],
      default: ''
    },
    //返回值是数组还是字符串
    backString: {
      type: Boolean,
      default: true
    },
    // 搜索tree组织ID
    orgId: {
      type: [String, Number, Array],
      default: '1'
    },
    // 外部不展示input
    showInput: {
      type: Boolean,
      default: true
    },
    // 外部控制弹窗
    showDialog: {
      type: Boolean,
      default: false
    },
    // 初始数据
    initData: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      data: [],
      tabName: 'department',
      pageSizes: [50, 100, 200, 500],
      searchData: Object.assign({}, defaultSearchData),
      total: 0,
      showContent: '',
      filterText: '',
      defaultProps: {
        children: 'children',
        label: 'snameL2'
      },
      expertProps: {
        children: 'children',
        label: 'expertLibraryName'
      },
      leftProps: { key: 'id', label: 'snameL2', children: 'child', title: 'sdisplaynameL2' },
      rightProps: { key: 'id', label: 'snameL2' },
      leftData: [],
      rightKey: [],
      rightData: [],
      dialogVisible: false,
      userDepartmentInfo: {},
      expertLibraryList: [],
      expertMainId: '',
      selfDeptId: '',
      selfOrgId: ''
    }
  },
  watch: {
    initData: {
      handler(newValue) {
        if (newValue.length > 0) {
          const data = treeToFlatArray(newValue)
          this.data = data.map(item => {
            return item.id
          })
        }
      },
      immediate: true,
      deep: true
    },
    showDialog: {
      handler(newValue) {
        this.dialogVisible = newValue
      },
      immediate: true
    },
    adminDeptId: {
      handler(newValue) {
        this.selfDeptId = newValue
      },
      immediate: true
    },
    orgId: {
      handler(newValue) {
        if (Array.isArray(newValue)) {
          if (newValue.length) {
            this.selfOrgId = newValue.join(',')
          } else {
            this.selfOrgId = this.$store.state.user.buss_organ_id
          }
        } else {
          // 默认给业务实体id
          if (newValue === '') this.selfOrgId = this.$store.state.user.buss_organ_id
          else this.selfOrgId = newValue
        }
      },
      immediate: true
    },
    value: {
      handler(val) {
        if (val) {
          // if (!this.backString) {
          //   this.initShowContent()
          // } else {
          //   if (this.rightKey.length === 0) {
          //   }
          // }
          this.initShowContent()
        } else {
          this.showContent = ''
          this.rightData = []
        }
      },
      immediate: true
    },
    filterText(val) {
      this.$refs.orgTree.filter(val)
    }
  },
  created() {},
  methods: {
    loadNode(node, resolve) {
      if (node.level === 0) {
        // 初始化数据包涵根节点则直接赋值
        if (this.data.length > 0) {
          return resolve(this.initData)
        } else {
          const params = {
            id_bus: Array.isArray(this.selfOrgId) ? this.selfOrgId.join(',') : this.selfOrgId,
            pageSize: 1000,
            orderByNumber: 1
          }
          organizationPageListWithCache(params).then(res => {
            if (res.code === 200) {
              res.result.records.map(item => {
                item.isNew = true
              })
              return resolve(res.result.records)
            } else {
              return resolve([])
            }
          })
        }
      } else if (node.level > 0) {
        // 初始化数据包涵根节点则直接赋值
        if (this.data.includes(Number(node.data.id)) && node.data.children && node.data.children.length > 0) {
          return resolve(node.data.children)
        } else {
          const params = { sparentid: node.data.id, pageSize: 1000, orderByNumber: 1 }
          organizationPageListWithCache(params).then(res => {
            if (res.code === 200) {
              res.result.records.map(item => {
                item.isNew = true
              })
              return resolve(res.result.records)
            } else {
              return resolve([])
            }
          })
        }
      }
    },
    filterNode(value, data) {
      if (!value) return true
      return this.tabName === 'department'
        ? data[this.defaultProps.label].indexOf(value) !== -1
        : data[this.expertProps.label].indexOf(value) !== -1
    },
    handleSizeChange(val) {
      this.searchData.currentPage = 1
      this.searchData.pageSize = val
      this.getLeftNode(this.searchData)
    },
    handleCurrentChange(val) {
      this.searchData.currentPage = val
      this.getLeftNode(this.searchData)
    },
    resetForm() {
      this.searchData.currentPage = 1
      this.searchData.snameL2 = ''
      if (this.tabName === 'department' && this.searchData.strid) this.getLeftNode(this.searchData)
    },
    clickSearch() {
      if (!this.searchData.strid) {
        this.searchData.strid = this.selfOrgId ? this.selfOrgId : this.selfDeptId
      }
      this.searchData.currentPage = 1

      this.getLeftNode(this.searchData)
    },
    handleNodeClick(node) {
      if (node.children?.length > 0) {
        this.leftData = node.children
      } else {
        this.userDepartmentInfo.name = node.snameL2
        this.userDepartmentInfo.code = node.id
        this.searchData.sparentid = this.userDepartmentInfo.code
        this.clickSearch(this.searchData)
      }
    },
    getLeftNode(searchData) {
      const params = { ...searchData }
      params.snameL2 = `*${params.snameL2}*`
      params.strid = Array.isArray(params.strid) ? params.strid.join(',') : params.strid
      organizationPageListWithCache(params).then(res => {
        if (res) {
          const tableData = (res.result && res.result.records) || []
          tableData.forEach(item => {
            if (
              (this.leftKeyDisable && this.leftKeyDisable.length > 0 && this.leftKeyDisable.indexOf(item.id) > -1) ||
              (this.rightKeyDisable && this.rightKeyDisable.length > 0 && this.rightKeyDisable.indexOf(item.id) > -1)
            ) {
              item.isDisabled = true
            }
          })
          this.leftData = tableData
          this.total = res.result && res.result.total
        } else {
          this.leftData = []
        }
      })
    },
    // 激活input输入框或点击选择按钮时打开dialog
    clickSelect() {
      this.searchData = Object.assign({}, defaultSearchData)
      this.dialogVisible = true
    },
    clearHandle() {
      //   console.log(this.value)
      this.showContent = ''
      this.rightKey.length = 0
      this.rightData.length = 0
      this.$emit('input', undefined)
    },
    // 获取value对应的描述
    initShowContent() {
      this.showContent = ''
      // 根据value获取描述、初始化右侧已选列表
      if (!this.value || this.value.length === 0) {
        this.selectedNode = []
        return
      }
      const obj = { id_bus: Array.isArray(this.value) ? this.value.join(',') : this.value, pageSize: 1000 }
      this.$commonGet('base', 'organizationPageList', obj).then(resp => {
        if (resp && resp.code === 200) {
          const records = resp.result.records
          const rightKey = []
          records.forEach(item => {
            if (
              (this.leftKeyDisable && this.leftKeyDisable.length > 0 && this.leftKeyDisable.indexOf(item.id) > -1) ||
              (this.rightKeyDisable && this.rightKeyDisable.length > 0 && this.rightKeyDisable.indexOf(item.id) > -1)
            ) {
              item.isDisabled = true
            }
            rightKey.push(item.id)
          })
          this.rightData = [...records]
          this.rightKey = rightKey
          if (!this.multiple) {
            this.showContent = resp.result.records[0].snameL2
          } else {
            const arr = []
            resp.result.records.forEach(item => {
              arr.push(item.snameL2)
            })
            this.showContent = arr.join('、')
          }
        }
      })
    },
    getDatas(dataObj) {
      this.rightData = dataObj.newDatas
      this.rightKey = dataObj.newKeys
    },
    clickOk() {
      if (this.multiple) {
        this.showContent = this.rightData && this.rightData.map(item => item.snameL2).join('、')
        this.$emit('selectData', this.rightData)
        this.$emit('input', this.rightKey.join(','))
        this.$emit('change', { value: this.rightKey, obj: this.rightData, index: this.$attrs.index })
      } else {
        this.showContent = this.rightData && this.rightData[0] && this.rightData[0].snameL2
        this.$emit('input', this.rightKey[0])
        this.$emit('selectData', this.rightData[0])
        this.$emit('departmentInfo', this.userDepartmentInfo)
        this.$emit('change', { value: this.rightKey[0], obj: this.rightData[0], index: this.$attrs.index })
      }

      this.clickCancel()
    },
    clickCancel() {
      this.leftData = []
      this.dialogVisible = false
    }
  }
}
</script>
<style scoped lang="scss"></style>
<style>
.cursor-default {
  input {
    cursor: default;
  }
}
.filter-tree {
  max-height: 350px;
  overflow-y: auto;
}
</style>
