<template>
  <div class="table-page">
    <div class="leftBox">
      <div class="leftTop">
        <div class="treeBox">
          <el-input v-model="seachData" v-input-trim placeholder="请输入需要查询的组织名称" clearable></el-input>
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
          <el-button
            type="primary"
            @click="
              addOrg()
              addDialogOption.searchFormOps.data = {}
            "
            >添加管理员</el-button
          >
          <!--          <el-dialog-->
          <!--            show-close-->
          <!--            :close-on-click-modal="false"-->
          <!--            :title="addDialogOption.addDialogtitle"-->
          <!--            :visible.sync="addDialogOption.addDialogVisible"-->
          <!--            :width="addDialogOption.addDialogWidth"-->
          <!--          >-->
          <!--            <div class="container">-->
          <!--              <div class="search">-->
          <!--                <tr-search-form-->
          <!--                  :form-items="addDialogOption.searchFormOps.formItems"-->
          <!--                  :data="addDialogOption.searchFormOps.data"-->
          <!--                  :list-types="addDialogOption.searchFormOps.listTypes"-->
          <!--                  @reset="formResetClick"-->
          <!--                  @search="formSearchClick"-->
          <!--                />-->
          <!--              </div>-->
          <!--              <div class="table">-->
          <!--                <tr-table-->
          <!--                  :table="addDialogOption.tableOption.table"-->
          <!--                  :columns="addDialogOption.tableOption.columns"-->
          <!--                  :data="addDialogOption.tableOption.table.data"-->
          <!--                  :row-buttons="addDialogOption.tableOption.rowButtons"-->
          <!--                  :page-size="addDialogOption.tableOption.table.pageSize"-->
          <!--                  :page-num="addDialogOption.tableOption.table.pageNum"-->
          <!--                  :total="addDialogOption.tableOption.table.total"-->
          <!--                  show-pagination-->
          <!--                  @current-change="handlePageNumChange"-->
          <!--                  @size-change="handlePageSizeChange"-->
          <!--                ></tr-table>-->
          <!--              </div>-->
          <!--            </div>-->
          <!--          </el-dialog>-->
          <el-dialog
            show-close
            :close-on-click-modal="false"
            :title="addDialogOption.addDialogtitle"
            :visible.sync="addDialogOption.addDialogVisible"
            :width="addDialogOption.addDialogWidth"
          >
            <div class="dialogBox">
              <el-form ref="formName" label-position="right" label-width="120px" :rules="rules" :model="formData">
                <el-form-item label="管理组织" prop="manageOrg">
                  <el-input v-model="formData.manageOrg" style="width: 80%" maxlength="32" disabled></el-input>
                </el-form-item>
                <el-form-item label="管理员" prop="managePerson">
                  <tr-user-choice
                    :key="formData.id"
                    v-model="formData.managePerson"
                    :organization-select-root-node="true"
                    :hide-code-column="true"
                    class="approve-form__user-container"
                    btn-text="重新选择人员"
                    @change="manageChangePerson"
                  ></tr-user-choice>
                </el-form-item>
                <el-form-item label="管理模块" prop="manageModule">
                  <el-checkbox v-model="formData.moduleCheckAll" :indeterminate="formData.isIndeterminate" @change="handleCheckAllChange"
                    >全选</el-checkbox
                  >
                  <div style="margin: 15px 0"></div>
                  <el-checkbox-group v-model="formData.moduleChecks" @change="handleCheckedChange">
                    <el-checkbox v-for="item in formData.moduleChecksOption" :key="item.value" :label="item.value">{{
                      item.label
                    }}</el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </el-form>
            </div>
            <span slot="footer" class="dialog-footer">
              <el-button @click="addDialogOption.addDialogVisible = false">取 消</el-button>
              <el-button type="primary" @click="saveOrg">确 定</el-button>
            </span>
          </el-dialog>
          <el-input v-model="searchFormOps.data" v-input-trim placeholder="请输入名称进行筛选">
            <i slot="suffix" class="el-input__icon el-icon-search" @click="handleSearchClick()"></i>
          </el-input>
          <!-- <el-input placeholder="请输入名称进行筛选" :value="searchFormOps.data" clearable>
            <i slot="suffix-icon" class="el-icon-search" @click="handleSearchClick()"></i>
          </el-input> -->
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
        <h2 style="margin-top: 20px; margin-left: 40%">请先选择组织!</h2>
      </template>
    </div>
  </div>
</template>
<config>
{
"title": "管理员管理"
}
</config>
<script>
import listMixins from '@/mixins/list'
import { userBussOrganName } from '@jxcc/tr-plugin-api'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'index',
  mixins: [listMixins],
  data() {
    return {
      managerList: [],
      currentOrgId: this.$store.state.user.buss_organ_id,
      currentOrgName: '',
      currentOrgData: '',
      sysId: '',
      sysCode: 'oaGateway',
      userId: '',
      orgId: '',
      orgname: '',
      selectItem: [],
      seachData: '',
      orgTreeOps: {
        data: [],
        props: {
          label: 'snameL2',
          children: 'children'
        }
      },
      searchFormOps: {
        data: '',
        formItems: [
          {
            label: '',
            prop: 'name',
            bind: {
              placeholder: '请输入姓名进行筛选',
              clearable: true
            }
          }
        ]
      },
      netDesignTableOps: {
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
            label: '登陆账号',
            prop: 'username',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '管理组织',
            prop: 'orgname',
            align: 'center',
            minWidth: '100',
            value: row => {
              return this.orgname
            }
          },
          {
            label: '管理模块',
            prop: 'ext1',
            align: 'center',
            minWidth: '280',
            value: row => {
              const _map = []
              this.formData.moduleChecksOption.map(item => {
                // 以 value 为键，label 为值存入映射对象（覆盖重复项，若存在）
                _map[item.value] = item.label
              })

              const _row = row.ext1?.split(',')
              const ext1 = []
              _row?.forEach(item => {
                ext1.push(_map[item])
              })

              return ext1.join(',')
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.editOrgManage(row)
            }
          },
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
      addDialogOption: {
        isEdit: false,
        addDialogtitle: '添加管理员',
        addDialogVisible: false,
        addDialogWidth: '1000px',
        spanSize: 1,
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
        tableOption: {
          maxHeight: 500,
          table: {
            total: 10,
            data: [],
            pageNum: 1,
            pageSize: 10
          },
          rowButtons: [
            {
              name: '选择',
              func: row => {
                this.saveOrg(row)
              }
            }
          ],
          columns: [
            {
              label: 'id',
              prop: 'id',
              align: 'center',
              minWidth: 150
            },
            {
              label: '用户名',
              prop: 'username',
              align: 'center',
              minWidth: 150
            },
            {
              label: '姓名',
              prop: 'name',
              align: 'center',
              minWidth: 150
            },
            {
              label: '性别',
              prop: 'gender',
              align: 'center',
              minWidth: 100,
              value: row => {
                return ['', '男', '女'][row.gender]
              }
            },
            {
              label: '职位',
              prop: 'positionName',
              align: 'center',
              minWidth: 150
            },
            {
              label: '是否启用',
              prop: 'enabled',
              align: 'center',
              minWidth: 100,
              value: row => {
                return row.enabled ? '是' : '否'
              }
            }
          ]
        }
      },
      formData: {
        id: '',
        manageOrg: '',
        managePerson: '',
        managePersonCode: '',
        moduleCheckAll: false,
        moduleChecks: getDictionaryListFromType('admin_module').map(item => item.value),
        moduleChecksOption: getDictionaryListFromType('admin_module'),
        isIndeterminate: false
      },
      rules: {}
    }
  },
  watch: {
    seachData(val) {
      this.$refs.orgTreeRef.filter(val)
    }
  },
  created() {
    // this.getSysManager()
  },
  async activated() {
    this.loadData()
    userBussOrganName(this.$store.state.user.buss_organ_id).then(res => {
      this.currentOrgName = res.result[0].orgname
    })
  },
  methods: {
    handleCheckAllChange(val) {
      this.formData.moduleChecks = val ? this.formData.moduleChecksOption.map(item => item.value) : []
      this.formData.isIndeterminate = false
    },
    updateCheckAllStatus() {
      const checkedCount = this.formData.moduleChecks.length
      const checkedModuleCount = this.formData.moduleChecksOption.length
      this.formData.moduleCheckAll = checkedCount === checkedModuleCount
      this.formData.isIndeterminate = checkedCount > 0 && checkedCount < checkedModuleCount
    },
    handleCheckedChange(value) {
      const checkedCount = value.length
      const checkedModuleCount = this.formData.moduleChecksOption.map(item => item.value).length
      // 这里应改为 moduleCheckAll
      this.formData.moduleCheckAll = checkedCount === checkedModuleCount
      this.formData.isIndeterminate = checkedCount > 0 && checkedCount < checkedModuleCount
    },
    // 获取系统管理员orgId
    getSysManager() {
      this.$commonGet('base', 'getSysManager', { sysCode: 'oaGateway' }).then(resp => {
        if (resp.code == 200 && resp.result) {
          resp.result.forEach(item => {
            this.managerList.push(item.orgId)
          })
          console.log('managerList= ', this.managerList)
        } else {
          this.$message.error('获取系统管理员失败')
        }
      })
    },
    //数据初始化 获取系统列表和组织类型列表
    getSystemList() {
      return this.$commonGet('auth', 'getSysId', { sysCode: 'oaGateway' })
    },
    getAdminParams(refresh) {
      const { pageNum, pageSize } = this.netDesignTableOps
      const name = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        currentPage: refresh ? 1 : pageNum,
        pageSize,
        name
      }
    },
    //主表
    loadAdminData(refresh) {
      const params = this.getAdminParams(refresh)
      console.log('params= ', params)
      this.$commonGet('auth', 'pageQuery', {
        ...params,
        orgId: this.orgId,
        sysId: this.sysId
      }).then(res => {
        if (res.code === 200) {
          // console.log('orgname= ', this.orgname)
          this.netDesignTableOps.data = res.result ? res.result.records : []
          this.netDesignTableOps.total = res.result ? res.result.total : 0
        }
      })
    },
    manageChangePerson(val) {
      this.formData.managePersonCode = val.data[0].code
    },
    editOrgManage(row) {
      this.addDialogOption.isEdit = true
      this.addDialogOption.addDialogtitle = '编辑管理员'
      this.addDialogOption.addDialogVisible = true
      this.formData.manageOrg = this.currentOrgName
      this.formData.id = row.id
      this.formData.managePerson = row.userId
      this.formData.managePersonCode = row.username
      this.formData.moduleChecks = row.ext1 ? row.ext1.split(',') : []
      this.updateCheckAllStatus()
    },
    saveOrg(row) {
      // console.log('row= ', row)
      const saveModel = {
        userId: this.formData.managePerson,
        sysId: this.sysId,
        sysCode: this.sysCode,
        orgId: this.orgId,
        username: this.formData.managePersonCode,
        ext1: (this.formData.moduleChecks.filter(i => i) || []).join(',')
      }
      if (this.addDialogOption.isEdit) {
        saveModel.id = this.formData.id
      }
      const apiName = this.addDialogOption.isEdit ? 'updateOrg' : 'saveOrg'
      this.$commonPost('auth', apiName, saveModel).then(res => {
        if (res.code === 200) {
          this.loadAdminData()
          // this.netDesignTableOps.data = row
          // console.log('data= ', this.netDesignTableOps.data)
          this.addDialogOption.addDialogVisible = false
        }
      })
    },
    //删除
    delOrg(row) {
      this.$confirm('请确认是否删除!', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('auth', 'deletOrg', { id: row.id }).then(res => {
          if (res.code === 200) {
            this.$message.success(res.message ? res.message : '操作成功')
            this.loadAdminData()
          } else {
            this.$message.warning(res.message)
          }
        })
      })
    },
    //主表搜索
    handleSearchClick() {
      // this.searchFormOps.data = ''
      this.netDesignTableOps.pageNum = 1
      this.loadAdminData(true)
    },
    pageChange(e) {
      this.netDesignTableOps.pageNum = e
      this.loadAdminData()
    },
    sizeChange(e) {
      this.netDesignTableOps.pageSize = e
      // this.netDesignTableOps.currentPage = 1
      this.loadAdminData()
    },
    // 获取组织的网页
    async handleNodeClick(node) {
      this.currentOrgId = node.id
      this.currentOrgName = node.snameL2
      this.currentOrgData = node
      this.orgId = node.id
      this.orgname = node.snameL2
      // console.log('node= ', node)
      const res = await this.getSystemList()
      this.sysId = res.result ? res.result.id : ''
      this.loadAdminData()
    },
    filterNode(value, data) {
      if (!value) return true
      return data.snameL2.indexOf(value) !== -1
    },
    loadNode(node, resolve) {
      const obj = { ext1SplitList: ['permission_manage'] }
      this.$commonPost('auth', 'roleOriginList', obj).then(resp => {
        if (resp.code == 200 && resp.result) {
          this.managerList = resp.result.map(item => item.orgId)
          // data.sort((a, b) => a.orgCode.length - b.orgCode.length)
          // const orgCodesToKeep = new Set()
          // for (const item of data) {
          //   let shouldAdd = true
          //   for (const code of orgCodesToKeep) {
          //     if (item.orgCode.startsWith(code) && item.orgCode !== code) {
          //       shouldAdd = false
          //       break
          //     }
          //   }
          //   if (shouldAdd) {
          //     orgCodesToKeep.add(item.orgCode)
          //     this.managerList.push(item.orgId)
          //   }
          // }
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
          // const obj = {
          //   id: 1,
          //   pageSize: 1000
          // }
          console.log('obj= ', obj)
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
    //搜索
    // 分页
    handlePageSizeChange(curPageSize) {
      this.addDialogOption.tableOption.table.pageSize = curPageSize
      this.addOrg()
    },
    handlePageNumChange(curPageNum) {
      this.addDialogOption.tableOption.table.pageNum = curPageNum
      this.addOrg()
    },

    //弹窗搜索
    formResetClick() {
      this.addDialogOption.searchFormOps.data = {}
      this.addDialogOption.tableOption.table.pageNum = 1
      this.addOrg(true)
    },
    formSearchClick() {
      this.addDialogOption.tableOption.table.pageNum = 1
      this.addOrg()
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.addDialogOption.tableOption.table
      const { username, name, enabled } = this.addDialogOption.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        currentPage: refresh ? 1 : pageNum,
        pageSize,
        username,
        name,
        enabled
      }
    },
    addOrg(refresh) {
      const params = this.getQueryParams(refresh)
      params.name = params.name ? `*${params.name}*` : ''
      params.username = params.username ? `*${params.username}*` : ''
      this.$commonGet('auth', 'getUserList', params).then(res => {
        if (res.code === 200) {
          this.addDialogOption.tableOption.table.data = res.result ? res.result.records : []
          this.addDialogOption.tableOption.table.total = res.result ? res.result.total : 0
        }
      })
      this.addDialogOption.addDialogVisible = true
      this.addDialogOption.isEdit = false
      this.addDialogOption.addDialogtitle = '添加管理员'
      this.formData.managePerson = null
      this.formData.managePersonCode = ''
      this.formData.manageOrg = this.currentOrgName
      this.formData.moduleChecks = []
      this.updateCheckAllStatus() // 新增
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
// .el-input--mini .el-input__icon {
//   margin-left: 150px;
// }
</style>
