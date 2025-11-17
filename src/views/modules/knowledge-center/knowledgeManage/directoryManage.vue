<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="container">
    <div class="left">
      <el-tabs v-model="activeTab" style="height: 80vh; overflow-y: auto" type="border-card" @tab-click="handleClick">
        <el-input v-model="filterTextAll" placeholder="输入关键字进行过滤" oninput="value=value.replace(/\s+/g, '')"
          ><i slot="suffix" class="el-input__icon el-icon-search"></i>
        </el-input>
        <el-tree
          ref="allTree"
          node-key="id"
          draggable
          class="filter-tree"
          :data="treeData"
          highlight-current
          :props="defaultProps"
          default-expand-all
          :filter-node-method="filterNode"
          :allow-drop="allowDrop"
          @node-click="checkTree"
          @node-drop="handleNodeDrop"
        >
        </el-tree>
      </el-tabs>
    </div>
    <div class="right">
      <div class="top-title">
        <span class="span-title">目录管理</span>
      </div>
      <div class="padding20" style="display: flex; justify-content: space-between">
        <el-button v-show="!editType" type="primary" @click="add()">{{ !addType ? '创建子目录' : '保存创建' }}</el-button>
        <div v-show="editType"></div>
        <div>
          <el-button v-if="parentId != '1'" v-show="!addType || editType" type="primary" @click="edit()">{{
            !addType ? '编辑' : '保存编辑'
          }}</el-button>
          <el-button v-if="parentId != '1'" v-show="!addType" type="primary" @click="move()">知识转移</el-button>
          <el-button v-if="parentId != '1'" v-show="!addType && !baseInfo.childFlag" type="primary" @click="del()">删除</el-button>
          <el-button v-show="addType" type="primary" @click="cancel()">取消</el-button>
        </div>
      </div>
      <tr-card-title title="基本信息" class="paddinglr20">
        <tr-block-form
          ref="labelInfo"
          :label-width="'120px'"
          :label-position="'right'"
          :span-size="2"
          :rules="rules"
          :data="baseInfo"
          :list-types="listTypes"
          :form-items="labelInfo.formItems1"
        >
        </tr-block-form>
      </tr-card-title>
      <tr-card-title title="目录权限" class="paddinglr20">
        <tr-block-form
          ref="labelInfo1"
          :label-width="'120px'"
          :label-position="'right'"
          :span-size="2"
          :rules="rules"
          :data="baseInfo"
          :list-types="listTypes"
          :form-items="labelInfo.formItems2"
        >
          <template #visibleUser>
            <base-mut-user-choice
              v-model="baseInfo.adminUserIdList"
              multiple
              :disabled="!addType || !!baseInfo.inheritFlag"
              :org-id="baseInfo.orgId"
              @selectData="setVisibleUser($event, 'admin')"
            ></base-mut-user-choice>
          </template>
          <template #publishType>
            <el-col style="width: 200px">
              <el-select v-model="baseInfo.publishType" :disabled="!addType || !!baseInfo.inheritFlag" @change="visibleTypeChange1">
                <el-option label="所有人员" :value="0"> </el-option>
                <el-option label="部分人员" :value="1"> </el-option>
              </el-select>
            </el-col>
            <el-col v-show="baseInfo.publishType === 1" :span="9">
              <base-organization-choice
                :id="baseInfo.orgId"
                v-model="baseInfo.publishOrgIdList"
                :disabled="!addType || !!baseInfo.inheritFlag"
                multiple
                @getOrgInfo="setVisibleOrg($event, 'public')"
              ></base-organization-choice>
            </el-col>
            <el-col v-show="baseInfo.publishType === 1" :span="9">
              <base-mut-user-choice
                v-model="baseInfo.publishUserIdList"
                :disabled="!addType || !!baseInfo.inheritFlag"
                multiple
                :org-id="baseInfo.orgId"
                @selectData="setVisibleUser($event, 'public')"
              ></base-mut-user-choice>
            </el-col>
          </template>
          <template #viewType>
            <el-col style="width: 200px">
              <el-select v-model="baseInfo.viewType" :disabled="!addType || !!baseInfo.inheritFlag" @change="visibleTypeChange">
                <el-option label="所有人员" :value="0"> </el-option>
                <el-option label="部分人员" :value="1"> </el-option>
              </el-select>
            </el-col>
            <el-col v-show="baseInfo.viewType === 1" :span="9">
              <base-organization-choice
                :id="baseInfo.orgId"
                v-model="baseInfo.viewOrgIdList"
                :disabled="!addType || !!baseInfo.inheritFlag"
                multiple
                @getOrgInfo="setVisibleOrg($event, 'view')"
              ></base-organization-choice>
            </el-col>
            <el-col v-show="baseInfo.viewType === 1" :span="9">
              <base-mut-user-choice
                v-model="baseInfo.viewUserIdList"
                :disabled="!addType || !!baseInfo.inheritFlag"
                multiple
                :org-id="baseInfo.orgId"
                @selectData="setVisibleUser($event, 'view')"
              ></base-mut-user-choice>
            </el-col>
          </template>
          <template #operateTypeList>
            <el-checkbox-group v-model="baseInfo.operateTypeList" :disabled="!addType">
              <el-checkbox
                v-for="city in listTypes.operaControlList"
                :key="city.label"
                :disabled="!!baseInfo.inheritFlag"
                :value="city.value"
                :label="city.value"
                >{{ city.label }}</el-checkbox
              >
            </el-checkbox-group>
          </template>
        </tr-block-form>
      </tr-card-title>
    </div>
    <el-dialog title="目录选择" :visible.sync="visibleDialog" width="40%" :before-close="handleClose">
      <!-- <span>请选择目录</span> -->
      <div class="tree">
        <el-tree
          ref="allTree1"
          node-key="id"
          class="filter-tree"
          :data="treeData"
          show-checkbox
          highlight-current
          :props="defaultProps"
          :check-strictly="true"
          default-expand-all
          :filter-node-method="filterNode"
          @check-change="moveTree"
        >
        </el-tree>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="moveSubmit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<config>
      {
          "title": "目录管理",
      }
    </config>
<script>
export default {
  name: 'directory-manage',
  data() {
    return {
      activeTab: 'all',
      sysList: [],
      parentId: 1,
      parentName: null,
      rootFlag: true,
      parenttreeId: null,
      form: {},
      addType: false,
      editType: false,
      orgList: [],
      targetCatalogyId: null,
      orgname: null,
      type: null,
      parentAuth: null,
      rules: {
        orgId: [{ required: true, message: '请选择目录所属部门', trigger: 'change' }],
        name: [{ required: true, message: '请输入目录名称', trigger: 'change' }],
        approveFlag: [{ required: true, message: '是否需要审核', trigger: 'change' }],
        inheritFlag: [{ required: true, message: '是否继承上级设置', trigger: 'change' }],
        adminUserIdList: [{ required: true, message: '请选择目录管理员', trigger: 'change' }]
      },
      listTypes: {
        approvalFlagList: [
          { label: '需要审批', value: 1 },
          { label: '不需要审批', value: 0 }
        ],
        sysList: [],
        adminList: [],
        inheritParentList: [
          { label: '是', value: 1 },
          { label: '否', value: 0 }
        ],
        operaControlList: [
          { label: '可下载', value: 'download' },
          { label: '可分享', value: 'share' },
          { label: '可借阅', value: 'borrow' }
        ]
      },
      baseInfo: {
        operateTypeList: [],
        publishOrgIdList: [],
        viewOrgIdList: [],
        viewType: 0,
        publishType: 0,
        orgId: null,
        orgName: ''
      },
      baseInfoold: {},
      labelInfo: {
        formItems1: [
          {
            label: '目录名称:',
            disabled: true,
            bind: {
              maxlength: 64
            },
            prop: 'name'
          },
          {
            label: '上级目录:',
            disabled: true,
            prop: 'parentName'
          },
          {
            label: '目录所属部门:',
            disabled: true,
            prop: 'orgName'
          },
          {
            label: '目录所属部门',
            prop: 'orgId',
            disabled: true,
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysList'
          },
          {
            label: '目录编码:',
            disabled: true,
            prop: 'code'
          },
          {
            label: '目录描述:',
            disabled: true,
            prop: 'description',
            type: 'textarea',
            bind: {
              maxlength: 255
            },
            span: 1.5
          },
          {
            label: '是否需要审核:',
            disabled: true,
            prop: 'approveFlag',
            type: 'radio-group',
            listTypeName: 'approvalFlagList'
          }
        ],
        formItems2: [
          {
            label: '继承上级设置:',
            disabled: true,
            prop: 'inheritFlag',
            type: 'radio-group',
            listTypeName: 'inheritParentList',
            event: {
              change: e => {
                this.changeApprovalPassFlag(e)
              }
            }
          },
          {
            label: '目录管理员:',
            prop: 'adminUserIdList',
            slotName: 'visibleUser'
          },
          {
            label: '发表权限:',
            slotName: 'publishType',
            span: 2
          },
          {
            label: '查看权限:',
            slotName: 'viewType',
            span: 2
          },

          {
            label: '操作控制:',
            slotName: 'operateTypeList',
            prop: 'operateTypeList',
            listTypeName: 'operaControlList'
          }
        ]
      },
      visibleDialog: false,
      filterTextAll: '',
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'name',
        id: 'id'
      }
    }
  },
  watch: {
    // parentId: {
    //   handler(nVal, oVal) {
    //     this.labelInfo.formItems1.forEach(item => {
    //       if (item.prop == 'orgName') {
    //         item.show = nVal == 1
    //       }
    //       if (item.prop == 'orgId') {
    //         item.show = nVal != 1
    //       }
    //     })
    //   },
    //   immediate: true
    // },
    filterTextAll(val) {
      this.$refs.allTree.filter(val)
    },

    addType: {
      handler(val) {
        this.labelInfo.formItems1.forEach(item => {
          if (item.prop == 'orgName') {
            item.show = !val
            if (this.parentId != 1) {
              item.show = true
            }
          }
          if (item.prop == 'orgId') {
            item.show = val
            if (this.parentId != 1) {
              item.show = false
            }
          }
        })
        const arr = ['name', 'description', 'approveFlag', 'inheritFlag']
        this.labelInfo.formItems1.map(item => {
          if (arr.includes(item.prop)) {
            this.$nextTick(() => {
              item.disabled = !val
            })
          }
        })
        this.labelInfo.formItems2.map(item => {
          if (arr.includes(item.prop)) {
            this.$nextTick(() => {
              item.disabled = !val
              if (item.prop == 'inheritFlag' && this.parenttreeId == '1' && this.editType) {
                item.disabled = true
              }
            })
          }
        })
      },
      immediate: true //true就表示会立即执行
    }
  },
  mounted() {
    this.labelGetOneById(1)
  },
  methods: {
    // 获取系统管理员
    async getSysManager() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['knowledge_center'] }).then(resp => {
        if (resp.code == 200 && resp.result) {
          this.orgList =
            resp.result &&
            resp.result.map(item => {
              return item.orgId
            })
          this.listTypes.sysList = resp.result

          this.getlabelTreeList(this.orgList)
        }
      })
    },

    async getlabelTreeList(val) {
      const param = {
        orgId: this.$store.state.user.buss_organ_id,
        orgIdList: val
      }
      this.$commonPost('knowledge', 'adminTreeList', param).then(res => {
        if (res.code === 200) {
          res.result.map(item => {
            if (item.rootFlag) {
              item.disabled = true
            }
          })
          this.treeData = res.result
          this.labelInfo.formItems1.forEach(item => {
            if (item.prop === 'orgId') {
              item.disabled = true
            }
          })
          this.$nextTick(() => {
            this.$refs.allTree.setCurrentKey(this.parentId)
          })
        }
      })
    },
    moveSubmit() {
      if (this.targetCatalogyId === null) {
        this.$message.warning('请选择要转移的目录')
        return
      }
      const param = {
        targetCatalogyId: this.targetCatalogyId,
        sourceCatalogyId: this.parentId
      }
      this.$commonPost('knowledge', 'catalogyTransfer', param).then(res => {
        if (res.code === 200) {
          this.$message.success('知识转移成功')
          this.visibleDialog = false
        }
      })
    },
    visibleTypeChange(val) {
      if (val === 0) {
        this.$set(this.baseInfo, 'viewUserIdList', '')
        this.$set(this.baseInfo, 'viewUserNameList', '')
        this.$set(this.baseInfo, 'viewOrgIdList', [])
        this.$set(this.baseInfo, 'viewOrgNameList', [])
      }
    },
    visibleTypeChange1(val) {
      if (val === 0) {
        this.$set(this.baseInfo, 'publishOrgIdList', [])
        this.$set(this.baseInfo, 'publishOrgNameList', [])
        this.$set(this.baseInfo, 'publishUserIdList', '')
        this.$set(this.baseInfo, 'publishUserNameList', '')
      }
    },
    handleClose() {
      this.visibleDialog = false
    },
    changeApprovalPassFlag(val) {
      console.log(val, this.addType, this.editType, this.baseInfoold, this.parentAuth, 1212)
      if (val && this.addType && !this.editType) {
        this.baseInfo.publishType = this.baseInfoold?.publishType ?? 0
        this.baseInfo.publishOrgIdList = this.baseInfoold?.publishOrgIdList ?? []
        this.baseInfo.publishUserIdList = this.baseInfoold?.publishUserIdList ?? ''
        this.baseInfo.viewType = this.baseInfoold?.viewType ?? 0
        this.baseInfo.viewOrgIdList = this.baseInfoold?.viewOrgIdList ?? []
        this.baseInfo.viewUserIdList = this.baseInfoold?.viewUserIdList ?? ''
        this.baseInfo.operateTypeList = this.baseInfoold?.operateTypeList ?? []
        this.$set(this.baseInfo, 'adminUserIdList', this.baseInfoold?.adminUserIdList ?? '')
        this.$nextTick(() => {
          this.$refs['labelInfo1'].$refs['tr-block-form'].clearValidate()
        })
        this.baseInfo.adminUserNameList = this.parentAuth?.adminUserNameList ?? ''
      } else if (val && this.parentAuth) {
        this.baseInfo.publishType = this.parentAuth?.publishType ?? 0
        this.baseInfo.publishOrgIdList = this.parentAuth?.publishOrgIdList ?? []
        this.baseInfo.publishUserIdList = this.parentAuth?.publishUserIdList ?? ''
        this.baseInfo.viewType = this.parentAuth?.viewType ?? 0
        this.baseInfo.viewOrgIdList = this.parentAuth?.viewOrgIdList ?? []
        this.baseInfo.viewUserIdList = this.parentAuth?.viewUserIdList ?? ''
        this.baseInfo.operateTypeList = this.parentAuth?.operateTypeList ?? []
        this.$set(this.baseInfo, 'adminUserIdList', this.parentAuth?.adminUserIdList ?? '')
        this.$nextTick(() => {
          this.$refs['labelInfo1'].$refs['tr-block-form'].clearValidate()
        })
        this.baseInfo.adminUserNameList = this.parentAuth?.adminUserNameList ?? ''
      } else {
        this.baseInfo.publishType = this.baseInfoold?.publishType ?? 0
        this.baseInfo.publishOrgIdList = this.baseInfoold?.publishOrgIdList ?? []
        this.baseInfo.publishUserIdList = this.baseInfoold?.publishUserIdList ?? ''
        this.baseInfo.viewType = this.baseInfoold?.viewType ?? 0
        this.baseInfo.viewOrgIdList = this.baseInfoold?.viewOrgIdList ?? []
        this.baseInfo.viewUserIdList = this.baseInfoold?.viewUserIdList ?? ''
        this.baseInfo.operateTypeList = this.baseInfoold?.operateTypeList ?? []
        this.$set(this.baseInfo, 'adminUserIdList', this.baseInfoold?.adminUserIdList ?? '')
      }
    },
    del() {
      this.$confirm(this.labelInfo.knowledgeFlag ? '此目录下有知识，清下您先知识转移！' : '请确认是否删除目录?', '提示', {
        confirmButtonText: this.labelInfo.knowledgeFlag ? '知识转移' : '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          if (this.labelInfo.knowledgeFlag) {
            this.visibleDialog = true
          } else {
            this.$commonPost('knowledge', 'catalogyDelFlagById', { id: this.parentId }).then(res => {
              if (res.code === 200) {
                this.$message.success('删除成功')
                this.getlabelTreeList(this.orgList)
                this.parentId = 1
                this.labelGetOneById(this.parentId)
              }
            })
          }
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    handleClick(tab, event) {
      console.log(tab, event)
    },
    moveTree(val) {
      this.targetCatalogyId = val.id
    },
    setVisibleOrg(users, type) {
      if (type === 'public') {
        const publishOrgList = users.map(user => user.snameL2)
        this.baseInfo.publishOrgNameList = publishOrgList
        this.baseInfo.publishOrgIsnList = users.map(user => user.slongnumber)
      } else {
        const viewOrgList = users.map(user => user.snameL2)
        this.baseInfo.viewOrgNameList = viewOrgList
        this.baseInfo.viewOrgIsnList = users.map(user => user.slongnumber)
      }
    },
    setVisibleUser(users, type) {
      if (type === 'admin') {
        const adminName = users.map(user => user.name)
        this.$set(this.baseInfo, 'adminUserNameList', adminName.toString())
      } else if (type === 'public') {
        const publicName = users.map(user => user.name)
        this.$set(this.baseInfo, 'publishUserNameList', publicName.toString())
      } else if (type === 'view') {
        const viewName = users.map(user => user.name)
        this.$set(this.baseInfo, 'viewUserNameList', viewName.toString())
      }
    },
    allowDrop(draggingNode, dropNode, type) {
      if (draggingNode.data.level === dropNode.data.level) {
        if (draggingNode.data.parentId === dropNode.data.parentId) {
          return type === 'prev' || type === 'next'
        } else {
          return false
        }
      } else {
        // 不同级进行处理
        return false
      }
    },

    cancel() {
      this.addType = false
      this.editType = false
      this.labelInfo.formItems1.forEach(item => {
        if (item.prop === 'orgId') {
          item.disabled = true
        }
      })
      this.labelGetOneById(this.parentId)
    },
    edit() {
      if (this.addType) {
        this.$refs['labelInfo'].$refs['tr-block-form'].validate(valid => {
          if (valid) {
            this.$refs['labelInfo1'].$refs['tr-block-form'].validate(valid1 => {
              if (valid1) {
                if (this.baseInfo.publishType && !this.baseInfo.publishOrgIdList.length && !this.baseInfo.publishUserIdList) {
                  this.$message.warning('请选择发表权限人员')
                  return
                }
                if (this.baseInfo.viewType && !this.baseInfo.viewOrgIdList.length && !this.baseInfo.viewUserIdList) {
                  this.$message.warning('请选择查看权限人员')
                  return
                }
                this.$commonPost('knowledge', 'catalogyUpdateById', this.baseInfo).then(res => {
                  if (res.code === 200) {
                    this.$message.success('编辑成功')
                    this.addType = false
                    this.editType = false
                    this.getlabelTreeList(this.orgList)
                    this.labelGetOneById(this.parentId)
                  }
                })
              }
            })
          }
        })
      } else {
        this.addType = true
        this.editType = true
      }
    },
    move() {
      this.visibleDialog = true
      this.disableTreeNodeById(this.treeData, this.parentId)
      this.$forceUpdate()
    },
    disableTreeNodeById(nodes, targetId) {
      nodes.forEach(node => {
        if (node.id === targetId) {
          this.$set(node, 'disabled', true)
          node.disabled = true
          return
        }
        if (node.children && node.children.length) {
          this.disableTreeNodeById(node.children, targetId) // 递归搜索子节点
        }
      })
    },
    add() {
      if (this.addType) {
        this.$refs['labelInfo'].$refs['tr-block-form'].validate(valid => {
          if (valid) {
            this.$refs['labelInfo1'].$refs['tr-block-form'].validate(valid1 => {
              if (valid1) {
                if (this.listTypes.sysList && this.listTypes.sysList.length === 1) {
                  this.$nextTick(() => {
                    this.baseInfo.orgId = this.listTypes.sysList[0].orgId
                    this.baseInfo.orgName = this.listTypes.sysList[0].orgName
                  })
                }
                if (
                  this.baseInfo.publishType &&
                  !(this.baseInfo.publishOrgIdList && this.baseInfo.publishOrgIdList.length) &&
                  !this.baseInfo.publishUserIdList
                ) {
                  this.$message.warning('请选择发表权限人员')
                  return
                }
                if (
                  this.baseInfo.viewType &&
                  !(this.baseInfo.viewOrgIdList && this.baseInfo.viewOrgIdList.length) &&
                  !this.baseInfo.viewUserIdList
                ) {
                  this.$message.warning('请选择查看权限人员')
                  return
                }
                this.$commonPost('knowledge', 'catalogySave', this.baseInfo).then(res => {
                  if (res.code === 200) {
                    this.$message.success('保存成功')
                    this.addType = false
                    this.getlabelTreeList(this.orgList)
                  }
                })
              }
            })
          }
        })
      } else {
        this.addType = true
        this.baseInfo = {
          viewType: 0,
          publishType: 0,
          inheritFlag: 0,
          adminUserIdList: '',
          operateTypeList: ['download', 'share'],

          parentName: this.baseInfo.isnName,
          parentId: this.parentId,
          orgName: this.baseInfo.orgName,
          orgId: this.parentId == '1' ? '' : this.$store.state.user.buss_organ_id
        }
        this.$nextTick(() => {
          this.$refs['labelInfo1'].$refs['tr-block-form'].clearValidate()
          this.$refs['labelInfo'].$refs['tr-block-form'].clearValidate()
        })
        this.labelInfo.formItems1.forEach(item => {
          if (item.prop === 'orgId') {
            item.disabled = !this.rootFlag
          }
        })
      }
    },

    handleNodeDrop(draggingNode, dropNode, dropType, ev) {},
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    checkTree(val) {
      if (this.editType || this.addType) {
        return
      }
      console.log(val, 11)
      this.parentId = val.id
      this.rootFlag = val.rootFlag
      this.parenttreeId = val.parentId
      this.parentName = val.name
      this.parentAuth = null
      this.labelGetOneById(val.id)
      this.catalogyAuthGet(this.parenttreeId)
    },
    catalogyAuthGet(val) {
      if (!this.rootFlag) {
        this.$commonGet('knowledge', 'catalogyGetOneById', { id: val }).then(res => {
          if (res.code == 200) {
            this.parentAuth = res?.result ?? {}
          }
        })
      }
    },
    async labelGetOneById(val) {
      this.$commonGet('knowledge', 'catalogyGetOneById', { id: val }).then(async res => {
        if (res.code === 200) {
          await this.getSysManager()
          this.$set(this, 'baseInfo', res.result)
          this.$set(this, 'baseInfoold', JSON.parse(JSON.stringify(res.result)))
          this.checkTreeOrgId()
          this.$nextTick(() => {
            // DOM 更新了
            this.$refs['labelInfo1'].$refs['tr-block-form'].clearValidate()
            this.$refs['labelInfo'].$refs['tr-block-form'].clearValidate()
          })
        }
      })
    },
    checkTreeOrgId() {
      // eslint-disable-next-line no-empty
      this.listTypes.sysList.find(item => item.orgId === this.baseInfo.orgId)
      console.log(this.listTypes.sysList)
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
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

<style lang="scss" scoped>
::v-deep .el-dialog {
  height: 70vh !important;
}
.tree {
  height: 450px;
  overflow: auto;
  padding-left: 10%;
}
.container {
  height: 100%;
  overflow: hidden !important;
  display: flex;
  .actionItem {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 5px;
    &:hover {
      color: #3ba8f9;
      cursor: pointer;
    }
  }
  .left {
    width: 250px;
  }
  .right {
    flex: 1;
    border-top: none;
    border-bottom: none;
  }
  .half {
    width: calc(100vw - 400px - 80px);
  }
  .all {
    width: calc(100vw - 340px);
  }
}
</style>
