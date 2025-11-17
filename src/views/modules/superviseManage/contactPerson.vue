<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <card-title-new title="督办联络人管理">
    <div class="contactBox">
      <div class="leftBox">
        <div class="leftTop">
          <div class="treeBox">
            <el-input v-model="searchData" v-input-trim placeholder="请输入需要查询的组织名称" clearable></el-input>
            <el-tree
              ref="orgTreeRef"
              :data="orgTreeOps.data"
              :highlight-current="true"
              :expand-on-click-node="false"
              :filter-node-method="filterNode"
              node-key="id"
              lazy
              :load="loadNode"
              accordion
              :props="orgTreeOps.props"
              @node-click="handleNodeClick"
            />
          </div>
        </div>
      </div>
      <div class="mainBox">
        <template v-if="currentOrgData">
          <div class="box-top">
            <el-button type="primary" @click="showContactPerson">添加督办联络人</el-button>
            <tr-user-choice-dialog ref="tr-user-choice-dialog" @confirm="handleConfirm"></tr-user-choice-dialog>
          </div>
          <tr-table
            ref="netDesignTable"
            :table="netDesignTableOps"
            :columns="netDesignTableOps.columns"
            :data="netDesignTableOps.data"
            :page-num="netDesignTableOps.pageNum"
            :max-height="netDesignTableOps.maxHeight"
            :page-size="netDesignTableOps.pageSize"
            :total="netDesignTableOps.total"
            :row-buttons="netDesignTableOps.rowButtons"
            show-pagination
            @size-change="sizeChange"
            @current-change="pageChange"
          >
          </tr-table>
        </template>
        <template v-if="!currentOrgData">
          <el-empty description="请先选择组织"></el-empty>
        </template>
      </div>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
import TrUserChoiceDialog from '@jxcc/tr-plugin-base-platform/src/user/TrUserChoiceDialog.vue'

export default {
  name: 'main-page',
  components: {
    CardTitleNew,
    TrUserChoiceDialog
  },
  data() {
    return {
      formData: {
        toUser: []
      },
      searchData: '',
      point3: require('@/assets/images/point3.png'),
      orgTreeOps: {
        data: [],
        props: {
          label: 'snameL2',
          children: 'children'
        }
      },
      netDesignTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '姓名',
            prop: 'userName',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '登陆账号',
            prop: 'userNo',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '单位',
            prop: 'unitName',
            align: 'center',
            minWidth: '100',
            value: row => {
              return this.orgname
            }
          }
        ],
        rowButtons: [
          {
            name: '删除',
            func: row => {
              this.delOrg(row)
            }
          }
        ],
        data: [],
        rowButtonsConfig: {
          width: 100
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
            label: '用户名',
            prop: 'username',
            bind: {
              placeholder: '请输入用户名',
              clearable: true
            }
          },
          {
            label: '姓名',
            prop: 'name',
            bind: {
              placeholder: '请输入姓名',
              clearable: true
            }
          },
          {
            label: '是否启用',
            prop: 'enabled',
            type: 'select',
            listTypeName: 'enabled',
            bind: {
              placeholder: '是否启用',
              clearable: true
            }
          }
        ]
      },
      currentOrgId: this.$store.state.user.buss_organ_id,
      currentOrgName: '',
      currentOrgData: ''
    }
  },
  methods: {
    filterNode(value, data) {
      if (!value) return true
      return data.snameL2.indexOf(value) !== -1
    },
    loadNode(node, resolve) {
      const obj = { ext1SplitList: ['inspect_manage'] }
      this.$commonPost('auth', 'roleOriginList', obj).then(resp => {
        if (resp.code == 200 && resp.result) {
          this.managerList = resp.result.map(item => item.orgId)
        } else {
          this.$message.error('获取系统管理员失败')
        }
        if (node.level === 0) {
          let obj
          if (typeof this.managerList === 'object') {
            if (this.managerList.length === 0) {
              obj = { id_bus: this.$store.state.user.buss_organ_id, pageSize: 1000, orderByNumber: 1 }
            } else {
              obj = { id_bus: this.managerList.join(','), pageSize: 1000, orderByNumber: 1 }
            }
            // make copy
          } else {
            obj = {
              id: this.managerList,
              pageSize: 1000
            }
          }
          this.$commonGet('base', 'organizationPageList', obj).then(res => {
            if (res.code === 200) {
              return resolve(res.result.records)
            } else {
              return resolve([])
            }
          })
        } else if (node.level > 0) {
          const obj = { sparentid: node.data.id, pageSize: 1000, orderByNumber: 1 }
          this.$commonGet('base', 'organizationPageList', obj).then(res => {
            if (res.code === 200) {
              return resolve(res.result.records)
            } else {
              return resolve([])
            }
          })
        }
      })
    },
    async handleNodeClick(node) {
      this.currentOrgId = node.id
      this.currentOrgName = node.snameL2
      this.currentOrgData = node
      this.orgId = node.id
      this.orgname = node.snameL2
      this.loadAdminData()
    },
    getAdminParams(refresh) {
      const { pageNum, pageSize } = this.netDesignTableOps
      return {
        pageNum: refresh ? 1 : pageNum,
        currentPage: refresh ? 1 : pageNum,
        pageSize
      }
    },
    loadAdminData(refresh) {
      const params = this.getAdminParams(refresh)
      console.log('params= ', params)
      this.$commonGet('superviseManage', 'pageQuery', {
        ...params,
        ownerOrgId: this.orgId
      }).then(res => {
        if (res.code === 200) {
          // console.log('orgname= ', this.orgname)
          this.netDesignTableOps.data = res.result ? res.result.rows : []
          this.netDesignTableOps.total = res.result ? res.result.total : 0
        }
      })
    },
    pageChange(e) {
      this.netDesignTableOps.pageNum = e
      this.loadAdminData()
    },
    sizeChange(e) {
      this.netDesignTableOps.pageSize = e
      this.loadAdminData()
    },
    delOrg(row) {
      this.$confirm('请确认是否删除!', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('superviseManage', 'deleteContactPerson', { id: row.id }).then(res => {
          if (res.code === 200) {
            this.$message.success(res.message ? res.message : '操作成功')
            this.loadAdminData()
          } else {
            this.$message.warning(res.message)
          }
        })
      })
    },
    showContactPerson() {
      this.$refs['tr-user-choice-dialog'].open(this.selectedUsers)
    },
    handleConfirm({ nodes }) {
      debugger
      const userIdList = nodes.map(item => {
        return item.id
      })
      const params = {
        ownerOrgId: this.orgId,
        userIdList
      }
      this.$commonPost('superviseManage', 'saveData', params).then(res => {
        if (res.code === 200) {
          debugger
          this.loadAdminData(true)
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.contactBox {
  display: flex;
  height: 100%;
  padding: 20px 10px;
  .leftBox {
    width: 220px;
    display: flex;
    flex-direction: column;
    margin-right: 20px;
    .leftTop {
      padding: 10px;
      height: 100%;
      border: 1px solid #eee;
      .treeBox {
        overflow: auto;
        height: calc(100% - 30px);
      }
    }
  }
  .container .tr-table {
    width: 950px;
  }
  .mainBox {
    width: calc(100% - 230px);
    .box-top {
      display: flex;
      align-content: center;
      justify-content: space-between;
      .el-input {
        width: auto;
      }
    }
  }
}
</style>
