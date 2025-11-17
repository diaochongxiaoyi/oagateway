<template>
  <div>
    <el-dialog title="选择组织" :visible.sync="dialogVisible" width="35%" @close="close()">
      <div class="table-page">
        <div class="treeBox">
          <div class="top-text">
            <span>请勾选授权组织</span>
            <span style="color: #1890ff; cursor: pointer" @click="getRecord()">授权记录</span>
          </div>
          <el-input v-model="seachData" v-input-trim placeholder="请输入需要查询的组织名称" clearable></el-input>
          <el-tree
            ref="roleTreeRef"
            :data="orgTreeOps.data"
            :highlight-current="true"
            node-key="id"
            :filter-node-method="filterNode"
            :expand-on-click-node="false"
            lazy
            :load="loadNode"
            accordion
            show-checkbox
            :props="orgTreeOps.props"
            :default-checked-keys="defaultList"
            @check-change="checkChange"
            @node-click="handleNodeClick"
          >
          </el-tree>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="close()">取 消</el-button>
        <el-button type="primary" @click="submit">提 交</el-button>
      </span>
    </el-dialog>
    <el-dialog title="授权记录" :visible.sync="recordsDialogVisible" width="50%" @close="recordsDialogVisible = false">
      <tr-table
        ref="userManageTable"
        :table="recordTableOps.table"
        :columns="recordTableOps.columns"
        :data="recordTableOps.table.data"
        :page-num="recordTableOps.table.pageNum"
        :page-size="recordTableOps.table.pageSize"
        :total="recordTableOps.table.total"
        show-pagination
        @size-change="handlePageSizeChange"
        @current-change="handlePageNumChange"
      >
      </tr-table>
    </el-dialog>
  </div>
</template>
<config>
    {
    "title": "分配角色"
    }
    </config>
<script>
export default {
  name: 'index',
  data() {
    return {
      user: {},
      sysid: null,
      dialogVisible: false,
      recordsDialogVisible: false,
      seachData: '',
      orgTreeOps: {
        data: [],
        props: {
          label: 'snameL2',
          children: 'children'
        }
      },
      selectItem: {},
      defaultList: [],
      defaultOrganList: [],
      flatIds: [],
      saveid: null,
      treeData: [],
      checked: [],
      checkedHalf: [],
      recordTableOps: {
        table: {
          total: 10,
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        columns: [
          {
            label: '授权时间',
            prop: 'authorizeTime',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '授权人',
            prop: 'authorizerName',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '授权组织',
            prop: 'organNames',
            align: 'center',
            minWidth: '180'
          }
        ]
      },
      firstNode: null
    }
  },
  watch: {
    seachData(val) {
      this.$refs.roleTreeRef.filter(val.replace(/\s+/g, ''))
    }
  },
  created() {
    // 加载已勾选节点
    this.getdefaultKey()
    // this.$commonGet('auth', 'getSysId', { sysCode: 'oaGateway' }).then(res => {
    //   if (res.code === 200) {
    //     this.sysid = res?.result?.id ?? null
    //   }
    // })
  },
  methods: {
    checkChange(e, check) {
      if (!check) {
        this.defaultList.map((item, index) => {
          if (item === Number(e.id)) {
            this.defaultList.splice(index, 1)
          }
        })
      }
    },
    async open(val) {
      this.seachData = ''
      this.dialogVisible = true
      this.user = val
      // 加载已勾选节点
      this.getdefaultKey()
      this.$nextTick(() => {
        if (this.firstNode) this.updateTreeNodes(this.firstNode.childNodes, this.flatIds, this.defaultList)
      })
    },
    close() {
      this.$refs.roleTreeRef.setCheckedKeys([])
      this.defaultList = []
      this.flatIds = []
      this.defaultOrganList = []
      this.saveid = null
      this.dialogVisible = false
      // this.$confirm('确认取消？')
      //   .then(_ => {
      //     this.dialogVisible = false
      //   })
      //   .catch(_ => {})
    },
    // 搜索框
    filterNode(value, data) {
      if (!value) return true
      return data.snameL2.indexOf(value) !== -1
    },
    handleNodeClick(node) {
      console.log(node)
      this.currentOrgId = node.id
      this.currentOrgName = node.snameL2
      // console.log(node)
    },
    getdefaultKey() {
      if (this.user && this.user.id) {
        const params = { userId: this.user.id }
        return this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          console.log(res)
          if (res.code === 200) {
            this.defaultList = res?.result?.organIdList ?? []
            this.defaultOrganList = res?.result?.organList ?? []
            if (this.defaultOrganList.length > 0) this.flattenTree(this.defaultOrganList)
            else this.flatIds = []
            this.saveid = res?.result?.id ?? null
          } else {
            this.defaultList = []
            this.flatIds = []
            this.defaultOrganList = []
            this.saveid = null
          }
        })
      }
    },
    setTreeItem(data, id, children) {
      data.map(item => {
        if (item.id == id) {
          item.children = children
          return item
        } else {
          if (item.children) {
            return this.setTreeItem(item.children, id, children)
          } else {
            return null
          }
        }
      })
    },
    loadNode(node, resolve) {
      // 直接重江铜集团起始
      if (node.level === 0) {
        const obj = { id: 1, currentPage: 1, pageSize: 10000, sysCode: 'oaGateway' }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          console.log(res)
          if (res.code === 200) {
            this.treeData = res?.result?.records ?? []
            console.log(node)
            this.firstNode = node
            this.$nextTick(() => {
              if (this.firstNode) this.updateTreeNodes(this.firstNode.childNodes, this.flatIds, this.defaultList)
            })
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, currentPage: 1, pageSize: 10000, sysCode: 'oaGateway' }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          console.log(res)
          if (res.code === 200) {
            if (res.result.records) {
              const parentNode = this.setTreeItem(this.treeData, node.data.id, res.result.records)
              this.$nextTick(() => {
                if (this.firstNode) this.updateTreeNodes(this.firstNode.childNodes, this.flatIds, this.defaultList)
              })
              //重定义defaultList刷新勾选
              this.defaultList = [...this.defaultList]
            }
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      }
    },
    getOrgList() {
      this.checked = this.$refs.roleTreeRef.getCheckedKeys()
      this.checkedHalf = this.$refs.roleTreeRef.getHalfCheckedKeys()
      return this.callbackOrgList(this.treeData)
    },
    callbackOrgList(tree) {
      const getTree = tree.filter(i => {
        return (
          (this.checked && this.checked.length && this.checked.includes(i.id)) ||
          (this.checkedHalf && this.checkedHalf.length && this.checkedHalf.includes(i.id) && this.hasCheckedDescendant(i))
        )
      })
      // console.log(getTree)
      return getTree.map(i => {
        if (i.children) i.children = this.callbackOrgList(i.children)
        return i
      })
    },
    flattenTree(nodeList) {
      nodeList.forEach(node => {
        this.flatIds.push(node.id)
        if (node.children && node.children.length) {
          this.flattenTree(node.children)
        }
      })
    },
    //初始化树的勾选
    updateTreeNodes(tree, flatIds, defaultList) {
      tree.forEach(node => {
        if (!node.checked) {
          // 检查当前节点ID是否在defaultList内
          if (defaultList.includes(node.data.id)) {
            // node.checked = true
            this.$nextTick(() => {})
          }
          // 检查当前节点ID是否在flatIds内
          else if (flatIds.includes(node.data.id)) {
            node.indeterminate = true
            // 如果节点有子节点，则递归调用此函数
            if (node.childNodes && node.childNodes.length > 0) {
              this.updateTreeNodes(node.childNodes, flatIds, defaultList)
            }
          }
        }
      })
    },
    // 检查是否有全选的子孙节点
    hasCheckedDescendant(node) {
      let hasChecked = false
      if (node.children && node.children.length) {
        node.children.forEach(child => {
          if (this.checked.includes(child.id) || this.hasCheckedDescendant(child)) {
            hasChecked = true
          }
        })
      }
      return hasChecked
    },
    submit() {
      if (this.user && this.user.id) {
        const params = {
          id: this.saveid,
          organIds: this.$refs.roleTreeRef.getCheckedKeys().join(','),
          organList: this.getOrgList(),
          userId: this.user.id
        }
        console.log('submit选人授权范围', params)
        this.$commonPost('auth', 'saveUserChooserRangeOrgan', params).then(res => {
          if (res.code === 200) {
            this.$message.success('选人范围授权成功')
            this.getdefaultKey()
          } else {
            this.$message.warning('选人范围授权失败')
          }
        })
      } else {
        this.$message.warning('未获取授权人信息，授权失败')
      }
      this.dialogVisible = false
    },
    handlePageSizeChange(curPageSize) {
      this.recordTableOps.table.pageSize = curPageSize
      this.getRecord()
    },
    handlePageNumChange(curPageNum) {
      this.recordTableOps.table.pageNum = curPageNum
      this.getRecord()
    },
    getRecord(refresh) {
      this.recordsDialogVisible = true
      const params = this.getQueryParams(refresh)
      this.$commonGet('auth', 'pageUserChooserRangeOrganLog', params).then(res => {
        if (res.code === 200) {
          this.recordTableOps.table.data = res.result.rows
          this.recordTableOps.table.total = res.result.total
        }
      })
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.recordTableOps.table
      return {
        pageNum: refresh ? 1 : pageNum,
        currentPage: refresh ? 1 : pageNum,
        pageSize,
        userId: this.user.id
      }
    }
  }
}
</script>

<style scoped lang="scss">
.el-dialog {
  height: 60%;
  .el-dialog__body {
    overflow-y: auto;
    height: 80%;
  }
}
.table-page {
  display: flex;
  height: 100%;
  .treeBox {
    width: 80%;
    height: 500px;
    overflow: auto;
    margin: 0 auto;
    .top-text {
      padding-bottom: 10px;
      display: flex;
      justify-content: space-between;
      position: sticky;
      top: 0;
      background: white;
      z-index: 10;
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
}
</style>
