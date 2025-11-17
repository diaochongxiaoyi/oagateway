<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-05-23 14:01:58
-->
<template>
  <div style="text-align: left">
    <el-dialog
      v-if="showDialog"
      :title="title"
      append-to-body
      :visible.sync="showDialog"
      :close-on-click-modal="false"
      :modal-append-to-body="true"
      :width="dialogWidth"
      top="0"
      custom-class="base-user-dialog"
      @before-close="clickCancel"
      @close="clickCancel"
    >
      <el-container class="container">
        <el-aside class="orgTree">
          <el-tabs v-model="tabName" type="border-card" class="left-tab">
            <el-tab-pane label="行政组织" name="department">
              <el-tree
                ref="orgTree"
                class="filter-tree"
                :props="defaultProps"
                lazy
                accordion
                :load="loadNode"
                node-key="code"
                :default-expanded-keys="[1]"
                :filter-node-method="filterNode"
                :highlight-current="true"
                @node-click="handleNodeClick"
              />
            </el-tab-pane>
            <!-- <el-tab-pane label="职位" name="position">
              <div class="position">
                <div v-for="item in groupList" :key="item.id" class="groupItem" @click="() => getGroupUserInfo(item)">
                  <div>{{ item.groupName }}</div>
                </div>
              </div>
            </el-tab-pane> -->
            <!-- <el-tab-pane label="党员" name="party">
              <div class="party">
                <div v-for="item in groupList" :key="item.id" class="groupItem" @click="() => getGroupUserInfo(item)">
                  <div>{{ item.groupName }}</div>
                </div>
              </div>
            </el-tab-pane> -->
          </el-tabs>
        </el-aside>
        <el-main class="user-choice-container">
          <el-form size="mini" :inline="true" :model="searchData" @submit.native.prevent @keyup.enter.native="() => clickSearchTab(true)">
            <!--            <el-form-item label="所在部门">-->
            <!--              <el-input v-model="searchData.deptName" placeholder="所在部门" clearable />-->
            <!--            </el-form-item>-->
            <el-form-item label="用户名称">
              <el-input v-model="searchData.name" placeholder="用户名称" clearable />
            </el-form-item>
            <el-form-item>
              <el-button @click="resetForm">重置</el-button>
              <el-button type="primary" @click="clickSearchTab">查询</el-button>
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
              layout="total, prev, pager, next"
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
import table from '@/designModule/js/utils/table'
export default {
  name: 'BaseUserChoiceAddress',
  props: {
    //左树的顶层id
    treeTopNodeId: {
      type: [Number, String],
      default: 1
    },
    //通讯录tab显示隐藏
    groupListShow: {
      type: Boolean,
      default: true
    },
    showDialog: {
      type: Boolean,
      default: false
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
      default: '选择用户'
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
      type: [String, Number],
      default: 1
    },
    onlyParty: {
      type: Boolean,
      default: false
    },
    isOnlyPartyDisable: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      tabName: 'department',
      pageSizes: [50, 100, 150, 200],
      isOnlyParty: false,
      searchData: {
        name: '',
        deptName: '',
        strid: '',
        currentPage: 1,
        pageSize: 50
      },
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
      leftProps: { key: 'id', label: 'name', children: 'children' },
      rightProps: { key: 'id', label: 'name', children: 'children' },
      // leftProps: { key: 'id', label: 'userName', children: 'children' },
      // rightProps: { key: 'id', label: 'userName', children: 'children' },
      leftData: [],
      rightKey: [],
      rightData: [],
      userDepartmentInfo: {},
      expertLibraryList: [],
      expertMainId: '',
      selfDeptId: this.adminDeptId || this.$store.state.user.deptId,
      selfOrgId: this.orgId || '',
      groupList: [],
      currentGroup: ''
    }
  },
  watch: {
    adminDeptId(newValue) {
      this.selfDeptId = newValue
    },
    orgId(newValue) {
      this.selfOrgId = newValue
    },
    value: {
      handler(val) {
        if (val) {
          this.initUserInfo()
        } else {
          this.showContent = ''
          this.rightData = []
          this.rightKey = []
        }
      },
      immediate: true
    },
    filterText(val) {
      // 待优化
      if (this.tabName === 'department') this.$refs.orgTree.filter(val)
      else if (this.tabName === 'expert') this.$refs.expertTree.filter(val)
    }
  },
  created() {},
  methods: {
    getGroupUserInfo(item) {
      this.currentGroup = item
      this.$commonGet(
        'address',
        'queryGroupDetailWithPage',
        {
          pageSize: 50,
          pageNum: 1,
          groupId: item.id,
          name: this.searchData.name
        },
        {
          isToken: true
        }
      )
        .then(resp => {
          if (resp.result) {
            this.leftData = resp.result.rows
          } else {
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
          pageSize: 200,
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
    clickSearchTab() {
      if (this.tabName === 'department') {
        this.clickSearch(this.searchData)
      } else {
        this.getGroupUserInfo(this.currentGroup)
      }
    },
    resetForm() {
      this.searchData.currentPage = 1
      this.searchData.name = ''
      this.searchData.strid = ''
      this.searchData.deptName = ''
      if (this.tabName === 'department') {
        this.getLeftNode(this.searchData)
      } else {
        this.getGroupUserInfo(this.currentGroup)
      }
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
    loadNode(node, resolve) {
      if (node.level === 0) {
        this.getAddressInfo()
        if (this.treeTopNodeId instanceof String) {
          this.$message.error('外部列表必须进行勾选才能进行管理员修改')
          return
        }
        const obj = { id: 1, pageSize: 200, sysCode: 'oaGateway', orderByNumber: 1 }
        this.$commonGet('address', 'getOrgList', obj).then(res => {
          if (res.code === 200) {
            // console.log('res.result.rows', res.result.rows)
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, pageSize: 200, sysCode: 'oaGateway', orderByNumber: 1 }
        this.$commonGet('address', 'getOrgList', obj).then(res => {
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      }
    },

    filterNode(value, data) {
      if (!value) return true
      return this.tabName === 'department'
        ? data[this.defaultProps.label].indexOf(value) !== -1
        : data[this.expertProps.label].indexOf(value) !== -1
    },
    clickSearch() {
      if (!this.searchData.strid) {
        this.searchData.strid = this.selfOrgId ? this.selfOrgId : this.selfDeptId
      }
      this.searchData.currentPage = 1
      this.getLeftNode(this.searchData)
    },
    handleNodeClick(node) {
      // this.searchData.deptId = node.id
      this.searchData.deptIsn = node.deptIsn
      this.userDepartmentInfo.name = node.snameL2
      this.userDepartmentInfo.code = node.id
      this.searchData.strid = this.userDepartmentInfo.code
      this.clickSearch(this.searchData)
    },
    getLeftNode(searchData) {
      const params = { ...searchData }
      params.name = `*${params.name}*`
      params.deptName = `*${params.deptName}*`
      params.strid = params.strid === 1 ? '' : params.strid
      this.$commonGet('base', 'getUserByOrg', params).then(res => {
        if (res) {
          const tableData = (res.result && res.result.records) || []
          tableData.forEach(item => {
            if (
              (this.leftKeyDisable && this.leftKeyDisable.length > 0 && this.leftKeyDisable.indexOf(item.id) > -1) ||
              (this.rightKeyDisable && this.rightKeyDisable.length > 0 && this.rightKeyDisable.indexOf(item.id) > -1)
            ) {
              item.isDisabled = true
            }
            if (this.rightKey.length > 0 && this.rightKey.indexOf(item.id) > -1) {
              item.isDisabled = true
            }
          })
          this.leftData = tableData
          this.total = res.result && res.result.total
          console.log('total= ', this.total)
        } else {
          this.leftData = []
        }
      })
    },
    // 激活input输入框或点击选择按钮时打开dialog
    clickSelect() {
      this.dialogVisible = true
    },
    clearHandle() {
      this.showContent = ''
      this.rightKey.length = 0
      this.rightData.length = 0
      this.$emit('input', undefined)
    },
    initUserInfo() {
      if (this.echoIsId) {
        const params = {
          pageNum: 1,
          pageSize: 200,
          sysCode: 'oaGateway'
        }
        if (typeof this.value === 'string') {
          params.userIdList = this.value
        } else if (typeof this.value === 'object') {
          params.userIdList = this.value.split(',')
        }
        console.log('params= ', params)
        // this.$commonGet('address', 'getUserInfoForData', params).then(res => {
        //   if (res.code === 200) {
        //     this.rightData = res.result.records
        //     this.rightKey = res.result.records.map(item => item.userId)
        //   }
        // })
      } else {
        this.rightData = this.value
        this.rightKey = this.value.map(item => item.userId)
      }
    },
    getDatas(dataObj) {
      this.rightData = dataObj.newDatas
      this.rightKey = dataObj.newKeys
    },
    // 点击确定按钮时，通过input事件将值传给父组件（input事件将同步更新v-model绑定的字段）
    clickOk() {
      if (this.multiple) {
        this.$emit('selectData', this.rightData)
      } else {
        this.showContent = this.rightData && this.rightData[0] && this.rightData[0].name
        this.$emit('input', this.rightKey[0])
        this.$emit('selectData', this.rightData[0])
        this.$emit('departmentInfo', this.userDepartmentInfo)
      }
      this.$emit('close')
    },
    clickCancel() {
      this.$emit('close')
    }
  }
}
</script>
<style scoped lang="scss">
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
.position {
  overflow: auto;
}
.party {
  overflow: auto;
}
.groupItem {
  height: 30px;
  border-bottom: 1px solid #eeeeee;
  line-height: 30px;
  padding-left: 10px;
  cursor: pointer;
}
</style>
