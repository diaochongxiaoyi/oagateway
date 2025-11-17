<template>
  <div style="text-align: left">
    <el-input
      v-if="!isButton && !textMode && !isSelectedModel"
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
      <i slot="suffix" class="el-icon-s-operation" @click.stop="!disabled && clickSelect()" />
    </el-input>
    <template v-if="!isButton && !textMode && isSelectedModel">
      <div class="baseuserChoiceSelectedClass">
        <el-select
          v-model="selectValue"
          :multiple="multiple"
          :disabled="disabled"
          :placeholder="placeholder"
          :clearable="clearable"
          :collapse-tags="collapseTags"
          :style="'width:' + width"
          :width="width"
          @change="changeSelect"
          @clear="clearHandle"
        >
          <el-option v-for="item in optionsData" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <div class="baseuserChoiceSelectedClassShowBox"><i class="el-icon-s-operation" @click="!disabled && clickSelect()" /></div>
      </div>
    </template>
    <el-button v-if="isButton" :type="btnType" :size="size" @click="clickSelect">{{ btnText }}</el-button>
    <slot name="tips" />
    <!-- 只读状态下显示纯文本 -->
    <span v-if="textMode && !isButton">{{ showContent }}</span>
    <el-dialog
      v-if="dialogVisible"
      :title="title"
      append-to-body
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      :modal-append-to-body="true"
      :width="dialogWidth"
      top="0"
      custom-class="base-user-dialog"
      @before-close="clickCancel"
    >
      <el-container class="container">
        <el-aside class="orgTree">
          <el-tabs v-model="activeTab" type="border-card" class="left-tab" @tab-click="tacChange">
            <el-tab-pane label="部门" name="first">
              <el-input v-model="filterText" class="fliter-input" placeholder="输入关键字进行过滤" />
              <el-tree
                ref="orgTree"
                class="filter-tree"
                :props="defaultProps"
                lazy
                accordion
                :load="loadNode"
                node-key="id"
                :default-expanded-keys="[1]"
                :filter-node-method="filterNode"
                :highlight-current="true"
                @node-click="handleNodeClick"
              />
            </el-tab-pane>
            <el-tab-pane v-if="showTXL" label="通讯录" name="second">
              <el-input v-model="filterBookText" class="fliter-input" placeholder="输入关键字进行过滤" />
              <el-tree
                ref="bookTree"
                class="filter-tree"
                :props="booksProps"
                :data="bookData"
                accordion
                node-key="id"
                :default-expanded-keys="[1]"
                :filter-node-method="filterNode"
                :highlight-current="true"
                @node-click="bookNodeClick"
              />
            </el-tab-pane>
          </el-tabs>
        </el-aside>
        <el-main class="user-choice-container">
          <el-form size="mini" :inline="true" :model="searchData" @submit.native.prevent>
            <el-form-item label="姓名">
              <el-input
                v-if="activeTab == 'first'"
                v-model="searchData.name"
                placeholder="姓名"
                clearable
                @keyup.enter.native="clickSearch"
              />
              <el-input
                v-else-if="activeTab == 'second'"
                v-model="searchBookData.name"
                placeholder="姓名"
                clearable
                @keyup.enter.native="clickSearch"
              />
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
              style="text-align: left"
              :current-page="searchData.currentPage"
              :page-size.sync="searchData.pageSize"
              :pager-count="5"
              :page-sizes.sync="pageSizes"
              layout="total, prev, pager, next, sizes"
              :total="total"
              @current-change="handleCurrentChange"
              @size-change="handleSizeChange"
            />
          </el-col>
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
import BaseTransfer from '@/components/base/BaseTransfer/BaseTransfer.vue'
export default {
  name: 'BaseMutUserChoice',
  components: {
    BaseTransfer
  },
  props: {
    // 多选时是否将选中值按文字的形式展示
    collapseTags: {
      type: Boolean,
      defualt: false
    },
    //返回id是数组
    backArray: {
      type: Boolean,
      defualt: false
    },
    // 是否展示为select模式，select模式可以再外部直接去除已选人员
    isSelectedModel: {
      type: Boolean,
      defualt: false
    },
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
    showTXL: {
      type: Boolean,
      default: () => {
        return true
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
    title: {
      type: String,
      default: '选择用户'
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
      default: '请选择用户'
    },
    btnText: {
      type: String,
      default: '添加专家评审人员'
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
    hideExpert: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      activeTab: 'first',
      selectValue: this.multiple ? [] : '', // select模式下选中的数据
      optionsData: [], // select模式下待选择的数据
      tabName: 'department',
      pageSizes: [50, 100, 150, 200],
      searchData: {
        name: '',
        strid: '',
        currentPage: 1,
        pageSize: 50
      },
      searchBookData: {
        sysCode: 'oaGateway',
        enabled: true,
        name: '',
        userIds: ''
      },
      total: 0,
      showContent: '',
      filterText: '',
      filterBookText: '',
      defaultProps: {
        children: 'children',
        label: 'snameL2'
      },
      booksProps: {
        children: 'children',
        label: 'userGroupName'
      },
      expertProps: {
        children: 'children',
        label: 'expertLibraryName'
      },
      leftProps: { key: 'id', label: 'name', children: 'children' },
      rightProps: { key: 'id', label: 'name', children: 'children' },
      bookData: [],
      leftData: [],
      rightKey: [],
      rightData: [],
      dialogVisible: false,
      userDepartmentInfo: {},
      expertLibraryList: [],
      expertMainId: '',
      nodeFirst: null,
      resolve: null,
      rangeOrganList: [],
      rangeIdList: [],
      selfDeptId: this.adminDeptId === '' ? this.$store.state.user.deptId : this.adminDeptId,
      selfOrgId:
        this.orgId === '' || (Array.isArray(this.orgId) && this.orgId.length == 0) ? this.$store.state.user.buss_organ_id : this.orgId
    }
  },
  watch: {
    adminDeptId(newValue) {
      this.selfDeptId = newValue
    },
    orgId(newValue, oldValue) {
      console.log(newValue, oldValue)
      console.log(this.nodeFirst)
      this.selfOrgId = newValue
      if (!_.isEqual(oldValue, newValue)) {
        this.$nextTick(() => {
          // this.nodeFirst.childNodes = []
          this.nodeFirst = this.nodeFirst ? { ...this.nodeFirst, level: 0 } : { level: 0 }
          this.loadNode(this.nodeFirst, this.resolve)
        })
      }
    },

    value: {
      handler(val) {
        if (val) {
          // console.log('watch监听到数据变化', val)
          this.initShowContent()
        } else {
          this.showContent = ''
          this.rightData = []
        }
      },
      immediate: true
    },
    filterText(val) {
      // 待优化
      this.$refs.orgTree.filter(val)
    },
    filterBookText(val) {
      // 待优化
      this.$refs.bookTree.filter(val)
    }
  },
  created() {
    this.rangeOrgan()
  },
  methods: {
    changeSelect(val) {
      this.$emit('input', this.multiple ? val.join(',') : val)
    },
    loadNode(node, resolve) {
      this.nodeFirst = node
      this.resolve = resolve

      if (node.level === 0) {
        // id为多个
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
              if (obj.id_bus === this.orgId.join(',')) return resolve(res.result.records)
              else return
            } else return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, pageSize: 1000, orderByNumber: 1 }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          // console.log(res)
          if (res.code === 200) {
            const children = this.findChildrenById(this.orgList, node.data.id)
            // console.log(children)
            if (children) {
              return resolve(res.result.records.filter(i => children.find(val => val.id == i.id)))
            } else return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      }
    },
    loadNodeBook() {
      this.$commonGet('address', 'queryGroup', { pageName: 1, pageSize: 1000 }).then(res => {
        if (res.code === 200) {
          this.bookData = res?.result ?? []
        }
      })
    },
    findChildrenById(treeData, targetId) {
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
    filterNode(value, data) {
      if (!value) return true
      return this.activeTab === 'first'
        ? data[this.defaultProps.label].indexOf(value) !== -1
        : this.activeTab == 'second'
        ? data[this.booksProps.label].indexOf(value) !== -1
        : data[this.expertProps.label].indexOf(value) !== -1
    },
    handleSizeChange(val) {
      // console.log(`每页 ${val} 条`)
      this.searchData.currentPage = 1
      this.searchData.pageSize = val
      this.getLeftNode(this.searchData)
    },
    handleCurrentChange(val) {
      // console.log(`当前页: ${val}`)
      this.searchData.currentPage = val
      this.getLeftNode(this.searchData)
    },
    resetForm() {
      this.searchData.currentPage = 1
      this.searchData.name = ''
      this.searchBookData.name = ''
      if (this.tabName === 'department' && this.searchData.strid) this.getLeftNode(this.searchData)
    },
    clickSearch() {
      if (!this.searchData.strid) {
        if (Array.isArray(this.selfOrgId) && this.selfOrgId.length) {
          this.searchData.strid = this.selfOrgId[0]
        } else if (this.selfOrgId) {
          this.searchData.strid = this.selfOrgId
        } else {
          this.searchData.strid = this.selfDeptId
        }
        // this.searchData.strid = this.selfOrgId ? this.selfOrgId : this.selfDeptId
      }
      this.searchData.currentPage = 1
      this.getLeftNode(this.searchData)
    },

    handleNodeClick(node) {
      this.userDepartmentInfo.name = node.snameL2
      this.userDepartmentInfo.code = node.id
      this.searchData.strid = this.userDepartmentInfo.code
      // this.getLeftNode(node.id)
      this.clickSearch(this.searchData)
    },
    bookNodeClick(node) {
      this.$commonGet('address', 'queryGroupDetail', { groupId: node.id }, { isToken: true })
        .then(resp => {
          if (resp) {
            if (resp.result.length > 0) {
              this.emptyAddress = 1
              this.searchBookData.userIds = resp.result.join(',')
              this.clickSearch(this.searchBookData)
            } else {
              this.emptyAddress = 0
              this.searchBookData.userIds = ''
              this.leftData = []
              this.total = 0
            }
          }
        })
        .catch(err => {
          console.log(err)
        })
    },
    getLeftNode(searchData) {
      // console.log(searchData)
      // if (searchData.strid === 1) {
      //   searchData.strid = ''
      // }
      let url = ''
      let urlTitle = ''
      let params = {}
      // if (params.strid === 1) {
      //   params.strid = ''
      // }
      if (this.activeTab == 'first') {
        urlTitle = 'base'
        url = 'getUserByOrg'
        params = { ...this.searchData }
        params.name = `*${params.name}*`
        params.strid = params.strid === 1 ? '' : params.strid
      } else {
        urlTitle = 'address'
        url = 'getUserInfoForData'
        params = { ...this.searchBookData, currentPage: this.searchData.currentPage, pageSize: this.searchData.pageSize }
      }
      this.$commonGet(urlTitle, url, params).then(res => {
        // console.log(this.leftKeyDisable)
        // console.log(this.rightKeyDisable)
        if (res) {
          console.log('res', res)
          let tableData = (res.result && res.result.records) || []
          if (this.activeTab == 'second' && tableData.length) {
            if (!this.rangeIdList.includes(-1) && !this.rangeIdList.includes(1)) {
              tableData = this.findChildrenByName(tableData, this.rangeOrganList)
            }
          }
          console.log('tableData', tableData)
          tableData.forEach(item => {
            item.departmentName = item.deptName
            if (this.activeTab == 'first') {
              item.deptName = this.userDepartmentInfo.name
              item.deptId = this.userDepartmentInfo.code
            }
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
      this.dialogVisible = true
      this.filterText = ''
      this.filterBookText = ''
      this.searchData = {
        name: '',
        strid: '',
        currentPage: 1,
        pageSize: 50
      }
      this.searchBookData = {
        sysCode: 'oaGateway',
        enabled: true,
        name: '',
        userIds: ''
      }
      this.activeTab = 'first'
      this.$nextTick(() => {
        this.$emit('loadTree')
      })
    },
    clearHandle() {
      //   console.log(this.value)
      this.optionsData.splice(0, this.optionsData.length)
      this.multiple ? this.selectValue.splice(0, this.selectValue.length) : (this.selectValue = '')
      this.showContent = ''
      this.rightKey.length = 0
      this.rightData.length = 0
      this.$emit('input', undefined)
    },
    // 获取value对应的描述
    initShowContent() {
      // console.log('this.value', this.value, typeof this.value)
      if (this.value.length !== 0) {
        const obj = { id_bus: this.value.toString(), pageSize: 500, currentPage: 1, enabled: 1 }
        const that = this

        this.rightData.splice(0, this.rightData.length)
        // console.log('执行了initShowContent')
        this.$commonGet('base', 'userList', obj).then(resp => {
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
              if (this.value) {
                let tempValue = this.value
                if (typeof this.value === 'number') {
                  tempValue = tempValue + ''
                }
                if (tempValue.indexOf(item.id) !== -1) {
                  rightKey.push(item.id)
                  this.rightData.push(item)
                }
              }
            })
            // this.rightData = [...records]
            this.rightKey = rightKey
            // console.log(resp)

            this.optionsData.splice(0, this.optionsData.length)
            this.multiple ? this.selectValue.splice(0, this.selectValue.length) : (this.selectValue = '')

            if (rightKey.length > 0) {
              if (!this.multiple) {
                this.showContent = resp.result.records[0].name
                // select模式，需要给optionsData和selectValue赋值
                this.optionsData.push({
                  value: resp.result.records[0].id,
                  label: resp.result.records[0].name
                })
              } else {
                const arr = []
                resp.result.records.forEach(item => {
                  arr.push(item.name)
                  // select模式，需要给optionsData和selectValue赋值
                  that.optionsData.push({
                    value: item.id,
                    label: item.name
                  })
                })
                this.showContent = arr.join('、')
              }
              this.multiple
                ? (that.selectValue = that.optionsData.map(optionsItem => optionsItem.value))
                : (that.selectValue = that.optionsData.map(optionsItem => optionsItem.value).join(','))
            }
            // console.log(this.rightData)
          }
        })
      } else {
        this.showContent = ''
      }
    },
    getDatas(dataObj) {
      // console.log('dataObj', dataObj)
      this.rightData = dataObj.newDatas
      this.rightKey = dataObj.newKeys
    },
    // 点击确定按钮时，通过input事件将值传给父组件（input事件将同步更新v-model绑定的字段）
    clickOk() {
      const that = this
      this.optionsData.splice(0, this.optionsData.length)
      this.multiple ? this.selectValue.splice(0, this.selectValue.length) : (this.selectValue = '')
      if (this.multiple) {
        // console.log('this.rightKey=======>', this.rightKey)

        // select模式，需要给optionsData和selectValue赋值
        this.rightData.forEach(item => {
          that.optionsData.push({
            value: item.id,
            label: item.name
          })
        })
        this.$emit('selectData', this.rightData)
        this.$emit('input', this.backArray ? this.rightKey : this.rightKey.join(','))
      } else {
        // select模式，需要给optionsData和selectValue赋值
        if (Array.isArray(this.rightData) && this.rightData.length) {
          that.optionsData.push({
            value: this.rightData[0].id,
            label: this.rightData[0].name
          })
        }
        // console.log(this.rightKey[0])
        this.showContent = this.rightData && this.rightData[0] && this.rightData[0].name
        this.$emit('input', Array.isArray(this.rightKey) && this.rightKey.length ? this.rightKey[0] : null)
        this.$emit('selectData', Array.isArray(this.rightData) && this.rightData.length ? this.rightData[0] : null)
        if (this.activeTab == 'first') this.$emit('departmentInfo', this.userDepartmentInfo)
      }

      this.multiple
        ? (that.selectValue = that.optionsData.map(optionsItem => optionsItem.value))
        : (that.selectValue = that.optionsData.map(optionsItem => optionsItem.value).join(','))
      this.dialogVisible = false
    },
    clickCancel() {
      this.dialogVisible = false
    },
    tacChange(tab) {
      console.log(tab)
      if (tab.name == 'second') {
        this.loadNodeBook()
      }
    },
    //根据depname查找用户是否在设置的选择范围内
    findChildrenByName(result, treeNode) {
      // console.log(result, treeNode)
      const filteredResults = []
      for (const item of result) {
        const parts = item.deptName.split('_')
        let currentNode = null
        for (const node of treeNode) {
          if (node.sdisplaynameL2.includes(parts[1])) {
            if (node.children) {
              currentNode = node
            }
            filteredResults.push(item)
            break
          }
        }
        // console.log('currentNode= ', currentNode)
        if (currentNode) {
          let i = 2
          while (i < parts.length) {
            const matchingChild = currentNode.children.find(child => child.sdisplaynameL2.includes(parts[i]))
            if (matchingChild) {
              currentNode = matchingChild
              i++
            } else {
              break
            }
          }
          if (i === parts.length && !currentNode.children) {
            filteredResults.push(item)
          }
        }
      }
      return filteredResults
    },
    rangeOrgan() {
      const params = { userId: this.$store.getters.userId }
      this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
        if (res.code === 200) {
          this.rangeIdList = res.result?.organIdList
          if (!this.rangeIdList) return
          if (!this.rangeIdList.includes(-1) && !this.rangeIdList.includes(1)) {
            this.rangeOrganList = res.result.organList[0].children
          }
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.baseuserChoiceSelectedClass {
  display: flex;
  flex-direction: row;
}
.baseuserChoiceSelectedClassShowBox {
  height: 26px;
  line-height: 26px;
  border: 1px solid rgb(220, 223, 230);
  border-left-width: 0;
  width: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  i {
    font-size: 12px;
  }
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
  .el-tabs--border-card {
    height: 100%;
  }
  .filter-tree {
    overflow: auto;
    margin-top: 5px;
  }
  .left-tab {
    box-sizing: border-box;
    overflow: auto;
    height: 100%;
  }
  .el-tabs__content {
    overflow: auto;
    height: 90%;
  }
}

.wrapper {
  width: 100%;
  /* height: 300px; */
}
.el-dialog__body {
  padding-top: 0;
  padding-bottom: 0;
}
.el-dialog__wrapper {
  z-index: 2030;
  display: flex;
  align-items: center;
  justify-content: center;
}
.user-choice-container {
  margin-left: 15px;
  padding: 0;
}
::v-deep .el-input__suffix {
  display: flex;
  .el-input__suffix-inner {
    display: flex;
    align-items: center;
  }
}
</style>
