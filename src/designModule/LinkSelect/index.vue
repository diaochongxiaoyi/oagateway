<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-11-04 09:37:30
-->
<template>
  <div>
    <el-dialog
      show-close
      append-to-body
      :close-on-click-modal="false"
      :title="addDialogOption.addDialogtitle"
      :visible.sync="addDialogOption.addDialogVisible"
      :width="addDialogOption.addDialogWidth"
    >
      <tr-block-form
        ref="add-category"
        :span-size="addDialogOption.spanSize"
        :form-items="addDialogOption.addFormItems"
        :data="addDialogOption.addForm"
        :list-types="addDialogOption.listTypes"
      >
        <!-- <template #categoriesClass>
        <el-select v-model="addDialogOption.addForm.parentId" placeholder="请选择" style="width: 100%">
          <el-option v-for="category in newCategories" :key="category.id" :label="category.name" :value="category.id" />
        </el-select>
      </template> -->
        <template #moduleType>
          <el-radio v-model="addDialogOption.addForm.moduleType" :label="0" @change="changeModule">内部应用</el-radio>
          <el-radio v-model="addDialogOption.addForm.moduleType" :label="1" @change="changeModule">业务系统</el-radio>
          <el-radio v-model="addDialogOption.addForm.moduleType" :label="2" @change="changeModule">第三方链接</el-radio>
          <el-radio v-model="addDialogOption.addForm.moduleType" :label="3" @change="changeModule">门户页面</el-radio>
        </template>
        <template #appSlot>
          <el-input
            v-model="addDialogOption.addForm.referenceName"
            placeholder="请选择应用"
            class="cursorPointer"
            readonly
            @focus="getapp()"
          >
            <i slot="suffix" class="el-icon-search" @click="getapp()"></i>
          </el-input>
        </template>
        <template #visibleUser>
          <gateway-user-choice
            v-model="addDialogOption.addForm.referenceUserIds"
            :back-string="false"
            style="width: 100%"
            :org-id="1"
            title="选择人员"
            multiple
          >
          </gateway-user-choice>
          <gateway-organ-choice
            v-model="addDialogOption.addForm.referenceOrgIds"
            title="选择部门"
            multiple
            :back-string="false"
            style="width: 100%; margin-top: 10px"
            @selectData="setDept"
          ></gateway-organ-choice>
        </template>
        <template #flowSlot>
          <el-input
            v-model="addDialogOption.addForm.referenceName"
            placeholder="请选择流程"
            class="cursorPointer"
            readonly
            @focus="getFlow()"
          >
            <i slot="suffix" class="el-icon-search" @click="getFlow()"></i>
          </el-input>
        </template>
        <!-- <template #state>
        <el-radio v-model="addDialogOption.addForm.state" :label="0">启用</el-radio>
        <el-radio v-model="addDialogOption.addForm.state" :label="1">停用</el-radio>
      </template> -->
      </tr-block-form>
      <span slot="footer" class="dialog-footer">
        <tr-button :time="time" type="primary" @click="confirm()">保 存</tr-button>
      </span>
    </el-dialog>
    <el-dialog
      show-close
      append-to-body
      :close-on-click-modal="false"
      :title="appDialogOption.appDialogtitle"
      :visible.sync="appDialogOption.appDialogVisible"
      :width="appDialogOption.appDialogWidth"
    >
      <div class="tr-comm-list-tree-table">
        <div clsaa="top-container">
          <div class="search">
            <tr-search-form
              :form-items="appDialogOption.searchFormOps.formItems"
              :data="appDialogOption.searchFormOps.data"
              @reset="handleResetClick()"
              @search="handleSearchClick()"
            />
          </div>
        </div>
        <div class="bottom-container">
          <div class="treeBox">
            <div class="tree-header">
              <el-input v-model="systemFilter" clearable placeholder="搜索系统..."></el-input>
            </div>
            <div class="tree">
              <el-tree
                ref="treeRef"
                node-key="id"
                :data="treeData"
                :props="appDialogOption.treeOption.props"
                :show-checkbox="false"
                :highlight-current="true"
                :filter-node-method="filterNode"
                @node-click="handleNodeClick"
              >
              </el-tree>
            </div>
          </div>

          <div class="table">
            <el-tree
              ref="appTree"
              :data="appDialogOption.tableOption.table.data"
              :props="{ label: 'name', children: 'children' }"
              node-key="id"
              :highlight-current="true"
              :default-expand-all="tag === 0"
              :render-content="renderAppTreeNode"
              :default-expanded-keys="expandedKeys"
              @node-click="handleAppTreeNodeClick"
            >
            </el-tree>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="addApp()">保 存</el-button>
      </span>
    </el-dialog>
    <flow-select ref="flowSelect" @confirmFlow="confirmFlow"></flow-select>
  </div>
</template>

<script>
import GatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import { getDictionaryListFromType, getDictName } from '@/utils'
import flowSelect from './flow-select.vue'
const defaultData = {
  moduleType: null,
  referenceBiz: '',
  referenceName: '',
  url: ''
}
export default {
  name: 'link-select',
  components: { flowSelect, GatewayOrganChoice, GatewayUserChoice },
  data() {
    return {
      systemFilter: '',
      tag: 0,
      sysname: '',
      expandedKeys: [], // 用来存放需要展开的二级节点 id
      time: 1500,
      addDialogOption: {
        addDialogtitle: '快捷方式类型',
        addDialogVisible: false,
        addDialogWidth: '700px',
        spanSize: 1,
        listTypes: {
          systemList: [],
          protalLists: []
        },
        addForm: {
          // id: '',
          moduleType: null,
          // state: 0,
          // name: '',
          referenceSys: '',
          referenceBiz: '',
          referenceName: '',
          url: ''
          // categoriesClass: '',
          // parentId: null
        },
        addFormItems: [
          {
            label: '模块类型',
            slotName: 'moduleType',
            rules: [{ required: true, message: '请输入模块类型', trigger: 'blur' }]
          },

          {
            label: '对应应用',
            prop: 'referenceName',
            slotName: 'appSlot',
            bind: {
              placeholder: '请选择应用'
            },
            show: () => {
              return this.addDialogOption.addForm.moduleType === 0
            },
            rules: [{ required: () => this.addDialogOption.addForm.moduleType === 0, message: '请选择应用', trigger: 'blur' }]
          },
          {
            label: '业务系统',
            prop: 'referenceName',
            type: 'select',
            labelKey: 'sysname',
            valueKey: 'id',
            listTypeName: 'systemList',
            bind: {
              placeholder: '请选择业务系统'
            },
            event: {
              change: e => {
                const target = this.addDialogOption.listTypes.systemList.find(i => i.id === e)
                this.addDialogOption.addForm.referenceBiz = target.id
                this.addDialogOption.addForm.url = target.entry
                this.addDialogOption.addForm.referenceName = target.sysname
              }
            },
            show: () => {
              return this.addDialogOption.addForm.moduleType === 1
            },
            rules: [{ required: () => this.addDialogOption.addForm.moduleType === 1, message: '请选择系统', trigger: 'blur' }]
          },
          {
            label: '链接地址',
            prop: 'url',
            type: 'textarea',
            bind: {
              placeholder: '请输入介绍信息'
            },
            show: () => {
              return this.addDialogOption.addForm.moduleType === 2
            },
            rules: [{ required: () => this.addDialogOption.addForm.moduleType === 2, message: '请输入介绍信息', trigger: 'blur' }]
          },
          {
            label: '可见人员',
            slotName: 'visibleUser',
            show: () => {
              return this.addDialogOption.addForm.moduleType === 2
            }
          },
          {
            label: '门户界面',
            prop: 'referenceName',
            type: 'select',
            labelKey: 'name',
            valueKey: 'code',
            listTypeName: 'protalLists',
            bind: {
              placeholder: '请选择门户页面'
            },
            event: {
              change: e => {
                const target = this.addDialogOption.listTypes.protalLists.find(i => i.code === e)
                this.addDialogOption.addForm.referenceBiz = target.code
                this.addDialogOption.addForm.referenceName = target.name
              }
            },
            show: () => {
              return this.addDialogOption.addForm.moduleType === 3
            },
            rules: [{ required: () => this.addDialogOption.addForm.moduleType === 3, message: '请选择门户页面', trigger: 'blur' }]
          },
          {
            label: '指向流程',
            prop: 'referenceName',
            slotName: 'flowSlot',
            bind: {
              placeholder: '请选择流程'
            },
            show: () => {
              return this.addDialogOption.addForm.moduleType === 4
            },
            rules: [{ required: () => this.addDialogOption.addForm.moduleType === 0, message: '请选择流程', trigger: 'blur' }]
          }
        ]
      },
      appDialogOption: {
        appDialogtitle: '应用选择',
        appDialogVisible: false,
        appDialogWidth: '1000px',
        spanSize: 1,
        checkData: '',
        names: [],
        searchFormOps: {
          data: {},
          formItems: [
            {
              label: '系统名称',
              prop: 'system',
              bind: {
                placeholder: '请选择系统名称',
                clearable: true
              }
            },
            {
              label: '应用名称',
              prop: 'application',
              bind: {
                placeholder: '请选择应用名称',
                clearable: true
              }
            },
            {
              label: '功能名称',
              prop: 'function',
              bind: {
                placeholder: '请选择功能名称',
                clearable: true
              }
            }
          ]
        },
        treeOption: {
          treeData: [],
          props: {
            label: 'sysname',
            children: 'child'
          }
        },
        tableOption: {
          maxHeight: 500,
          table: {
            total: 10,
            // 当前页
            data: [],
            filteredList: [],
            backupData: [],
            pageNum: 1,
            pageSize: 10,
            firstColumn: {
              type: 'radio',
              width: '80',
              label: '',
              fixed: true
            }
          },
          columns: [
            {
              label: '系统',
              prop: 'system',
              align: 'center',
              minWidth: 150
            },
            {
              label: '应用',
              prop: 'application',
              align: 'center',
              minWidth: 150
            },
            {
              label: '功能名称',
              prop: 'function',
              align: 'center',
              minWidth: 150
            }
          ]
        }
      }
    }
  },
  computed: {
    treeData() {
      if (this.systemFilter) {
        const _arr = []
        this.appDialogOption.treeOption.treeData.forEach(item => {
          if (item.sysname.includes(this.systemFilter)) {
            _arr.push(item)
          }
        })
        return _arr
      } else {
        return this.appDialogOption.treeOption.treeData
      }
    }
  },
  mounted() {
    this.getService()
    this.getProtal()
  },
  methods: {
    changeModule(e) {
      this.addDialogOption.addForm.referenceBiz = ''
      this.addDialogOption.addForm.referenceName = ''
      this.addDialogOption.addForm.url = ''
    },
    renderAppTreeNode(h, { node, data, store }) {
      const isLeaf = !data.children || data.children.length === 0
      return h(
        'span',
        {
          style: { display: 'inline-flex', alignItems: 'center' }
        },
        [
          // 复选框：只有叶子节点才渲染
          isLeaf
            ? h('el-checkbox', {
                props: {
                  value: node.checked
                },
                on: {
                  change: val => {
                    // 保证只能单选
                    this.$refs.appTree.setCheckedKeys(val ? [data.id] : [])
                    this.handleAppTreeNodeClick(data, node, store) // 勾选时也触发原来的逻辑
                  }
                }
              })
            : null,
          // 名字部分
          h(
            'span',
            {
              style: { marginLeft: isLeaf ? '6px' : '0', cursor: 'pointer' },
              on: {
                click: () => {
                  if (isLeaf) {
                    // 点击名字时，选中该节点
                    this.$refs.appTree.setCheckedKeys([data.id])
                    this.handleAppTreeNodeClick(data, node, store)
                  }
                }
              }
            },
            data.name
          )
        ]
      )
    },
    //获取业务系统
    getService() {
      this.$commonGet('base', 'getAllSys').then(res => {
        if (res.code === 200) {
          this.addDialogOption.listTypes.systemList = res.result
        }
      })
    },
    //获取门户信息
    getProtal() {
      this.$commonGet('menuManage', 'portalPagesNew', {
        orgId: this.$route.query.orgId
      }).then(res => {
        if (res.code === 200) {
          this.addDialogOption.listTypes.protalLists = res.result
        }
      })
    },
    // changeModule() {
    //   this.addDialogOption.addForm.referenceName = ''
    //   this.addDialogOption.addForm.referenceBiz = ''
    //   this.addDialogOption.addForm.url = ''
    // },
    addApp() {
      if (!this.appDialogOption.checkData) {
        this.$message.warning(`请选择应用！`)
        return
      }
      const systemNode = this.$refs.treeRef.getCurrentNode()
      const systemName = systemNode ? systemNode.sysname : ''
      const row = this.appDialogOption.checkData
      const functionName = row.name
      const formattedAppName = `${this.sysname}/${systemName}/${functionName}`
      this.addDialogOption.addForm.referenceName = formattedAppName
      this.addDialogOption.addForm.referenceBiz = row.id
      this.addDialogOption.addForm.referenceSys = systemNode.id
      this.addDialogOption.addForm.url = row.type ? (row.type === 'Menu' ? row.menuurl : row.uniqueq) : row.referenceUrl
      this.appDialogOption.tableOption.table.filteredList = []
      this.appDialogOption.appDialogVisible = false
    },
    confirmFlow(data) {
      this.addDialogOption.addForm = { ...this.addDialogOption.addForm, ...data }
    },
    show(type, data) {
      if (type === 'edit') {
        Object.assign(this.addDialogOption.addForm, data)
        this.addDialogOption.addDialogVisible = true
        // 编辑时如果是内部应用（moduleType === 0）
        if (data.moduleType === 0) {
          this.getapp()
          this.$nextTick(() => {
            const { referenceSys, referenceBiz } = data
            this.$refs.treeRef?.setCurrentKey(referenceSys)
            this.$refs.appTree?.setCurrentKey(referenceBiz)

            const node = this.$refs.appTree?.getNode(referenceBiz)
            if (node) this.appDialogOption.checkData = node.data
          })
        }
      } else {
        Object.assign(this.addDialogOption.addForm, defaultData)
        this.addDialogOption.addDialogVisible = true
      }
    },
    confirm() {
      const params = { ...this.addDialogOption.addForm }
      debugger
      this.$emit('confirm', params)
      this.addDialogOption.addDialogVisible = false
    },
    handleRadioChange(row) {
      this.appDialogOption.checkData = row
    },
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    },
    appHandleCurrentChange(val) {
      // console.log('val= ', val, 'data= ', this.appDialogOption.tableOption.table.data)
      this.appDialogOption.tableOption.table.pageNum = val
      this.getapp()
    },
    appHandleSizeChange(val) {
      this.appDialogOption.tableOption.table.pageSize = val
      this.getapp()
    },
    getFlow() {
      this.$refs.flowSelect.show()
    },
    handleAppTreeNodeClick(data, node, comp) {
      // 只允许叶子节点点击
      if (!data.children || data.children.length === 0) {
        // 获取左侧当前选中的系统节点
        const systemNode = this.$refs.treeRef.getCurrentNode()
        // 拼接系统名称和功能名称
        const systemName = systemNode ? systemNode.sysname : ''
        const functionName = data.name
        const result = `${this.sysname}/${systemName}/${functionName}`
        this.appDialogOption.input1 = result
        this.addDialogOption.addForm.referenceName = result
        this.appDialogOption.checkData = data
      }
    },
    handleNodeClick(node) {
      this.sysname = node.sysname

      // 获取功能树数据
      this.$commonGet('auth', 'mepermisonlist', {
        enabled: 1,
        sysid: node.id,
        sysCode: node.syscode,
        platform: 'desktop'
      }).then(res => {
        // 过滤节点（保持原有逻辑）
        const filterAllNodes = arr =>
          arr.map(item => {
            if (item.children && item.children.length) {
              item.children = filterAllNodes(item.children)
            }
            return item
          })
        const treeData = filterAllNodes(res.result.all)
        this.appDialogOption.tableOption.table.data = treeData
        this.appDialogOption.tableOption.table.total = treeData.length
        // 等待树渲染完成
        this.$nextTick(() => {
          const targetId = this.addDialogOption.addForm.referenceBiz
          const appTree = this.$refs.appTree

          if (appTree && targetId) {
            // 勾选目标节点
            appTree.setCheckedKeys([String(targetId)])

            // 递归获取目标节点的所有父节点ID（包含自身）
            const getExpandedIds = (data, id, parents = []) => {
              for (const item of data) {
                if (String(item.id) === String(id)) {
                  return [...parents, item.id] // 返回路径上的所有节点ID
                }
                if (item.children && item.children.length) {
                  const result = getExpandedIds(item.children, id, [...parents, item.id])
                  if (result) return result
                }
              }
              return null
            }

            const expandIds = getExpandedIds(treeData, targetId)

            // 动态展开节点
            if (expandIds) {
              expandIds.forEach(id => {
                const nodeObj = appTree.getNode(id)
                if (nodeObj) nodeObj.expanded = true
              })
            }

            // 高亮当前节点
            appTree.setCurrentKey(targetId)
            const currentNode = appTree.getNode(String(targetId))
            if (currentNode) {
              this.appDialogOption.checkData = currentNode.data
            }
          }
        })
      })

      this.appDialogOption.tableOption.table.pageNum = 1
    },
    getapp() {
      this.appDialogOption.names = []
      this.appDialogOption.appDialogVisible = true
      // 改为接口获取
      this.$commonGet('base', 'getAllSys').then(res => {
        if (res.code === 200) {
          // 处理树结构
          res.result.forEach(item => {
            item.id = String(item.id)
          })
          this.appDialogOption.treeOption.treeData = res.result
          this.$nextTick(() => {
            // 左边：父节点高亮
            this.$refs.treeRef?.setCurrentKey(this.addDialogOption.addForm.referenceSys)
            const node = this.appDialogOption.treeOption.treeData.find(
              item => String(item.id) === String(this.addDialogOption.addForm.referenceSys)
            )

            if (node) {
              this.handleNodeClick(node)
            }
          })
        }
      })

      // this.appDialogOption.names = []
      // this.appDialogOption.appDialogVisible = true
      // const innerAppData = getDictionaryListFromType('inner_app_select') || []
      // console.log('innerAppData', innerAppData)
      // this.extractNames(innerAppData, this.appDialogOption.names)
      // this.appDialogOption.treeOption.treeData = innerAppData
      // const pageNum = this.appDialogOption.tableOption.table.pageNum
      // const pageSize = this.appDialogOption.tableOption.table.pageSize
      // const start = (pageNum - 1) * pageSize
      // const end = start + pageSize
      // if (this.appDialogOption.tableOption.table.filteredList.length > 0) {
      //   this.appDialogOption.tableOption.table.data = this.appDialogOption.tableOption.table.filteredList.slice(start, end)
      //   this.appDialogOption.tableOption.table.total = this.appDialogOption.tableOption.table.filteredList.length
      // } else {
      //   this.appDialogOption.tableOption.table.data = this.appDialogOption.names.slice(start, end)
      //   this.appDialogOption.tableOption.table.backupData = this.appDialogOption.names
      //   this.appDialogOption.tableOption.table.total = this.appDialogOption.names.length
      // }
    },
    // handleNodeClick(node) {
    //   this.$refs['menuTrTable'].reset()
    //   this.appDialogOption.tableOption.table.data = this.appDialogOption.tableOption.table.backupData
    //   if (!node.hasOwnProperty('child') || !node.child || (Array.isArray(node.child) && node.child.length === 0)) {
    //     this.appDialogOption.tableOption.table.filteredList = this.appDialogOption.names.filter(i => i.function === node.label)
    //     this.appDialogOption.tableOption.table.data = this.appDialogOption.tableOption.table.filteredList
    //   } else if (node.child[0].hasOwnProperty('child') && node.child[0].child) {
    //     this.appDialogOption.tableOption.table.filteredList = this.appDialogOption.names.filter(i => i.system === node.label)
    //     this.appDialogOption.tableOption.table.data = this.appDialogOption.tableOption.table.filteredList
    //   } else {
    //     this.appDialogOption.tableOption.table.filteredList = this.appDialogOption.names.filter(i => i.application === node.label)
    //     this.appDialogOption.tableOption.table.data = this.appDialogOption.tableOption.table.filteredList
    //   }
    //   console.log('filteredList', this.appDialogOption.tableOption.table.filteredList)
    //   this.appDialogOption.tableOption.table.total = this.appDialogOption.tableOption.table.filteredList.length
    //   this.appDialogOption.tableOption.table.pageNum = 1
    // },
    extractNames(data, names) {
      data.forEach(item => {
        const topLevel = item
        if (item.child) {
          item.child.forEach(subItem => {
            const secondLevel = subItem
            if (subItem.child) {
              subItem.child.forEach(subSubItem => {
                const thirdLevel = subSubItem
                names.push({
                  sysid: topLevel.id,
                  appid: secondLevel.id,
                  funcid: thirdLevel.id,
                  system: topLevel.label,
                  application: secondLevel.label,
                  function: thirdLevel.label,
                  url: thirdLevel.ext1
                })
              })
            }
          })
        }
      })
    }
  }
}
</script>
<style scoped lang="scss">
.top-container {
  margin-bottom: 20px;
}
.bottom-container {
  display: flex;
  .treeBox {
    padding: 10px;
    height: 550px;
    width: 250px;
    border: 1px solid #eee;
    overflow-y: auto;
  }
}
</style>
<style lang="scss" scoped>
.page-wrapper {
  .container {
    display: flex;
    justify-content: space-between;
    margin-bottom: 20px;
  }
}

.gray-card-title {
  color: rgb(177, 175, 175); /* 您可以自定义这个颜色 */
}
.tr-card-title__header {
  border-left: 10px solid #409eff;
  /* margin-bottom: 20px; */
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
}

.table {
  margin-left: 20px;
  width: 680px;
}
.top-container {
  margin-bottom: 20px;
}
.bottom-container {
  display: flex;
  overflow: auto;
  height: 500px;
  .treeBox {
    padding: 10px;
    height: 100%;
    overflow: auto;
    width: 250px;
    border: 1px solid #eee;
  }
}
/* .bottomclass {
  .card-title {
    .card-title-start {
      span {
        cursor: pointer;
      }
    }
  }
} */
.modules {
  padding-bottom: 20px;
}
.maincontent > div {
  padding: 16px 30px 0px;
  box-sizing: border-box;
  background: #fff;
}
.el-tabs__nav-wrap::after {
  background-color: transparent;
}
.menu {
  flex-grow: 1;
}

.buttons {
  display: flex;
  margin-top: -10px;
  align-items: center;
}

.bottomclass .el-checkbox__label {
  vertical-align: middle;
}
.el-icon-edit,
.el-checkbox {
  margin-left: 10px;
}
</style>
<style lang="scss" scoped>
.cursorPointer {
  input {
    cursor: default;
  }
}
::v-deep .el-dialog {
  margin-top: 10vh !important;
}
</style>
<style scoped lang="scss">
/* 原有 .treeBox 样式保留，补充下面的新样式 */
.treeBox {
  margin-top: 10px;
  margin-right: 10px;
  height: 390px; /* 原高度不变，作为整个树区域的总高度 */
  overflow: hidden; /* 隐藏内部溢出，避免出现外层滚动条 */
  padding: 10px;
  width: 250px;
  border: 1px solid #eee;
}

/* 搜索框固定容器：吸顶在 .treeBox 顶部 */
.tree-header {
  position: sticky;
  top: 0; /* 距离顶部0距离，固定在头部 */
  z-index: 1; /* 确保搜索框在树节点上方，不被遮挡 */
  background: #fff; /* 背景色覆盖树节点，避免透底 */
  margin-bottom: 8px; /* 和树之间留一点间距 */
}

/* 树的滚动容器：高度 = 总高度 - 搜索框高度 - 间距，只内部滚动 */
.tree-scroll {
  height: calc(100% - 40px); /* 40px 是搜索框+间距的大概高度，可根据实际调整 */
  overflow-y: auto; /* 只显示垂直滚动条，水平滚动隐藏 */
}

/* 可选：优化搜索框样式，让它和树宽度匹配 */
.tree-header .el-input {
  width: 100%;
}
</style>
