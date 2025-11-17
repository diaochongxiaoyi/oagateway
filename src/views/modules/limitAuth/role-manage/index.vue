<template>
  <div class="table-page">
    <div class="leftBox">
      <div class="leftTop">
        <div class="treeBox">
          <el-input v-model="seachData" placeholder="请输入需要查询的组织名称" clearable></el-input>
          <el-tree
            ref="orgTreeRef"
            :data="orgTreeOps.data"
            :highlight-current="true"
            node-key="id"
            :filter-node-method="filterNode"
            :expand-on-click-node="false"
            accordion
            lazy
            :load="loadNode"
            :props="orgTreeOps.props"
            @node-click="handleNodeClick"
          >
          </el-tree>
        </div>
      </div>
    </div>
    <div class="mainBox">
      <template v-if="currentOrgData">
        <tr-search-form
          :form-items="searchFormOps.formItems"
          :list-types="searchFormOps.listTypes"
          :data="searchFormOps.data"
          @reset="handleResetClick"
          @search="handleSearchClick"
        />
        <div class="topButtom">
          <el-button type="primary" @click="addUser()">新建角色</el-button>
        </div>
        <el-dialog
          show-close
          :close-on-click-modal="false"
          :title="addDialogOption.addDialogTitle"
          :visible.sync="addDialogOption.addDialogVisible"
          :width="addDialogOption.addDialogWidth"
        >
          <div ref="tr-card" class="container">
            <tr-card-title title="角色信息" style="margin-top: -8px">
              <div class="top-container">
                <tr-block-form
                  ref="addNetDesign"
                  class="form-items-wrapper"
                  :span-size="2"
                  :form-items="addDialogOption.netFormItems"
                  :data="addDialogOption.netForm"
                >
                  <template #state>
                    <el-switch v-model="addDialogOption.value"> </el-switch>
                  </template>
                  <template #organization>
                    <!-- <el-col>
                      <base-organization-choice
                        :id="currentOrgId"
                        v-model="addDialogOption.addForm.organizationId"
                        multiple
                        :disabled="addDialogOption.userChoiceDisabled"
                        @getOrgInfo="setOrg"
                      ></base-organization-choice>
                    </el-col> -->
                    <el-input v-model="currentOrgData.snameL2" :disabled="addDialogOption.userChoiceDisabled"></el-input>
                  </template>
                </tr-block-form>
              </div>
            </tr-card-title>
            <tr-card-title title="菜单权限">
              <div style="margin-bottom: 50px; overflow-y: auto">
                <el-tree
                  ref="menuTree"
                  node-key="id"
                  :data="alltreeData"
                  show-checkbox
                  highlight-current
                  :default-expanded-keys="defaultExpandedKeys"
                  :props="{ key: 'id', label: 'name', children: 'children' }"
                ></el-tree>
              </div>
            </tr-card-title>
            <span
              slot="footer"
              class="dialog-footer"
              style="left: 50%; transform: translate(-50%, 0); bottom: 20px; display: flex; position: absolute"
            >
              <el-button @click="addDialogOption.addDialogVisible = false">取 消</el-button>
              <el-button type="primary" @click="confirm()">提 交</el-button>
            </span>
          </div>
        </el-dialog>
        <tr-table
          ref="roleManageTable"
          :table="roleManageTableOps"
          :columns="roleManageTableOps.columns"
          :data="roleManageTableOps.data"
          :page-num="roleManageTableOps.pageNum"
          :max-height="roleManageTableOps.maxHeight"
          :page-size="roleManageTableOps.pageSize"
          :total="roleManageTableOps.total"
          :row-buttons="roleManageTableOps.rowButtons"
          show-pagination
          @size-change="handlePageSizeChange"
          @current-change="handlePageNumChange"
          @selection-change="selectionItem"
        >
        </tr-table>
        <el-dialog
          title="角色授予"
          show-close
          :close-on-click-modal="false"
          :width="'1000px'"
          :visible.sync="roleToUserOption.visible"
          @close="cancel()"
        >
          <strong>角色名称: {{ roleToUserName }}</strong>
          <div class="userChoice" style="padding-top: 20px">
            <span v-if="textMode && !isButton">{{ roleToUserOption.showContent }}</span>
            <el-container class="bottom-container">
              <el-aside class="orgTree">
                <el-input v-model="filterText" class="fliter-input" placeholder="输入关键字进行过滤" />
                <el-tree
                  ref="orgTree"
                  class="filter-tree"
                  style="max-height: 360px; overflow: auto"
                  :props="roleToUserOption.defaultProps"
                  lazy
                  accordion
                  :load="loadNodeRole"
                  :data="treeData"
                  node-key="id"
                  :default-expanded-keys="[1]"
                  :filter-node-method="filterNodeRole"
                  :highlight-current="true"
                  @node-click="handleNodeClickRole"
                />
              </el-aside>
              <el-main class="user-choice-container">
                <el-form
                  :inline="true"
                  :model="roleToUserOption.searchData"
                  @submit.native.prevent
                  @keyup.enter.native="() => clickSearch(true)"
                >
                  <el-form-item label="姓名">
                    <el-input v-model.trim="roleToUserOption.searchData.name" v-input-trim placeholder="姓名" clearable />
                  </el-form-item>
                  <el-form-item>
                    <el-button @click="resetForm">重置</el-button>
                    <el-button type="primary" @click="() => clickSearch(true)">查询</el-button>
                  </el-form-item>
                </el-form>
                <el-col :span="24" style="height: 360px">
                  <base-transfer
                    ref="transfer"
                    :left-props="roleToUserOption.leftProps"
                    :right-props="roleToUserOption.rightProps"
                    :left-data="roleToUserOption.leftData"
                    :right-data="roleToUserOption.rightData"
                    :multiple="multiple"
                    :show-filter="true"
                    @getDatas="getDatas"
                  />
                </el-col>
                <el-col v-if="roleToUserOption.total && roleToUserOption.total > 0">
                  <el-pagination
                    style="text-align: left"
                    :current-page="roleToUserOption.searchData.currentPage"
                    :page-size.sync="roleToUserOption.searchData.pageSize"
                    :pager-count="5"
                    :page-sizes.sync="roleToUserOption.pageSizes"
                    layout="total, prev, pager, next,sizes, jumper"
                    :total="roleToUserOption.total"
                    @current-change="handleCurrentChange"
                    @size-change="handleSizeChange"
                  />
                </el-col>
              </el-main>
            </el-container>
          </div>
          <span slot="footer" class="dialog-footer" style="right: 20px; bottom: 20px; display: flex; position: absolute">
            <el-button @click="cancel()">取 消</el-button>
            <el-button
              type="primary"
              @click="
                roleToUserOption.visible = false
                confirmRole()
              "
              >提 交</el-button
            >
          </span>
        </el-dialog>
      </template>
      <template v-if="!currentOrgData">
        <h2 style="margin-top: 20px; margin-left: 40%">请先选择组织!</h2>
      </template>
    </div>
  </div>
</template>
<config>
{
"title": "角色管理"
}
</config>
<script>
import { getDictionaryListFromType } from '@/utils'
import * as treeUtils from '../../../../utils/lib/tree'
import BaseMutUserChoice from '@/components/base/BaseMutUserChoice/BaseMutUserChoice.vue'
import BaseTransfer from '@/components/base/BaseTransfer/BaseTransfer.vue'
import dayjs from 'dayjs'
export default {
  name: 'index',
  components: { BaseMutUserChoice, BaseTransfer },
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
        return true
      }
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
    isButton: {
      type: Boolean,
      default: false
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
    adminDeptId: {
      type: [String, Number],
      default: ''
    },
    platform: {
      type: String,
      default: 'desktop'
    }
  },

  data() {
    return {
      name: '',
      roleId: null,
      orgId: null,
      editTag: 0,
      filterText: '',
      roleToUserName: '',
      alltreeData: [],
      treeData: [],
      id: 67,
      backupCheckedKeys: [],
      defaultExpandedKeys: [],
      currentOrgData: '',
      sysid: '',
      currentOrgId: '',
      roleManageTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '角色名称',
            prop: 'description',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '所属组织',
            prop: 'groupType',
            align: 'center',
            minWidth: '140',
            render: val => {
              return <span>{this.currentOrgData.snameL2}</span>
            }
          },
          {
            label: '角色描述',
            prop: 'remark',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '启用状态',
            prop: 'enabled',
            align: 'center',
            minWidth: '160',
            render: val => {
              return val === true ? <span>是</span> : <span>否</span>
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.handleEditClick(row)
            },
            disabled: row => {
              return this.manageDisabled
            }
          },
          {
            name: '角色授予',
            func: row => {
              this.handleRoleToUser(row)
            },
            disabled: row => {
              return this.manageDisabled
            }
          },
          {
            name: '删除',
            func: row => {
              this.delRole(row)
            },
            disabled: row => {
              return this.manageDisabled
            }
          }
        ],
        data: [],
        rowButtonsConfig: {
          width: 180
        }
      },
      searchFormOps: {
        data: {},
        listTypes: {
          enabled: [
            {
              label: '是',
              value: true
            },
            {
              label: '否',
              value: false
            }
          ]
        },
        formItems: [
          {
            label: '角色名称',
            prop: 'description',
            type: 'input'
          },
          {
            label: '角色描述',
            prop: 'remark',
            type: 'input'
          },
          {
            label: '状态',
            prop: 'enabled',
            type: 'select',
            listTypeName: 'enabled'
          }
        ]
      },
      addDialogOption: {
        addDialogTitle: '新建角色',
        addDialogVisible: false,
        addDialogWidth: '1000px',
        userChoiceDisabled: true,
        spanSize: 1,
        value: true,
        netForm: {
          description: '',
          groupType: ''
        },
        listTypes: {
          stateType: getDictionaryListFromType('quote_state')
        },
        // addForm: {
        //   organizationId: [],
        //   authOrgList: [],
        //   userList: [],
        //   authUserList: []
        // },
        netFormItems: [
          {
            label: '角色名称',
            prop: 'description',
            type: 'input',
            bind: {
              placeholder: '请输入角色名称',
              maxlength: 32
            },
            rules: [{ required: true, message: '请输入角色名称' }]
          },
          {
            label: '所属组织',
            prop: 'groupType',
            slotName: 'organization'
          },
          {
            label: '角色描述',
            prop: 'remark',
            type: 'textarea',
            bind: {
              placeholder: '请输入角色描述',
              maxlength: 100
            }
          },
          {
            label: '是否启用',
            slotName: 'state',
            prop: 'enabled'
          }
        ],
        userChoiceOption: {
          selectValue: this.multiple ? [] : '', // select模式下选中的数据
          optionsData: [], // select模式下待选择的数据
          pageSizes: [50, 100, 150, 200],
          showContent: '',
          tabName: 'department',
          defaultProps: {
            children: 'children',
            label: 'snameL2'
          },
          expertProps: {
            children: 'children',
            label: 'expertLibraryName'
          },
          searchData: {
            name: '',
            strid: '',
            currentPage: 1,
            pageSize: 50
          },
          total: 0,
          leftProps: { key: 'id', label: 'name', children: 'children' },
          rightProps: { key: 'id', label: 'name', children: 'children' },
          leftData: [],
          rightKey: [],
          rightData: [],
          userDepartmentInfo: {},
          expertLibraryList: [],
          expertMainId: '',
          selfDeptId: this.adminDeptId === null ? this.$store.state.user.deptId : this.adminDeptId,
          selfOrgId: this.orgId === null ? this.$store.state.user.buss_organ_id : this.orgId
        }
      },
      rootNode: null,
      rootResolve: null,
      roleToUserOption: {
        visible: false,
        selectValue: this.multiple ? [] : '', // select模式下选中的数据
        optionsData: [], // select模式下待选择的数据
        pageSizes: [50, 100, 150, 200, 500],
        showContent: '',
        tabName: 'department',
        defaultProps: {
          children: 'children',
          label: 'snameL2'
        },
        expertProps: {
          children: 'children',
          label: 'expertLibraryName'
        },
        searchData: {
          name: '',
          strid: '',
          currentPage: 1,
          pageSize: 50
        },
        total: 0,
        leftProps: { key: 'id', label: 'name', children: 'children' },
        rightProps: { key: 'id', label: 'name', children: 'children' },
        leftData: [],
        rightKey: [],
        rightData: [],
        userDepartmentInfo: {},
        expertLibraryList: [],
        expertMainId: '',
        selfDeptId: this.adminDeptId === null ? this.$store.state.user.deptId : this.adminDeptId,
        selfOrgId: this.orgId === null ? this.$store.state.user.buss_organ_id : this.orgId
      },
      seachData: '',
      orgTreeOps: {
        data: [],
        props: {
          label: 'snameL2',
          children: 'children'
        }
      },
      selectItem: {},
      organList: []
    }
  },
  watch: {
    seachData(val) {
      this.$refs.orgTreeRef.filter(val)
    },
    filterText(val) {
      this.$refs.orgTree.filter(val)
    }
  },
  created() {
    this.getSystemList()
  },
  methods: {
    resetForm() {
      this.roleToUserOption.searchData.currentPage = 1
      this.roleToUserOption.searchData.name = ''
      if (this.roleToUserOption.tabName === 'department' && this.roleToUserOption.searchData.strid)
        this.getLeftNode(this.roleToUserOption.searchData)
    },
    confirm() {
      const checkedNodes = this.$refs['menuTree'].getCheckedNodes(false, true)
      const time = dayjs(new Date()).format('YYYYMMDDHHmmss')
      const _random = Math.random() * 100000
      const currentCheckKeys = []
      checkedNodes.forEach(item => {
        if (item.id) {
          currentCheckKeys.push({ pid: item.id })
        }
      })
      const SysRole = {
        ...this.addDialogOption.netForm,
        name: this.name === '' ? 'ROLE' + _random + time : this.name,
        groupType: this.currentOrgData.id,
        enabled: this.addDialogOption.value,
        rltype: 'menuRole',
        submanagerflag: 0,
        platform: this.platform,
        id: this.id ? this.id : ''
        // secret: '62d7e3f8ac042a971abc3576eeac3a5c5e585aceb0511bad093fe97e0e482cd9'
      }
      const data = {
        sysRole: SysRole,
        roleToMenuList: currentCheckKeys
      }
      const apiName = this.editTag === 0 ? 'saveRoleMenu' : 'updateRoleMenu'
      if (!SysRole.description) {
        this.$message.error('请输入角色名称')
      } else {
        console.log('data= ', data)
        this.$commonPost('auth', apiName, data, { encrypt: true }).then(res => {
          if (res.code === 200) {
            this.$message.success(this.editTag === 0 ? '添加成功' : '编辑成功')
            this.name = ''
            this.getList()
            this.addDialogOption.addDialogVisible = false
          }
        })
      }
    },
    delRole(row) {
      this.$commonGet('auth', 'roleUser', { roleId: row.id, sysId: row.sysid }).then(res => {
        if (res.code === 200) {
          if (res.result.records.length > 0) {
            this.$confirm('角色已赋予人员,如需删除，请先将角色下的人员移除！', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            })
          } else {
            this.$confirm('请再次确认是否删除!', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              const data = Number(row.id)
              console.log('data= ', row)
              this.$commonPost('auth', 'deleteRoleMenu', data, { encrypt: true }).then(res => {
                if (res.code === 200) {
                  this.getList()
                } else {
                  this.$message.error(res.message)
                }
              })
            })
          }
        }
      })
    },
    addUser() {
      this.id = null
      this.addDialogOption.netForm = {}
      this.getLeftAndRightTree()
      this.show()
    },
    handleEditClick(row) {
      // console.log('row= ', row)
      this.show(row)
    },
    show(row) {
      if (row) {
        // 根据id拉取详情，复制
        this.fetchDetailById(row)
        this.editTag = 1
        // this.$message.success(id)
      } else {
        this.editTag = 0
      }
      this.addDialogOption.addDialogVisible = true
    },
    async fetchDetailById(row) {
      this.$commonGet('auth', 'list', {
        description: row.description,
        sysid: row.sysid,
        pageNum: 1,
        pageSize: 10,
        rltype: 'menuRole',
        currentPage: 1
      }).then(res => {
        if (res.code === 200) {
          this.addDialogOption.netForm = res.result.records[0]
          this.name = row.name
          this.id = row.id
          this.getLeftAndRightTree()
        }
      })
    },
    async getLeftAndRightTree() {
      this.backupckeckedKeys = []
      // left tree
      this.$commonGet('auth', 'mepermisonlist', { enabled: 1, sysid: this.sysid, platform: this.platform }).then(res => {
        this.alltreeData = res.result.all
        //默认展开对应系统层级菜单
        const expandKey = this.alltreeData[0].children[0].id
        this.defaultExpandedKeys = [expandKey]
        // right tree
        if (this.id) {
          this.$commonGet('auth', 'rolemeper', { enabled: 1, sysid: this.sysid, id: this.id, platform: this.platform }).then(res => {
            const treeArray = treeUtils.treeToFlatArray(res.result)
            this.backupCkeckedKeys = treeArray.map(node => node.id)
            // 获取选中的叶子节点
            const nodes = treeUtils
              .treeToFlatArray(res.result)
              .filter(it => !it?.children?.length)
              .map(it => it.id)
            this.$refs['menuTree'].setCheckedKeys(nodes, true)
          })
        } else {
          const treeArray = []
          this.backupCkeckedKeys = treeArray.map(node => node.id)
          // 获取选中的叶子节点
          const nodes = treeUtils
            .treeToFlatArray(res.result)
            .filter(it => !it?.children?.length)
            .map(it => it.id)
          this.$refs['menuTree'].setCheckedKeys(nodes, true)
        }
      })
    },
    getSystemList() {
      const res = this.$commonGet('auth', 'getSysId', { sysCode: 'oaGateway' }).then(res => {
        if (res.code === 200) {
          this.sysid = res.result.id
        }
      })
    },
    getList(refresh) {
      const params = this.getQueryParams(refresh)
      console.log('params= ', params)
      params.description = params.description ? `*${params.description}*` : ''
      params.remark = params.remark ? `*${params.remark}*` : ''
      this.$commonGet('auth', 'list', { ...params, rltype: 'menuRole', groupType: this.currentOrgId, sysid: this.sysid }).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.roleManageTableOps.data = JSON.parse(JSON.stringify(res.result.records))
            this.roleManageTableOps.total = res.result.total
            this.roleManageTableOps.pageNum = res.result.current
          } else {
            this.roleManageTableOps.data = []
            this.roleManageTableOps.total = 0
          }
        }
      })
    },
    // 搜索框
    handleResetClick() {
      this.searchFormOps.data = {}
      this.getList(true)
    },
    handleSearchClick() {
      this.getList(true)
    },
    handlePageSizeChange(curPageSize) {
      this.roleManageTableOps.pageSize = curPageSize
      this.getList()
    },
    handlePageNumChange(curPageNum) {
      this.roleManageTableOps.pageNum = curPageNum
      this.getList()
    },
    selectionItem(data) {
      this.selectItem = data
    },
    filterNode(value, data) {
      // console.log('value= ', value)
      if (!value) return true
      return data.snameL2.indexOf(value) !== -1
    },
    handleNodeClick(node) {
      // console.log('node= ', node)
      this.searchFormOps.data = {}
      const obj = { sparentid: node.id, sysCode: 'oaGateway' }
      this.$commonGet('auth', 'roleOrgList', obj).then(res => {
        if (res.code === 200) {
          this.currentOrgId = node.id.toString()
          this.currentOrgName = node.snameL2
          this.currentOrgData = node
          this.getList(true)
        }
      })
    },
    loadNode(node, resolve) {
      console.log(node)
      // this.$commonGet('base', 'getSysManager', { sysCode: 'oaGateway' })
      //   .then(res => {
      //     if (res.code === 200) {
      //       return resolve(res.result)
      //     }
      //   })
      //   .catch(console.log)
      if (node.level === 0) {
        const obj = { ext1SplitList: ['permission_manage'] }
        this.$commonPost('auth', 'roleOriginList', obj).then(res => {
          // console.log(res)
          if (res.code === 200) {
            const data = (res.result ?? []).map(item => {
              return {
                id: item.orgId,
                snameL2: item.orgName
              }
            })
            return resolve(data)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, sysCode: 'oaGateway', pageSize: 1000 }
        this.$commonGet('auth', 'roleOrgListLeaf', obj).then(res => {
          // console.log(res)
          if (res.code === 200) {
            // res.result = res.result.filter(item => item.haveChildren === 1)
            const data = (res?.result ?? []).sort((a, b) => {
              const aHas = a.snumber !== undefined && a.snumber !== null && a.snumber !== ''
              const bHas = b.snumber !== undefined && b.snumber !== null && b.snumber !== ''
              if (aHas && bHas) {
                return a.snumber - b.snumber
              } else if (aHas) {
                return -1
              } else if (bHas) {
                return 1
              } else {
                return 0
              }
            })
            // res.result = res.result.filter(item => item.haveChildren === 1)
            return resolve(data)
          } else {
            return resolve([])
          }
        })
      }
    },
    getUserChooserRangeOrgan() {
      const params = { userId: this.$store.state.user.sysuser.id }
      return this.$commonGet('auth', 'getUserChooserRangeOrgan', params)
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
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.roleManageTableOps
      const { description, remark, enabled } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        currentPage: refresh ? 1 : pageNum,
        pageSize,
        description,
        remark,
        enabled
      }
    },
    async handleRoleToUser(row) {
      console.log(row)
      this.filterText = ''
      this.roleToUserName = row.description
      this.roleToUserOption.selfOrgId = -1
      this.roleId = row.id
      this.orgId = Number(row.groupType)
      // this.roleToUserOption.selfOrgId = this.orgId ? this.orgId : this.$store.state.user.buss_organ_id
      if (this.$store.state.user.sysuser.id) {
        const res = await this.getUserChooserRangeOrgan()
        if (res.code === 200) {
          this.organList = res?.result?.organList ?? []
        } else {
          this.organList = []
        }
      }
      this.roleToUserOption.visible = true
      if (this.rootNode && this.rootResolve) {
        this.treeData = []
        this.loadNode(this.rootNode, this.rootResolve)
      }
      this.$commonGet('auth', 'roleUser', { roleId: row.id, sysId: row.sysid, pageSize: 1000 }).then(res => {
        if (res.code === 200) {
          this.roleToUserOption.rightData = res.result.records
        }
      })
    },
    loadNodeRole(node, resolve) {
      console.log(node)
      if (node.level === 0) {
        this.rootNode = node
        this.rootResolve = resolve
        const obj = { sparentid: -1, sysCode: 'oaGateway', pageSize: 1000 }
        this.$commonGet('auth', 'roleOrgListLeaf', obj).then(res => {
          // console.log(res)
          if (res.code === 200) {
            res.result = res.result.filter(item => item.haveChildren === 1)
            return resolve(res.result)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, sysCode: 'oaGateway', pageSize: 1000 }
        this.$commonGet('auth', 'roleOrgListLeaf', obj).then(res => {
          // console.log(res)
          if (res.code === 200) {
            return resolve(res.result)
          } else {
            return resolve([])
          }
        })
      }
    },
    // loadNodeRole(node, resolve) {
    //   if (node.level === 0) {
    //     this.rootNode = node
    //     this.rootResolve = resolve
    //     // id为多个
    //     let obj
    //     if (typeof this.roleToUserOption.selfOrgId === 'object') {
    //       if (this.roleToUserOption.selfOrgId.length === 0) {
    //         obj = { id_bus: this.$store.state.user.buss_organ_id, pageSize: 1000 }
    //       }
    //       obj = { id_bus: this.roleToUserOption.selfOrgId.join(','), pageSize: 1000 }
    //     } else {
    //       obj = {
    //         id: this.roleToUserOption.selfOrgId ? this.roleToUserOption.selfOrgId : this.roleToUserOption.selfDeptId,
    //         pageSize: 1000
    //       }
    //     }
    //     // console.log('obj= ', obj, typeof this.roleToUserOption.selfOrgId)
    //     this.$commonGet('base', 'organizationPageList', obj).then(res => {
    //       if (res.code === 200) {
    //         return resolve(res.result.records)
    //       } else {
    //         return resolve([])
    //       }
    //     })
    //   } else if (node.level > 0) {
    //     const obj = { sparentid: node.data.id, pageSize: 1000 }
    //     this.$commonGet('base', 'organizationPageList', obj).then(res => {
    //       // console.log(res)
    //       if (res.code === 200) {
    //         // return resolve(res.result.records)
    //         const children = this.findChildrenById(this.organList, node.data.id)
    //         // console.log(children)
    //         if (children) {
    //           return resolve(res.result.records.filter(i => children.find(val => val.id == i.id)))
    //         } else return resolve(res.result.records)
    //       } else {
    //         return resolve([])
    //       }
    //     })
    //   }
    // },
    filterNodeRole(value, data) {
      if (!value) return true
      return this.roleToUserOption.tabName === 'department'
        ? data[this.roleToUserOption.defaultProps.label].indexOf(value) !== -1
        : data[this.roleToUserOption.expertProps.label].indexOf(value) !== -1
    },
    handleNodeClickRole(node) {
      this.roleToUserOption.userDepartmentInfo.name = node.snameL2
      this.roleToUserOption.userDepartmentInfo.code = node.id
      this.roleToUserOption.searchData.strid = this.roleToUserOption.userDepartmentInfo.code
      this.clickSearch(this.roleToUserOption.searchData)
    },
    clickSearch() {
      if (!this.roleToUserOption.searchData.strid) {
        this.roleToUserOption.searchData.strid = this.roleToUserOption.selfOrgId
          ? this.roleToUserOption.selfOrgId
          : this.roleToUserOption.selfDeptId
      }
      this.roleToUserOption.searchData.currentPage = 1
      this.getLeftNode(this.roleToUserOption.searchData)
    },
    getLeftNode(searchData) {
      const params = { ...searchData }
      params.name = `*${params.name}*`
      params.sparentid = this.currentOrgData.id
      this.$commonGet('auth', 'orgposUserlist', params).then(res => {
        if (res) {
          const tableData = (res.result && res.result.records) || []
          tableData.forEach(item => {
            item.departmentName = item.deptName
            item.deptName = this.roleToUserOption.userDepartmentInfo.name
            item.deptId = this.roleToUserOption.userDepartmentInfo.code
            if (
              (this.leftKeyDisable && this.leftKeyDisable.length > 0 && this.leftKeyDisable.indexOf(item.id) > -1) ||
              (this.rightKeyDisable && this.rightKeyDisable.length > 0 && this.rightKeyDisable.indexOf(item.id) > -1)
            ) {
              item.isDisabled = true
            }
          })
          this.roleToUserOption.leftData = tableData
          this.roleToUserOption.total = res.result && res.result.total
        } else {
          this.roleToUserOption.leftData = []
        }
      })
    },
    getDatas(dataObj) {
      this.roleToUserOption.rightData = dataObj.newDatas
      this.roleToUserOption.rightKey = dataObj.newKeys
    },
    handleSizeChange(val) {
      // console.log(`每页 ${val} 条`)
      this.roleToUserOption.searchData.currentPage = 1
      this.roleToUserOption.searchData.pageSize = val
      this.getLeftNode(this.roleToUserOption.searchData)
    },
    handleCurrentChange(val) {
      // console.log(`当前页: ${val}`)
      this.roleToUserOption.searchData.currentPage = val
      this.getLeftNode(this.roleToUserOption.searchData)
    },
    confirmRole() {
      // console.log('selectList= ', this.roleToUserOption.rightData)
      const sysUserRoleList = []
      this.roleToUserOption.rightData.forEach(item => {
        if (item.id) {
          sysUserRoleList.push({ userId: item.id })
        }
      })
      const data = {
        roleId: this.roleId,
        orgId: this.orgId,
        sysUserRoleList: sysUserRoleList
      }
      console.log('data= ', data)
      this.$commonPost('auth', 'saveRoleToUser', data, { encrypt: true }).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
        }
      })
    },
    cancel() {
      this.roleToUserOption.visible = false
      this.roleToUserOption.leftData = []
      this.roleToUserOption.rightData = []
      this.$refs['transfer'].leftFilterText = ''
      this.$refs['transfer'].rightFilterText = ''
    }
  }
}
</script>

<style scoped lang="scss">
.table-page {
  display: flex;
  height: 100%;
  .leftBox {
    width: 220px;
    display: flex;
    flex-direction: column;
    margin-right: 20px;
    .boxTitle {
      text-align: center;
      height: 30px;
      line-height: 20px;
      border-bottom: 1px solid #eee;
      font-size: 16px;
      color: #2e6da4;
    }
    .leftTop {
      padding: 10px;
      height: 100%;
      border: 1px solid #eee;
      .treeBox {
        overflow: auto;
        height: calc(100% - 30px);
      }
    }
    .leftBottom {
      margin-top: 10px;
      border: 1px solid #eee;
      padding: 10px;
      .groupList {
        overflow: auto;
        height: calc(100vh - 600px);
        .groupItem {
          height: 30px;
          border-bottom: 1px solid #eeeeee;
          line-height: 30px;
          padding-left: 10px;
          cursor: pointer;
        }
      }
    }
  }
  .mainBox {
    width: calc(100% - 230px);
    .topMenu {
      margin-top: 20px;
      display: flex;
      justify-content: space-between;
      .setUserInGroup {
        span {
          margin: 0 10px;
        }
      }
    }
  }
  .user-choice-container {
    padding-top: 0px;
  }
}
</style>
