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
            lazy
            :load="loadNode"
            accordion
            :props="orgTreeOps.props"
            @node-click="handleNodeClick"
          >
          </el-tree>
        </div>
      </div>
    </div>
    <div class="mainBox">
      <tr-search-form
        :form-items="searchFormOps.formItems"
        :list-types="searchFormOps.listTypes"
        :data="searchFormOps.data"
        @reset="handleResetClick"
        @search="handleSearchClick"
      />
      <tr-table
        ref="userManageTable"
        :table="userManageTableOps.table"
        :columns="userManageTableOps.columns"
        :data="userManageTableOps.data"
        :page-num="userManageTableOps.pageNum"
        :top-buttons="userManageTableOps.topButtons"
        :max-height="userManageTableOps.maxHeight"
        :page-size="userManageTableOps.pageSize"
        :total="userManageTableOps.total"
        :row-buttons="userManageTableOps.rowButtons"
        show-pagination
        @size-change="handlePageSizeChange"
        @current-change="handlePageNumChange"
        @selection-change="selectionItem"
      >
      </tr-table>
    </div>
    <user-message ref="userManageDialog"></user-message>
    <role-assign ref="RoleAssignDialog" :user="userManageTableOps.data"></role-assign>
    <select-range-set ref="selectRangeDialog"></select-range-set>
  </div>
</template>
<config>
{
"title": "用户管理"
}
</config>
<script>
import { getDictionaryListFromType } from '@/utils'
import RoleAssign from './roleAssign.vue'
import userMessage from './userMessage.vue'
import selectRangeSet from './selectRangeSet.vue'

export default {
  name: 'index',
  components: {
    RoleAssign,
    userMessage,
    selectRangeSet
  },
  data() {
    return {
      userManageTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        table: {
          rowButtonsConfig: {
            label: '操作栏',
            width: 280 // minWidth/width
          }
        },
        columns: [
          {
            label: '用户姓名',
            prop: 'name',
            align: 'center',
            render: (text, row) => {
              return (
                <div
                  class="nameCell"
                  onClick={() => {
                    this.$refs.userManageDialog.open(row, 'show')
                  }}
                >
                  {text}
                </div>
              )
            }
          },
          {
            label: '登录账号',
            prop: 'username',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '所属组织',
            prop: 'deptName',
            align: 'center',
            minWidth: '180'
          },
          {
            label: '职位',
            prop: 'allDeptId',
            align: 'center',
            minWidth: '120',
            render: (text, row) => {
              return <div>{text && Array.isArray(text) && text.length > 0 ? text.map(i => i.positionName).join('|') : ''}</div>
            }
          },
          {
            label: '状态',
            prop: 'enabled',
            align: 'center',
            minWidth: '80',
            render: (text, row) => {
              return <div>{text ? '有效' : '无效'}</div>
            }
          }
          // {
          //   label: '启用',
          //   prop: 'state',
          //   align: 'center',
          //   minWidth: '160',
          //   render: (text, row) => {
          //     return text === 'enable' ? (
          //       <span onClick={event => this.enableNet(event, row)}>{<el-checkbox checked />}</span>
          //     ) : (
          //       <span onClick={event => this.enableNet(event, row)}>{<el-checkbox checked disabled />}</span>
          //     )
          //   }
          // },
          // {
          //   label: '主门户',
          //   prop: 'isMain',
          //   align: 'center',
          //   minWidth: '160',
          //   render: (text, row) => {
          //     return (
          //       <span onClick={event => this.setMainNet(event, row)}>
          //         {text === 1 ? <el-checkbox checked /> : <el-checkbox checked disabled />}
          //       </span>
          //     )
          //   }
          // }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.$refs.userManageDialog.open(row, 'edit')
            }
          },
          {
            name: '角色赋权',
            func: row => {
              this.$refs.RoleAssignDialog.open(row)
            }
            // disabled: row => {
            //   return this.manageDisabled
            // }
          },
          {
            name: '选人范围授权',
            func: row => {
              this.$refs.selectRangeDialog.open(row)
            }
            // disabled: row => {
            //   return this.manageDisabled
            // }
          }
          // {
          //   name: '重置密码',
          //   func: row => {
          //     this.$confirm('是否重置用户密码?', '提示', {
          //       confirmButtonText: '确定',
          //       cancelButtonText: '取消',
          //       type: 'warning'
          //     }).then(() => {
          //       this.$commonPost('auth', 'resetPassword', { id: row.id }).then(res => {
          //         if (res.code === 200) {
          //           this.$message.success('重置成功')
          //         } else {
          //           this.$message.error('重置失败')
          //         }
          //       })
          //     })
          //   }
          // }
        ],
        data: [],
        // firstColumn: {
        //   type: 'selection',
        //   width: '80',
        //   label: '',
        //   fixed: true
        // },
        rowButtonsConfig: {
          width: 280
        }
      },
      searchFormOps: {
        data: {},
        listTypes: {
          stateList: [
            {
              label: '有效',
              value: true
            },
            {
              label: '无效',
              value: false
            }
          ]
        },
        formItems: [
          {
            label: '用户姓名',
            prop: 'name',
            type: 'input'
          },
          {
            label: '状态',
            prop: 'enabled',
            type: 'select',
            listTypeName: 'stateList'
          },
          {
            label: '登录账号',
            prop: 'username',
            type: 'input'
          }
        ]
      },
      seachData: '',
      rootNode: null,
      orgTreeOps: {
        data: [],
        props: {
          label: 'snameL2',
          children: 'children'
        }
      },
      selectItem: {}
    }
  },
  watch: {
    seachData(val) {
      this.$refs.orgTreeRef.filter(val)
    },
    'orgTreeOps.data': {
      handler(newVal, oldVal) {
        // if ((!oldVal || oldVal.length === 0) && newVal.length) {
        //   this.rootNode = this.newVal[0]
        //   console.log('根节点:', this.rootNode)
        // }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {},
  methods: {
    getList(refresh) {
      const params = this.getQueryParams(refresh)
      for (const key in params) {
        if (params[key] === '' || params[key] === null || params[key] === undefined) {
          delete params[key]
        }
      }
      this.$commonGet('auth', 'userPage', params).then(res => {
        if (res.code === 200) {
          this.userManageTableOps.data = res?.result?.records ?? []
          // this.userManageTableOps.data = JSON.parse(JSON.stringify(res?.result?.records ?? []))
          this.userManageTableOps.total = res?.result?.total ?? 0
        } else {
          this.userManageTableOps.data = []
          this.userManageTableOps.total = 0
        }
      })
    },
    // 搜索框
    handleResetClick() {
      // this.seachData = ''
      // orgTreeOps.data = []
      this.searchFormOps.data = {}
      this.$refs.orgTreeRef.setCurrentKey(this.rootNode.id)
      console.log(this.$refs.orgTreeRef.getCurrentNode())
      // this.$refs.orgTreeRef.getNode(this.$refs.orgTreeRef.getCurrentKey)setCurrentNode()
      this.currentOrgId = this.rootNode.id
      this.currentOrgName = this.rootNode.snameL2
      this.seachData = ''
      this.userManageTableOps.pageNum = 1
      this.getList(true)
    },
    handleSearchClick() {
      this.userManageTableOps.pageNum = 1
      this.getList(true)
    },
    handlePageSizeChange(curPageSize) {
      this.userManageTableOps.pageSize = curPageSize
      this.getList()
    },
    handlePageNumChange(curPageNum) {
      this.userManageTableOps.pageNum = curPageNum
      this.getList()
    },
    selectionItem(data) {
      this.selectItem = data
    },
    filterNode(value, data) {
      if (!value) return true
      return data.snameL2.indexOf(value) !== -1
    },
    handleNodeClick(node) {
      this.currentOrgId = node.id
      this.currentOrgName = node.snameL2
      // console.log(node)
      this.getList(true)
    },
    loadNode(node, resolve) {
      if (node.level === 0) {
        const obj = { ext1SplitList: ['permission_manage'] }
        this.$commonPost('auth', 'roleOriginList', obj).then(res => {
          // console.log(res)
          if (res.code === 200) {
            if (res.result && Array.isArray(res.result) && res.result.length > 0) {
              this.rootNode = res.result[0]
              this.currentOrgId = res.result[0].orgId
              this.currentOrgName = res.result[0].orgName
              // console.log(node)
              this.getList(true)
            }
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
        const obj = { sparentid: node.data.id, currentPage: 1, pageSize: 10000, sysCode: 'oaGateway' }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          // console.log(node.level, res)
          if (res.code === 200) {
            const data = (res?.result?.records ?? []).sort((a, b) => {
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
            return resolve(data)
          } else {
            return resolve([])
          }
        })
      }
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.userManageTableOps
      const { name, enabled, username } = this.searchFormOps.data
      return {
        strid: this.currentOrgId,
        // name: this.currentOrgName,
        sysCode: 'oaGateway',
        pageNum: refresh ? 1 : pageNum,
        currentPage: refresh ? 1 : pageNum,
        pageSize,
        name,
        enabled,
        username
      }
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
      .partyMember {
      }
    }
  }
  .nameCell {
    color: #409eff;
    cursor: pointer;
  }
}
</style>
