<template>
  <div>
    <el-dialog title="分配角色" :visible.sync="dialogVisible" width="50%" @close="close()">
      <div class="table-page">
        <div class="leftBox">
          <div style="margin-bottom: 10px">组织架构</div>
          <div class="leftTop">
            <div class="treeBox">
              <el-input v-model="seachData" placeholder="请输入需要查询的组织名称" clearable></el-input>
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
                :props="orgTreeOps.props"
                @node-click="handleNodeClick"
              >
              </el-tree>
            </div>
          </div>
        </div>
        <div class="mainBox">
          <div style="display: flex; margin-bottom: 10px">
            <span style="flex: 56">可选角色：</span><span style="flex: 44">已选角色:</span>
          </div>
          <div class="baseTransferHeight">
            <base-transfer-role
              :left-props="leftPorps"
              :right-props="rightPorps"
              :left-data="leftData"
              :right-data="rightData"
              :multiple="true"
              @getDatas="getDatas"
              @add="addRole"
              @remove="removeRole"
            />
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="close()">取 消</el-button>
        <el-button type="primary" @click="save">提 交</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<config>
  {
  "title": "分配角色"
  }
  </config>
<script>
import BaseTransferRole from '@/components/BaseTransferRole.vue'
export default {
  name: 'index',
  components: {
    BaseTransferRole
  },
  data() {
    return {
      user: {},
      sysid: null,
      dialogVisible: false,
      seachData: '',
      orgTreeOps: {
        data: [],
        props: {
          label: 'snameL2',
          children: 'children'
        }
      },
      selectItem: {},
      leftPorps: { key: 'id', label: 'description', children: 'children' },
      rightPorps: { key: 'id', label: 'description', children: 'children' },
      leftData: [],
      rightData: [],
      rightKey: [],
      currentOrgId: null,
      currentOrgName: null,
      rootNode: null,
      AllData: []
    }
  },
  watch: {
    seachData(val) {
      this.$refs.roleTreeRef.filter(val)
    }
  },
  created() {
    this.$commonGet('auth', 'getSysId', { sysCode: 'oaGateway' }).then(res => {
      if (res.code === 200) {
        this.sysid = res?.result?.id ?? null
      }
    })
  },
  methods: {
    async open(val) {
      this.dialogVisible = true
      this.user = val
      this.leftData = []
      this.rightData = []
      this.rightKey = []
      this.AllData = []
      const params2 = {
        sysid: this.sysid,
        rltype: 'menuRole',
        organType: 'administrative_organ',
        pageSize: 1000,
        currentPage: 1
      }
      if (this.user && this.user.id) {
        // { id: this.user.id, ...params2 }
        const res = await this.$commonGet('auth', 'userrole2', { userId: this.user.id, sysId: this.sysid })
        if (res.code === 200) {
          this.AllData = res?.result?.records ?? []
          this.AllData = this.AllData.map(i => {
            return { ...i, id: i.roleId, description: i.roleName, groupType: i.organid }
          })
        }
      }
      if (this.currentOrgId) this.getData(this.currentOrgId)
    },
    close() {
      this.dialogVisible = false
      this.leftData = []
      this.rightData = []
      this.rightKey = []
      this.AllData = []
    },
    getDatas(dataObj) {
      // console.log('dataObj', dataObj)
      this.rightData = dataObj.newDatas
      this.rightKey = dataObj.newKeys
    },
    async getData(id) {
      const params = {
        sysid: this.sysid,
        rltype: 'menuRole',
        pageNum: 1,
        pageSize: 1000,
        currentPage: 1,
        groupType: id,
        enabled: true
      }
      const params2 = {
        sysid: this.sysid,
        rltype: 'menuRole',
        organType: 'administrative_organ',
        pageSize: 1000,
        currentPage: 1,
        bussorganid: id
        // bussorganid: 4640
      }
      if (this.user && this.user.id) {
        const res = await this.$commonGet('auth', 'userrole2', { userId: this.user.id, sysId: this.sysid, orgId: id })
        if (res.code === 200) {
          this.rightData = res?.result?.records ?? []
          this.rightData = this.rightData.map(i => {
            return { ...i, id: i.roleId, description: i.roleName }
          })
          // this.rightData = this.rightData.filter(i => {
          //   return this.AllData.find(index => index.id === i.id)
          // })
          // this.AllData.forEach(i => {
          //   if (i.groupType == id && !this.rightData.find(index => index.id === i.id)) this.rightData.push(i)
          // })
        } else {
          this.rightData = []
        }
      }
      const res = await this.$commonGet('auth', 'list', params)
      if (res.code === 200) {
        console.log(res)
        this.leftData = res?.result?.records ?? []
      } else {
        this.leftData = []
      }
    },
    save() {
      if (!this.currentOrgId) {
        this.$message.warning('未选择组织架构')
        return
      }
      this.dialogVisible = false
      const sysUserRoleList = this.rightData.map(i => {
        return {
          roleId: i.id
        }
      })
      // const sysUserRoleList = this.AllData.map(i => {
      //   return {
      //     roleId: i.id,
      //     // eslint-disable-next-line no-undef
      //     organid: Number(i.groupType) || i.bussorganid || i.organid
      //   }
      // })
      const data = {
        userId: this.user.id,
        sysUserRoleList: sysUserRoleList,
        orgId: this.currentOrgId
      }
      // if (Array.isArray(sysUserRoleList) && sysUserRoleList.length) data.sysUserRoleList = sysUserRoleList
      console.log(data)
      this.$commonPost('auth', 'saveUserRole', data, { encrypt: true }).then(res => {
        if (res.code === 200) {
          debugger
          this.$message.success('保存成功')
        } else {
          this.$message.warning('保存失败')
        }
        this.leftData = []
        this.rightData = []
        this.rightKey = []
        this.AllData = []
      })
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
      this.getData(node.id)
    },
    loadNode(node, resolve) {
      if (node.level === 0) {
        const obj = { id: this.$store.state.user.buss_organ_id, sysCode: 'oaGateway' }
        this.$commonGet('auth', 'getOrgListLeaf', obj).then(res => {
          if (res.code === 200) {
            if (res.result && Array.isArray(res.result) && res.result.length > 0) {
              const filterRes = res.result.filter(i => i.haveChildren == 1)
              if (Array.isArray(filterRes) && filterRes.length > 0) {
                this.rootNode = filterRes[0]
                this.currentOrgId = filterRes[0].id
                this.currentOrgName = filterRes[0].snameL2
                this.$nextTick(() => {
                  this.$refs.roleTreeRef.setCurrentKey(this.rootNode.id)
                })
                this.getData(this.currentOrgId)
              }
              return resolve(filterRes)
            } else {
              return resolve([])
            }
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, sysCode: 'oaGateway' }
        this.$commonGet('auth', 'getOrgListLeaf', obj).then(res => {
          console.log(res)
          if (res.code === 200) {
            if (res.result && Array.isArray(res.result) && res.result.length > 0) {
              return resolve(res.result)
            } else return resolve([])
          } else {
            return resolve([])
          }
        })
      }
    },
    addRole(val) {
      console.log('add', val)
      if (Array.isArray(val) && val.length > 0) {
        val.forEach(i => {
          if (!this.AllData.find(index => index.id === i.id)) this.AllData.push(i)
        })
      }
    },
    removeRole(val) {
      console.log('remove', val)
      if (Array.isArray(val) && val.length > 0 && this.AllData.length > 0) {
        this.AllData = this.AllData.filter(i => {
          return !val.find(index => index.id === i.id)
        })
      }
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.userManageTableOps
      const { name, enabled } = this.searchFormOps.data
      return {
        strid: this.currentOrgId,
        // name: this.currentOrgName,
        sysCode: 'oaGateway',
        pageNum: refresh ? 1 : pageNum,
        currentPage: refresh ? 1 : pageNum,
        pageSize,
        name,
        enabled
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
  .leftBox {
    width: 220px;
    height: 500px;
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
    .baseTransferHeight {
      height: 95%;
    }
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
