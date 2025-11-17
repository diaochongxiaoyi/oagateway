<template>
  <div class="table-page">
    <div class="header">
      <navigation-base :config="navBaseConfig.config" :type="navBaseConfig.type" :menu-list="navBaseConfig.menuList"></navigation-base>
    </div>
    <div v-if="isAuth" class="bottom">
      <div class="leftBox">
        <div class="leftTop">
          <div class="boxTabs">
            <div class="boxTab" :class="{ active: tab === 1 }" @click="handleTabClick(1)">行政组织</div>
            <div class="boxTab" :class="{ active: tab === 2 }" @click="handleTabClick(2)">分组</div>
            <!-- <div class="boxTab" :class="{ active: tab === 3 }" @click="tab = 3">党员</div> -->
          </div>
          <!-- 组织选择 -->
          <div class="treeBox">
            <el-input v-if="tab === 1" v-model="filterTextAll" placeholder="输入关键字进行过滤"
              ><i slot="suffix" class="el-input__icon el-icon-search"></i>
            </el-input>
            <el-tree
              v-if="tab === 1"
              ref="orgTreeRef"
              :data="orgTreeOps.data"
              :highlight-current="true"
              node-key="id"
              lazy
              :load="loadNode"
              accordion
              :props="orgTreeOps.props"
              :filter-node-method="filterNode"
              @node-click="handleNodeClick"
            />
            <div v-if="tab === 2" class="position">
              <el-input v-model="filterTextAll2" placeholder="输入关键字进行过滤"
                ><i slot="suffix" class="el-input__icon el-icon-search"></i>
              </el-input>
              <div class="leftBottom">
                <div
                  class="boxTitle"
                  style="
                    height: 30px;
                    cursor: pointer;
                    text-align: center;
                    justify-content: center;
                    border-bottom: 1px solid #eee;
                    margin-top: 10px;
                  "
                  @click="pushSettingPage"
                >
                  <span style="color: #409eff">新增分组</span>
                  <!-- <i class="el-icon-setting" style="float: right; color: #0094ff; cursor: pointer" @click="pushSettingPage"></i> -->
                </div>
                <div class="groupList">
                  <div
                    v-for="item in groupList"
                    :key="item.id"
                    class="groupItem"
                    style="display: flex; align-items: center"
                    @click="() => getGroupUserInfo(item)"
                  >
                    <img src="../../../icons/节点-会员分组.png" style="width: 20px; height: 20px; margin-right: 10px" />
                    <div style="font-size: 15px">{{ item.userGroupName }}</div>
                  </div>
                </div>
              </div>
            </div>
            <!-- <div v-if="tab === 3" class="party">
              <div v-for="item in groupList" :key="item.id" class="groupItem">
                <div>{{ item.groupName }}</div>
              </div>
            </div> -->
          </div>
        </div>
      </div>
      <div v-if="showPage" class="settingBox" style="display: flex; justify-content: center">
        <h3 style="margin-top: 100px">请设置分组或选择分组</h3>
      </div>
      <div v-else-if="!setting" ref="mainBoxRef" class="mainBox">
        <div class="top-title">
          <span class="span-title">行政组织</span>
        </div>
        <div style="padding: 20px">
          <tr-search-form
            :form-items="searchFormOps.formItems"
            :list-types="searchFormOps.listTypes"
            :data="searchFormOps.data"
            @reset="handleResetClick"
            @search="handleSearchClick"
            @toggleIsopen="countMaxHeight"
          />
          <div class="topMenu">
            <div v-if="!detail" class="setUserInGroup">
              <div style="margin-left: 10px">
                请把选择的用户加入到分组：
                <span>
                  <el-select v-model="selectOption.value" placeholder="请选择" clearable>
                    <el-option v-for="item in groupList" :key="item.id" :label="item.userGroupName" :value="item.id"> </el-option>
                  </el-select>
                </span>
                <el-button type="primary" @click="addUser">确认</el-button>
              </div>
            </div>
            <div v-else class="deleteBtn">
              <el-button @click="deleteUser()">删除</el-button>
            </div>
            <!-- <div class="partyMember">
          <el-checkbox v-model="selectOption.checked">只显示党员</el-checkbox>
        </div> -->
          </div>
          <tr-table
            ref="addressTable"
            :table="addressBookTableOps"
            :columns="addressBookTableOps.columns"
            :data="addressBookTableOps.data"
            :page-num="addressBookTableOps.pageNum"
            :max-height="addressBookTableOps.maxHeight"
            :page-size="addressBookTableOps.pageSize"
            :total="addressBookTableOps.total"
            :row-buttons="addressBookTableOps.rowButtons"
            show-pagination
            @size-change="handlePageSizeChange"
            @current-change="handlePageNumChange"
            @selection-change="selectionItem"
          >
          </tr-table>
        </div>
      </div>
      <div v-else ref="settingBoxRef" class="settingBox">
        <div class="top-title">
          <span class="span-title">分组设置</span>
        </div>
        <div style="padding: 20px">
          <tr-search-form
            :form-items="settingFormOps.searchFormOps.formItems"
            :list-types="settingFormOps.searchFormOps.listTypes"
            :data="settingFormOps.searchFormOps.data"
            @search="handleSearchClickSetting"
            @reset="handleResetClickSetting"
          />
          <div class="topButtons" style="margin-top: 24px">
            <el-button type="" @click="addGroup">新增</el-button>
            <el-button type="" @click="deleteGroup">删除</el-button>
          </div>
          <tr-table
            :table="settingFormOps.settingInfo"
            :columns="settingFormOps.settingInfo.columns"
            :data="settingFormOps.settingInfo.data"
            :page-num="settingFormOps.settingInfo.pageNum"
            :max-height="settingFormOps.settingInfo.maxHeight"
            :page-size="settingFormOps.settingInfo.pageSize"
            :total="settingFormOps.settingInfo.total"
            :row-buttons="settingFormOps.settingInfo.rowButtons"
            real-row-buttons
            show-pagination
            :is-show-select="true"
            @size-change="handlePageSizeChangeSetting"
            @current-change="handlePageNumChangeSetting"
            @selection-change="selectionChange"
          >
          </tr-table>
        </div>
        <el-dialog title="分组管理" :visible.sync="settingFormOps.groupFormShow" width="400px">
          <el-form ref="groupForm" :model="settingFormOps.groupForm" :rules="settingFormOps.groupFormRule" label-width="80px">
            <el-form-item label="分组名称" prop="userGroupName">
              <el-input v-model="settingFormOps.groupForm.userGroupName" maxlength="10" show-word-limit></el-input>
            </el-form-item>
            <el-form-item label="分组描述" prop="userGroupRemark">
              <el-input v-model="settingFormOps.groupForm.userGroupRemark" type="textarea" maxlength="50" show-word-limit></el-input>
            </el-form-item>
          </el-form>
          <div slot="footer" class="dialog-footer">
            <el-button @click="settingFormOps.groupFormShow = false">取 消</el-button>
            <el-button type="primary" @click="confirmAddProject">确 定</el-button>
          </div>
        </el-dialog>
        <base-user-choice-address
          :value="settingFormOps.currentUserList"
          :show-dialog="settingFormOps.showDialog"
          :multiple="true"
          @close="settingFormOps.showDialog = false"
          @selectData="setUser"
        ></base-user-choice-address>
      </div>
    </div>
    <el-empty v-else description="暂无权限"></el-empty>
  </div>
</template>
<config>
{
"title": "通讯录"
}
</config>
<script>
import BaseUserChoiceAddress from '@/components/base/BaseUserChoiceAddress/BaseUserChoiceAddress.vue'
import NavigationBase from '../navigationManage/modules/navigation-base'
import { desDecrypt } from '@/utils/security'
const defaultSearchFromData = {
  name: '', // 姓名
  snameL2: '', // 单位
  department: '', // 部门
  positionName: '' // 职位
}
export default {
  name: 'index',
  components: { BaseUserChoiceAddress, NavigationBase },
  data() {
    return {
      thirdSecretKey: this.$store.state.user.thirdSecretKey,
      isAuth: false,
      navBaseConfig: JSON.parse(localStorage.getItem('navConfig')) || {},
      emptyTag: 1,
      filterTextAll: '',
      filterTextAll2: '',
      tag: 0,
      title: '分组管理',
      tab: 1,
      detail: false,
      setting: false,
      showPage: false,
      strid: 1,
      userIds: '',
      invitePeople: null,
      nodeName: '',
      pageTitle: '',
      allOrgListData: [],
      profileConfigList: [],
      orgTreeOps: {
        data: [],
        props: {
          label: 'snameL2',
          children: 'children'
        }
      },
      searchFormOps: {
        data: {
          name: '', // 姓名
          strName: '', // 部门
          positionName: '' // 职位
        },
        listTypes: {
          deptNameList: []
        },
        formItems: [
          {
            label: '姓名：',
            prop: 'name',
            bind: {
              placeholder: '请输入姓名',
              clearable: true
            }
          },
          {
            label: '部门：',
            prop: 'strName',
            bind: {
              placeholder: '请输入部门',
              clearable: true
            }
          },
          {
            label: '职位：',
            prop: 'positionName',
            bind: {
              placeholder: '请输入职位',
              clearable: true
            }
          }
        ]
      },
      addressBookTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '姓名',
            prop: 'name',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '部门',
            prop: 'deptName',
            align: 'center',
            minWidth: '200',
            value: data => data.deptName && data.deptName.slice(5)
          },
          {
            label: '职位',
            prop: 'positionName',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '办公电话',
            prop: 'phone',
            align: 'center',
            minWidth: '100',
            // value: data => (data.phone ? desDecrypt(this.thirdSecretKey, data.phone) : '-')
            value: data => {
              if (data.phone) {
                let flag = false
                if (this.profileConfigList.length > 0) {
                  flag = true
                  this.profileConfigList.some(o => {
                    if (Number(o.id) === Number(data.id)) {
                      if (o.profileConfig.phone.publicFlag === false) {
                        flag = false
                      }
                    }
                  })
                } else {
                  flag = true
                }
                if (flag) {
                  return desDecrypt(this.thirdSecretKey, data.phone)
                } else {
                  return '******'
                }
              } else {
                return '-'
              }
            }
          },
          {
            label: '手机',
            prop: 'telephone',
            align: 'center',
            minWidth: '120',
            // value: data => (data.telephone ? desDecrypt(this.thirdSecretKey, data.telephone) : '-')
            value: data => {
              if (data.telephone) {
                let flag = false
                if (this.profileConfigList.length > 0) {
                  flag = true
                  this.profileConfigList.some(o => {
                    if (Number(o.id) === Number(data.id)) {
                      if (o.profileConfig.telephone.publicFlag === false) {
                        flag = false
                      }
                    }
                  })
                } else {
                  flag = true
                }
                if (flag) {
                  const phone = desDecrypt(this.thirdSecretKey, data.telephone)
                  console.log('phone= ', phone, data.telephone, this.profileConfigList)

                  return desDecrypt(this.thirdSecretKey, data.telephone)
                } else {
                  return '******'
                }
              } else {
                return '-'
              }
            }
          },
          {
            label: '电子邮件',
            prop: 'email',
            align: 'center',
            minWidth: '100',
            // value: data => (data.email ? desDecrypt(this.thirdSecretKey, data.email) : '-')
            value: data => {
              if (data.email) {
                let flag = false
                if (this.profileConfigList.length > 0) {
                  flag = true
                  this.profileConfigList.some(o => {
                    if (Number(o.id) === Number(data.id)) {
                      if (o.profileConfig.email.publicFlag === false) {
                        flag = false
                      }
                    }
                  })
                } else {
                  flag = true
                }
                if (flag) {
                  return desDecrypt(this.thirdSecretKey, data.email)
                } else {
                  return '******'
                }
              } else {
                return '-'
              }
            }
          }
        ],
        rowButtons: [
          {
            name: '发消息',
            disabled: true,
            func: row => {}
          }
        ],
        data: [],
        firstColumn: {
          type: 'selection',
          width: '50',
          label: '',
          fixed: true
        }
      },
      groupList: [],
      selectOption: {
        value: '',
        checked: false
      },
      selectionList: [],
      queryGroup: false,
      selectGroupInfo: {},
      settingFormOps: {
        showDialog: false,
        settingInfo: {
          maxHeight: 500,
          pageNum: 1,
          pageSize: 10,
          total: 10,
          columns: [
            {
              label: '分组名称',
              prop: 'userGroupName',
              align: 'center'
            },
            {
              label: '分组描述',
              prop: 'userGroupRemark',
              align: 'center'
            },
            {
              label: '用户数',
              prop: 'userCount',
              align: 'center'
            }
          ],
          rowButtons: [
            {
              name: '编辑',
              func: row => {
                this.settingFormOps.groupFormShow = true
                this.settingFormOps.groupForm = {
                  userGroupName: row.userGroupName,
                  userGroupRemark: row.userGroupRemark,
                  id: parseInt(row.id)
                }
              }
            },
            {
              name: '设置用户',
              func: row => {
                this.settingFormOps.addGroupId = row.id
                this.getGroupUser(row)
              }
            }
          ],
          data: [],
          firstColumn: {
            type: 'selection',
            width: '80',
            label: '',
            fixed: true
          }
        },
        searchFormOps: {
          data: {},
          listTypes: {
            deptNameList: []
          },
          formItems: [
            {
              label: '分组名称：',
              prop: 'userGroupName',
              type: 'input',
              bind: {
                clearable: true
              }
            },
            {
              label: '分组描述：',
              prop: 'userGroupRemark',
              type: 'input',
              bind: {
                clearable: true
              }
            }
          ]
        },
        groupFormShow: false,
        groupForm: {
          userGroupName: '',
          userGroupRemark: ''
        },
        groupFormRule: {
          userGroupName: [{ required: true, message: '请输入分组名称', trigger: 'change' }]
        },
        addGroupId: '',
        selectItem: [],
        currentUserList: []
      }
    }
  },
  watch: {
    filterTextAll(val) {
      this.$refs.orgTreeRef.filter(val)
    },
    filterTextAll2(val) {
      // 修改：用 originGroupList 过滤
      if (!val) {
        this.groupList = this.originGroupList
      } else {
        this.groupList = this.originGroupList.filter(item => {
          return item.userGroupName.includes(val)
        })
      }
    },
    allOrgListData: {
      handler(newVal, oldVal) {
        this.searchFormOps.listTypes['deptNameList'] = newVal.map(item => {
          return {
            ...item,
            value: item.snameL2,
            address: item.snameL2
          }
        })
      },
      deep: true
    },
    'selectOption.checked': {
      handler() {
        this.addressBookTableOps.pageNum = 1
        this.doGetUserList()
      }
    }
  },
  mounted() {
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs.mainBoxRef)
    this.$watermark.set(watermarkText, this.$refs.settingBoxRef)
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs.mainBoxRef)
    this.$watermark.set('', this.$refs.settingBoxRef)
  },
  created() {
    this.init()
  },
  activated() {
    this.loadUserGroup(false)
  },

  methods: {
    init() {
      const permissionButton = this.$store.getters.permissionButton
      if (permissionButton.includes('/addressBook')) {
        this.isAuth = true
        this.loadUserGroup()
      }
    },
    handleTabClick(active) {
      this.tab = active
      if (active === 1) {
        this.detail = false
        this.setting = false
        this.showPage = false
      } else {
        this.showPage = true
        this.pushSettingPage()
      }
    },
    //把选择的用户添加到指定分组
    addUser() {
      if (!this.selectOption.value) {
        this.$message.error('请先选择分组')
        return
      }
      this.$confirm('请确认添加的人员?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
        center: true
      }).then(() => {
        this.settingFormOps.addGroupId = this.selectOption.value
        this.setUser(this.selectionList)
      })
    },
    filterNode(value, data) {
      if (!value) return true
      return data.snameL2.indexOf(value) !== -1
    },
    //展示分组列表
    pushSettingPage() {
      this.setting = true
      this.showPage = false
      this.title = '分组管理'
      this.loadData()
    },
    //加载分组列表
    loadUserGroup(page) {
      this.$commonGet(
        'address',
        'queryGroup',
        {
          pageSize: 10000,
          pageNum: page ? this.addressBookTableOps.pageNum : 1
        },
        {
          isToken: true
        }
      )
        .then(resp => {
          if (resp.result) {
            this.groupList = resp.result
            this.originGroupList = resp.result // 新增：保存原始数据
          }
        })
        .catch(err => {
          console.log(err)
        })
    },
    //查看分组列表详情
    getGroupUserInfo(item, pageNum = 1) {
      this.searchFormOps.data = {
        name: '', // 姓名
        strName: '', // 部门
        positionName: '' // 职位
      }
      this.setting = false
      this.detail = true
      this.showPage = false
      this.queryGroup = true
      this.title = item.userGroupName
      this.selectGroupInfo = item
      this.addressBookTableOps.pageNum = pageNum
      this.$commonGet('address', 'queryGroupDetail', { groupId: item.id }, { isToken: true })
        .then(resp => {
          if (resp) {
            if (resp.result.length > 0) {
              this.emptyTag = 1
              this.userIds = resp.result.join(',')
              this.doGetUserList(true)
            } else {
              this.emptyTag = 0
              this.addressBookTableOps.data = []
              this.addressBookTableOps.total = 0
            }
          }
        })
        .catch(err => {
          console.log(err)
        })
    },
    countMaxHeight() {
      this.$nextTick(() => {
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    },
    // 获取当前用户, 树状图点击
    handleNodeClick(node) {
      console.log('node= ', node)
      this.setting = false
      this.detail = false
      this.showPage = false
      this.title = '分组管理'
      this.nodeName = node.deptName
      this.strid = node.id
      this.queryGroup = false
      this.userIds = ''
      // this.commonFetchOrgData(
      //   result => {
      //     const children = result.rows.map(item => ({ ...item }))
      //     this.$refs.orgTreeRef.updateKeyChildren(node.id, children)
      // 加载当前用户
      this.doGetUserList(true)
      //   },
      //   { parentDeptId: node.id, pageSize: 1000 }
      // )
    },
    //加载左树
    loadNode(node, resolve) {
      if (node.level === 0) {
        const obj = { id: 1, pageSize: 1000, orderByNumber: 1 }
        this.$commonGet('address', 'getOrgList', obj).then(res => {
          if (res.code === 200) {
            if (res.result) {
              this.doGetUserList(true)
            }
            resolve(res.result.records)
            // 自动展开第一个子节点
            this.$nextTick(() => {
              const first = res.result.records && res.result.records[0]
              if (first && this.$refs.orgTreeRef) {
                this.$refs.orgTreeRef.store.nodesMap[first.id] && this.$refs.orgTreeRef.store.nodesMap[first.id].expand()
              }
            })
          } else {
            resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, pageSize: 1000, orderByNumber: 1 }
        this.$commonGet('address', 'getOrgList', obj).then(res => {
          if (res.code === 200) {
            resolve(res.result.records)
          } else {
            resolve([])
          }
        })
      }
    },
    //主表搜索框
    handleResetClick() {
      // this.strid = ''
      this.addressBookTableOps.pageNum = 1
      this.searchFormOps.data = Object.assign({}, defaultSearchFromData)
      if (this.emptyTag === 1) {
        this.doGetUserList(true)
      }
    },
    handleSearchClick() {
      // this.strid = ''
      this.addressBookTableOps.pageNum = 1
      if (this.emptyTag === 1) {
        this.doGetUserList(true)
      }
    },
    //主表分页
    handlePageSizeChange(curPageSize) {
      this.addressBookTableOps.pageSize = curPageSize
      // if (this.queryGroup) {
      //   this.getGroupUserInfo(this.selectGroupInfo)
      // } else {
      this.doGetUserList()
      // }
    },
    handlePageNumChange(curPageNum) {
      this.addressBookTableOps.pageNum = curPageNum
      // if (this.queryGroup) {
      //   this.getGroupUserInfo(this.selectGroupInfo, curPageNum)
      // } else {
      console.log('pageNum= ', this.addressBookTableOps.pageNum)

      this.doGetUserList()
      // }
    },
    // 处理搜索框字符
    getParams() {
      const params = {}
      if (this.strid && !this.queryGroup) {
        params.deptId = this.strid
      }
      const pageSize = this.addressBookTableOps.pageSize
      const pageNum = this.addressBookTableOps.pageNum
      const searchParams = this.searchFormOps.data
      for (const key in searchParams) {
        const val = searchParams[key]
        if (val) {
          params[key] = `${val}`
        }
      }
      return {
        pageNum: pageNum,
        pageSize,
        cpcFlag: this.selectOption.checked ? 1 : '',
        ...params
      }
    },
    //获取主表用户列表
    doGetUserList(refresh) {
      const params = this.getQueryParams(refresh)
      params.strid = this.strid
      params.userIds = this.userIds ? this.userIds : ''
      if (this.tag === 1) {
        params.pageSize = 100000
      }
      console.log('params= ', params)
      this.$commonGet('address', 'getUserInfoForData', params).then(res => {
        if (res.code === 200) {
          this.addressBookTableOps.data = res?.result?.records || []
          this.settingFormOps.currentUserList = res?.result?.records || []
          this.addressBookTableOps.total = res?.result?.total || 0
          this.tag = 0
          if (res.result.records.length > 0) {
            const userIds = []
            this.addressBookTableOps.data.forEach(item => {
              userIds.push(item.id)
            })
            const ids = userIds.join(',')
            const params = {
              userIds: ids
            }
            this.$commonGet('address', 'listByUserIds', params).then(resp => {
              if (resp.code === 200) {
                this.profileConfigList = resp?.result || []
              }
            })
          }
        } else {
          this.addressBookTableOps.data = []
          this.addressBookTableOps.total = 0
        }
      })
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.addressBookTableOps
      const { name, positionName, strName } = this.searchFormOps.data
      return {
        sysCode: 'oaGateway',
        enabled: true,
        pageNum: refresh ? 1 : pageNum,
        currentPage: refresh ? 1 : pageNum,
        pageSize,
        name,
        positionName,
        strName
      }
    },
    commonFetchOrgData(cb = function () {}, ops = {}) {
      this.$commonGet(
        'address',
        'getOrgList',
        {
          ...ops
        },
        {
          isToken: true
        }
      )
        .then(resp => {
          if (resp && resp.result) {
            cb(resp.result)
          }
        })
        .catch(err => {
          console.log('err = ', err)
        })
    },
    //获取主表选中行
    selectionItem(item) {
      this.selectionList = item
    },
    //分组管理重选用户
    getGroupUser(item) {
      this.selectGroupInfo = item
      this.$commonGet('address', 'queryGroupDetail', { groupId: item.id }).then(res => {
        if (res.code === 200) {
          if (res.result.length > 0) {
            this.userIds = res.result.join(',')
            this.tag = 1
            this.doGetUserList(true)
          } else {
            this.settingFormOps.currentUserList = []
          }
          this.settingFormOps.showDialog = true
        }
      })
    },
    //分组管理选中行
    selectionChange(data) {
      this.settingFormOps.selectItem = data
    },
    //transfer选用户
    setUser(data) {
      const idsString = data.map(item => item.id.toString())
      let OldUserIdList = []
      let filterList = []
      if (this.userIds.length > 0) {
        OldUserIdList = this.userIds.split(',')
        filterList = OldUserIdList.filter(item => !idsString.includes(item))
      }
      const param = {
        groupId: this.selectGroupInfo.id,
        userIdList: filterList
      }
      if (filterList.length > 0) {
        this.$commonPost('address', 'deleteUser', param).then(res => {
          if (res.code === 200) {
            this.addSetUser(data)
          }
        })
      } else {
        this.addSetUser(data)
      }
    },
    addSetUser(data) {
      const userList = []
      data.forEach(item => {
        userList.push({
          userId: item.id,
          userName: item.name,
          userNo: item.username
        })
      })
      const params = {
        groupId: this.settingFormOps.addGroupId,
        userList: userList
      }
      if (userList.length > 0) {
        this.$commonPost('address', 'setGroupUser', params).then(res => {
          if (res.code === 200) {
            this.$message.success('设置成功')
            this.loadData()
          }
        })
      } else {
        this.$message.success('设置成功')
        this.loadData()
      }
    },
    loadData(searchData) {
      let params = {
        pageSize: this.settingFormOps.settingInfo.pageSize,
        pageNum: this.settingFormOps.settingInfo.pageNum
      }
      if (searchData) {
        params = {
          ...params,
          ...searchData
        }
      }
      this.$commonGet('address', 'queryGroupByPage', params, {
        isToken: true
      })
        .then(resp => {
          if (resp.result) {
            this.settingFormOps.settingInfo.data = resp.result.rows
            this.settingFormOps.settingInfo.total = resp.result.total
          } else {
            this.settingFormOps.settingInfo.data = []
            this.settingFormOps.settingInfo.total = 0
          }
        })
        .catch(err => {
          console.log(err)
        })
    },
    //分组管理分页
    handlePageSizeChangeSetting(curPageSize) {
      this.settingFormOps.settingInfo.pageSize = curPageSize
      this.loadData()
    },
    handlePageNumChangeSetting(curPageNum) {
      this.settingFormOps.settingInfo.pageNum = curPageNum
      this.loadData()
    },
    //分组管理搜索框
    handleResetClickSetting(item) {
      this.settingFormOps.searchFormOps.data = {}
      this.loadData()
    },
    handleSearchClickSetting() {
      const params = this.settingFormOps.searchFormOps.data
      this.loadData(params)
    },
    //新增分组
    addGroup() {
      this.settingFormOps.groupFormShow = true
      this.settingFormOps.groupForm = {}
    },
    //删除分组
    deleteGroup() {
      const _this = this
      if (this.settingFormOps.selectItem.length === 0) {
        this.$message.error('请先选择需要删除的项目')
        return
      }
      const params = this.settingFormOps.selectItem.map(item => item.id)
      this.$confirm('确定删除已选择的项目吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(q => {
        _this.$commonPost('address', 'deleteGroup', params).then(res => {
          if (res.code === 200) {
            this.settingFormOps.settingInfo.pageNum = 1
            _this.loadData()
            _this.loadUserGroup()
          }
        })
      })
    },
    //确定分组创建
    confirmAddProject() {
      this.$refs['groupForm'].validate(valid => {
        if (valid) {
          const addressBookUserGroupSaveModel = { ...this.settingFormOps.groupForm }
          console.log('addressBookUserGroupSaveModel= ', addressBookUserGroupSaveModel, typeof addressBookUserGroupSaveModel.id)
          this.$commonPost('address', 'addGroup', addressBookUserGroupSaveModel).then(res => {
            if (res.code === 200) {
              this.loadData()
              this.loadUserGroup()
            } else {
              this.$message.error(res.message)
            }
          })
          this.settingFormOps.groupFormShow = false
        }
      })
    },
    //从分组删除用户
    deleteUser() {
      console.log('select= ', this.selectionList)
      if (this.selectionList.length === 0) {
        this.$message.error('请先选择需要删除的人员')
        return
      }
      const userIdList = this.selectionList.map(item => item.id.toString())
      const userIdArray = this.userIds.split(',') //未删除前的所有id
      const filterArray = userIdArray.filter(item => !userIdList.includes(item))
      console.log('userIdArray= ', userIdArray, 'filterArray= ', filterArray, 'userIdList= ', userIdList)
      const params = {
        groupId: this.selectGroupInfo.id,
        userIdList: userIdList
      }
      this.$confirm('确定删除已选择的人员吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(q => {
        this.$commonPost('address', 'deleteUser', params).then(res => {
          if (res.code === 200) {
            this.userIds = filterArray.join(',')
            this.doGetUserList(true)
          }
        })
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.aside__inner {
  padding-left: 10px;
  padding-right: 10px;
}
.el-tree .el-tree-node__expand-icon.expanded {
  -webkit-transform: rotate(0deg);
  transform: rotate(0deg);
}
.el-tree .el-icon-caret-right:before {
  font-size: 18px;
  content: '\e723';
}
.el-tree .el-tree-node__expand-icon.expanded.el-icon-caret-right:before {
  content: '\e722';
  font-size: 18px;
}

.table-page {
  padding: 0px;
  display: flex;
  flex-direction: column;
  // height: 100%;
  width: 100%;
  .header {
    grid-column-start: 1;
    grid-column-end: 3;
    color: #000;
  }
  .bottom {
    border: 10px solid #f1f1f1;
    flex: 1;
    display: flex;
  }
  .leftBox {
    width: 20%;
    display: flex;
    flex-direction: column;
    margin-right: 5px;
    .leftTop {
      padding: 10px;
      height: 700px;
      .boxTitle {
        text-align: center;
        height: 30px;
        line-height: 20px;
        border-bottom: 1px solid #eee;
        font-size: 16px;
        color: #2e6da4;
      }
      .treeBox {
        overflow: auto;
        height: calc(100% - 30px);
      }
      .boxTabs {
        display: flex;
        justify-content: space-between;
        .boxTab.active {
          flex: 1;
          height: 30px;
          line-height: 20px;
          font-size: 14px;
          color: #2e6da4;
          text-align: center;
          cursor: pointer;
        }
        .boxTab {
          flex: 1;
          height: 30px;
          line-height: 20px;
          font-size: 14px;
          color: #656769;
          text-align: center;
          cursor: pointer;
        }
      }
    }
    .leftBottom {
      // margin-top: 10px;
      // border: 1px solid #eee;
      // padding: 10px;
      .groupList {
        overflow: auto;
        // height: calc(100vh - 30px);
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
    width: 80%;
    border-left: 10px solid #f1f1f1;
    .topMenu {
      // margin-top: 20px;
      display: flex;
      justify-content: space-between;
      .setUserInGroup {
        span {
          margin: 0 10px;
        }
      }
    }
  }
  .settingBox {
    width: 80%;
    border-left: 10px solid #f1f1f1;
  }
}
.boxTabs .boxTab:not(:last-child) {
  border-right: 1px solid #eee;
}
::v-deep {
  .table-edit-cell {
    position: relative;
    top: 10px;
  }
}
.top-title {
  height: 66px;
  width: 100%;
  align-items: center;
  display: flex;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 10px solid #f1f1f1;
  span {
    padding-left: 25px;
  }
}
</style>
