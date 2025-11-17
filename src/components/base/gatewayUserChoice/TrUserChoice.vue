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
      <span v-if="textMode && !isButton" @click="!disabled && showContent && showContent.length > 52 && clickShow()">
        {{ (showContent && showContent.length > 52 && showContent.substring(0, 52) + '...') || showContent }}
      </span>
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
          <el-tabs v-model="tabName" type="border-card" class="left-tab" style="height: 100%">
            <el-tab-pane label="行政组织" name="department">
              <el-input v-model="filterText" class="fliter-input" placeholder="输入关键字进行过滤" />
              <el-tree
                ref="orgTree"
                class="filter-tree"
                :props="defaultProps"
                node-key="id"
                lazy
                :load="loadNode"
                :default-expanded-keys="[1]"
                :filter-node-method="filterNode"
                :highlight-current="true"
                @node-click="handleNodeClick"
              />
            </el-tab-pane>
            <el-tab-pane v-if="groupListShow" label="分组" name="address">
              <div class="groupList">
                <div class="prompt">说明：若需增加分组请前往通讯录中新增</div>
                <div v-for="item in groupList" :key="item.id" class="groupItem" @click="() => changeGroup(item)">
                  <div>{{ item.userGroupName }}</div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-aside>
        <el-main class="user-choice-container">
          <el-form :inline="true" :model="searchData" @submit.native.prevent @keyup.enter.native="() => clickSearch(true)">
            <el-form-item label="姓名">
              <el-input v-model.trim="searchData.name" v-input-trim placeholder="姓名" clearable />
            </el-form-item>
            <!-- <el-form-item>
              <el-checkbox v-if="tabName === 'department'" v-model="isOnlyParty" @change="() => getLeftNode(searchData)">党员</el-checkbox>
              <el-checkbox v-if="tabName === 'address'" v-model="isOnlyParty" @change="() => getGroupUserInfo(currentGroup, searchData)"
                >党员</el-checkbox
              >
            </el-form-item> -->
            <el-form-item>
              <el-button @click="resetForm">重置</el-button>
              <el-button type="primary" @click="() => clickSearch(true)">查询</el-button>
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
          <el-col>
            <el-pagination
              v-if="tabName === 'department'"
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
      <span v-if="!textMode" slot="footer" class="dialog-footer">
        <el-button @click="clickCancel">取 消</el-button>
        <el-button type="primary" @click="clickOk">确定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      v-if="showAllPeople"
      :title="'所有人员'"
      append-to-body
      :visible.sync="showAllPeople"
      :close-on-click-modal="false"
      :modal-append-to-body="true"
      :width="'800px'"
      top="0"
      custom-class="base-user-dialog"
      @before-close="showAllPeople = false"
    >
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <tr-table
        ref="table"
        class="all"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange1"
        @size-change="handleSizeChange1"
      >
      </tr-table>
    </el-dialog>
  </div>
</template>

<script>
import BaseTransfer from './BaseTransfer'
import { treeToFlatArray } from '@/utils/tree-utils'
import { organizationPageListWithCache, userList, getUserByOrg } from '@jxcc/tr-plugin-api'
import { truncateSync } from 'fs'
const defaultSearchData = {
  name: '',
  strid: '',
  currentPage: 1,
  pageSize: 50
}
export default {
  name: 'TrUserChoice',
  components: {
    BaseTransfer
  },
  props: {
    //通讯录tab显示隐藏
    groupListShow: {
      type: Boolean,
      default: true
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
    //返回值是数组还是字符串
    backString: {
      type: Boolean,
      default: true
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
      default: '请选择用户'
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
    // 搜索tree组织ID
    orgId: {
      type: [String, Number, Array],
      default: ''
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
      isOnlyParty: false,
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
      leftProps: { key: 'id', label: 'name', children: 'children', title: 'departmentName' },
      rightProps: { key: 'id', label: 'name', children: 'children' },
      leftData: [],
      rightKey: [],
      rightData: [],
      dialogVisible: false,
      showAllPeople: false,
      userDepartmentInfo: {},
      expertLibraryList: [],
      expertMainId: '',
      selfDeptId: '',
      selfOrgId: '',
      groupList: [],
      currentGroup: '',
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10
        },
        formItems: [
          {
            label: '姓名',
            prop: 'name',
            type: 'input'
          }
          // {
          //   label: '单位',
          //   prop: 'departmentName',
          //   type: 'input'
          // }
        ]
      },
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          firstColumn: {
            keyField: 'id',
            type: 'index', // type 类型 index radio selection
            width: '50', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          }
        },
        columns: [
          {
            label: '姓名',
            align: 'center',
            prop: 'name',
            minWidth: '100'
          },
          {
            label: '工号',
            align: 'center',
            prop: 'username',
            minWidth: '100'
          }
        ]
      }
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
          if (!this.backString) {
            this.initShowContent()
          } else {
            if (this.rightKey.length === 0) {
              this.initShowContent()
            }
          }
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
  created() {
    this.getAddressInfo()
  },
  methods: {
    showDialogVisible() {
      this.dialogVisible = true
    },
    changeGroup(item) {
      // 先还原分页
      this.searchData.currentPage = 1
      // 再查询分组
      this.getGroupUserInfo(item)
    },
    getGroupUserInfo(item, searchData) {
      this.currentGroup = item
      this.$commonGet(
        'address',
        'queryGroupDetail',
        {
          groupId: item.id
        },
        {
          isToken: true
        }
      )
        .then(resp => {
          if (resp.result.length > 0) {
            // 默认参数
            const params = {
              currentPage: 1,
              pageSize: 1000,
              enabled: true
            }
            // 传入的分页参数
            if (searchData) {
              params.name = searchData.name
              params.currentPage = searchData.currentPage
              params.pageSize = searchData.pageSize
            }
            params.userIds = resp.result.join(',')
            if (this.isOnlyParty) {
              params.ext13 = '正式党员,预备党员'
            }
            this.$commonGet('address', 'getUserInfoForData', params).then(res => {
              if (res.code === 200) {
                this.leftData = res?.result?.records || []
                this.total = res?.result?.total || 0
              }
            })
          } else {
            this.total = 0
            this.leftData = []
          }
        })
        .catch(err => {
          console.log(err)
        })
    },
    getAddressInfo() {
      this.$commonGet(
        'address',
        'queryGroup',
        {
          pageSize: 10000,
          pageNum: 1
        },
        {
          isToken: true
        }
      )
        .then(resp => {
          if (resp.result) {
            this.groupList = resp.result
          }
        })
        .catch(err => {
          console.log(err)
        })
    },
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
      if (this.tabName === 'address') {
        //通讯录
        this.getGroupUserInfo(this.currentGroup, this.searchData)
      } else {
        if (this.searchData.strid === '1') {
          this.getLeftNode(this.searchData, true)
        } else {
          this.getLeftNode(this.searchData)
        }
      }
    },
    handleCurrentChange(val) {
      this.searchData.currentPage = val
      if (this.tabName === 'address') {
        //通讯录
        this.getGroupUserInfo(this.currentGroup, this.searchData)
      } else {
        if (this.searchData.strid === '1') {
          this.getLeftNode(this.searchData, true)
        } else {
          this.getLeftNode(this.searchData)
        }
      }
    },
    resetForm() {
      this.searchData.currentPage = 1
      this.searchData.name = ''
      if (this.tabName === 'department' && this.searchData.strid) this.getLeftNode(this.searchData)
      if (this.tabName === 'address') {
        this.getGroupUserInfo(this.currentGroup)
      }
    },
    clickSearch(isCheck) {
      if (this.tabName === 'department') {
        if (!this.searchData.strid) {
          this.searchData.strid = this.selfOrgId ? this.selfOrgId : this.selfDeptId
        }
        if (typeof this.searchData.strid === 'string' && this.searchData.strid.split(',').length > 1) {
          this.$message.error('请先选择组织')
          return
        }
        if (isCheck && this.searchData.strid === '1') {
          this.getLeftNode(this.searchData, true)
          return
        }
        this.searchData.currentPage = 1

        this.getLeftNode(this.searchData)
      } else {
        this.getGroupUserInfo(this.currentGroup, this.searchData)
      }
    },
    handleNodeClick(node) {
      let temp = []
      if (Array.isArray(this.orgId)) {
        temp = this.orgId.filter(o => {
          return o === Number(node.id)
        })
      }
      if (node.isNew || temp.length) {
        this.userDepartmentInfo.name = node.snameL2
        this.userDepartmentInfo.code = node.id
        this.searchData.strid = this.userDepartmentInfo.code
        this.clickSearch(this.searchData)
      }
    },
    getLeftNode(searchData, isUserApi) {
      const params = { ...searchData }
      params.username = params.name
      params.pageNum = params.currentPage
      if (this.isOnlyParty) {
        params.ext13 = '正式党员,预备党员'
      }
      if (isUserApi) {
        this.$commonGet('base', 'getUserByName', {
          username: searchData.name,
          organType: 'administrative_organ',
          pageNum: this.searchData.currentPage,
          pageSize: this.searchData.pageSize
        }).then(res => {
          if (res) {
            const tableData = (res.result && res.result.records) || []
            tableData.forEach(item => {
              item.departmentName = item.orgFullPath
              item.deptName = this.userDepartmentInfo.name
              item.deptId = this.userDepartmentInfo.code
              item.username = item.code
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
      } else {
        params.orgId = params.strid
        this.$commonGet('base', 'getUserByOrg2', params).then(res => {
          if (res) {
            const tableData = (res.result && res.result.records) || []
            tableData.forEach(item => {
              item.departmentName = item.deptName
              item.deptName = this.userDepartmentInfo.name
              item.deptId = this.userDepartmentInfo.code
              // 兼容部分业务使用username
              item.username = item.code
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
      }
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
      const idBusVal = Object.prototype.toString.call(this.value) === '[object Array]' ? this.value.join(',') : this.value
      if (!idBusVal) {
        return
      }
      const params = {
        id_bus: idBusVal,
        pageSize: 500,
        currentPage: 1,
        enabled: 1
      }
      userList(params).then(resp => {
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
            this.showContent = resp.result.records[0].name
          } else {
            const arr = []
            resp.result.records.forEach(item => {
              arr.push(item.name)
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
        this.showContent = this.rightData && this.rightData.map(item => item.name).join()
        this.$emit('selectData', this.rightData)
        this.$emit('input', this.rightKey.join(','))
        this.$emit('change', { value: this.rightKey, obj: this.rightData, index: this.$attrs.index })
      } else {
        this.showContent = this.rightData && this.rightData[0] && this.rightData[0].name
        this.$emit('input', this.rightKey[0])
        this.$emit('selectData', this.rightData[0])
        this.$emit('departmentInfo', this.userDepartmentInfo)
        this.$emit('change', { value: this.rightKey[0], obj: this.rightData[0], index: this.$attrs.index })
      }

      this.dialogVisible = false
    },
    clickCancel() {
      this.dialogVisible = false
    },
    clickShow() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.showAllPeople = true
      this.loadData()
    },
    loadData() {
      const idBusVal = Object.prototype.toString.call(this.value) === '[object Array]' ? this.value.join(',') : this.value
      if (!idBusVal) {
        return
      }
      const params = {
        id_bus: idBusVal,
        pageSize: this.formOption.formData.pageSize,
        currentPage: this.formOption.formData.pageNum,
        enabled: 1
      }
      userList(params).then(resp => {
        if (resp && resp.code === 200) {
          console.log(resp.result.records)
          if (this.formOption.formData.name) {
            resp.result.records = resp.result.records.filter(item => item.name.includes(this.formOption.formData.name))
            this.tableOption.table.data = resp.result.records
            this.tableOption.table.total = resp.result.records.length
          } else {
            this.tableOption.table.data = resp.result.records
            this.tableOption.table.total = resp.result.total
          }
        }
      })
    },
    //重置，搜索，分页
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange1(val) {
      this.tableOption.table.pageNum = val
      this.formOption.formData.pageNum = val
      this.loadData()
    },
    handleSizeChange1(val) {
      this.tableOption.table.pageSize = val
      this.formOption.formData.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },
    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>
<style scoped lang="scss">
.groupList {
  overflow: auto;
  .groupItem {
    height: 30px;
    border-bottom: 1px solid #eeeeee;
    line-height: 30px;
    padding-left: 10px;
    cursor: pointer;
  }
}
</style>
<style>
.cursor-default {
  input {
    cursor: default;
  }
}
.prompt {
  text-align: center;
  font-size: 12px;
  margin-bottom: 10px;
  color: #ff5d5d;
}
</style>
