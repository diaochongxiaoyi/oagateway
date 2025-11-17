<template>
  <div class="table-page">
    <div class="leftBox">
      <div class="leftTop">
        <div class="treeBox">
          <el-tree
            ref="orgTreeRef"
            :data="orgTreeOps.data"
            :highlight-current="true"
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
      <tr-search-form
        :form-items="searchFormOps.formItems"
        :list-types="searchFormOps.listTypes"
        :data="searchFormOps.data"
        @reset="handleResetClick"
        @search="handleSearchClick"
      />
      <tr-table
        ref="netDesignTable"
        :table="netDesignTableOps"
        :columns="netDesignTableOps.columns"
        :data="netDesignTableOps.data"
        :page-num="netDesignTableOps.pageNum"
        :top-buttons="netDesignTableOps.topButtons"
        :max-height="netDesignTableOps.maxHeight"
        :page-size="netDesignTableOps.pageSize"
        :total="netDesignTableOps.total"
        :row-buttons="netDesignTableOps.rowButtons"
        show-pagination
        @size-change="handlePageSizeChange"
        @current-change="handlePageNumChange"
        @selection-change="selectionItem"
      >
      </tr-table>
    </div>
    <el-dialog title="新增门户" :visible.sync="netFormShow" width="500px" :close-on-click-modal="false">
      <tr-block-form :span-size="1" :form-items="netFormItems" :data="netForm">
        <template #state>
          <el-radio v-model="netForm.state" label="enable">启用</el-radio>
          <el-radio v-model="netForm.state" label="disable">停用</el-radio>
        </template>
        <template #authOrgan>
          <el-col :span="10">
            <el-select v-model="netForm.authType" @change="authTypeChange">
              <el-option label="所有组织" :value="0" :disabled="$store.state.user.buss_organ_id !== 1"> </el-option>
              <el-option label="指定组织" :value="1"> </el-option>
            </el-select>
          </el-col>
          <el-col :span="14">
            <base-organization-choice
              :id="orgId"
              v-model="netForm.organizationId"
              multiple
              :disabled="userChoiceDisabled"
              @getOrgInfo="setOrg"
            ></base-organization-choice>
          </el-col>
        </template>
        <template #authUser>
          <base-mut-user-choice
            v-model="netForm.userList"
            multiple
            :org-id="netForm.organizationId"
            @selectData="setUser"
          ></base-mut-user-choice>
        </template>
        <template #visibleOrg>
          <el-col :span="10">
            <el-select v-model="netForm.visibleType" @change="visibleTypeChange">
              <el-option label="所有组织" :value="0" :disabled="$store.state.user.buss_organ_id !== 1"> </el-option>
              <el-option label="指定组织" :value="1"> </el-option>
            </el-select>
          </el-col>
          <el-col :span="14">
            <base-organization-choice
              :id="visibleOrgId"
              v-model="netForm.visibleOrgId"
              multiple
              :disabled="visibleUserChoiceDisabled"
              @getOrgInfo="setVisibleOrg"
            ></base-organization-choice>
          </el-col>
        </template>
        <template #visibleUser>
          <base-mut-user-choice
            v-model="netForm.visibleUserId"
            multiple
            :org-id="netForm.visibleOrgId"
            @selectData="setVisibleUser"
          ></base-mut-user-choice>
        </template>
      </tr-block-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="netFormShow = false">取 消</el-button>
        <el-button type="primary" @click="confirmAddNetDesign()">保 存</el-button>
      </span>
    </el-dialog>
    <el-dialog
      show-close
      :close-on-click-modal="false"
      :title="versionDialogOption.versionDialogtitle"
      :visible.sync="versionDialogOption.versionDialogVisible"
      :width="versionDialogOption.versionDialogWidth"
    >
      <tr-search-form
        :form-items="versionDialogOption.formOption.formItems"
        :list-types="versionDialogOption.formOption.listTypes"
        :data="versionDialogOption.formOption.formData"
        @reset="versionFormResetClick"
        @search="versionFormSearchClick"
      />
      <tr-table
        :table="versionDialogOption.tableOption.table"
        :data="versionDialogOption.tableOption.table.data"
        :columns="versionDialogOption.tableOption.columns"
        :row-buttons="versionDialogOption.tableOption.rowButtons"
        :page-size="versionDialogOption.tableOption.table.pageSize"
        :page-num="versionDialogOption.tableOption.table.pageNum"
        show-pagination
        :total="versionDialogOption.tableOption.table.total"
        :max-height="versionDialogOption.tableOption.maxHeight"
        @current-change="versionHandleCurrentChange"
        @size-change="versionHandleSizeChange"
      />
    </el-dialog>
    <el-dialog
      show-close
      :close-on-click-modal="false"
      :title="logDialogOption.logDialogtitle"
      :visible.sync="logDialogOption.logDialogVisible"
      :width="logDialogOption.logDialogWidth"
    >
      <tr-search-form
        ref="logSearchForm"
        :form-items="logDialogOption.formOption.formItems"
        :list-types="logDialogOption.formOption.listTypes"
        :data="logDialogOption.formOption.formData"
        @reset="logFormResetClick"
        @search="logFormSearchClick"
      />
      <tr-table
        :table="logDialogOption.tableOption.table"
        :data="logDialogOption.tableOption.table.data"
        :columns="logDialogOption.tableOption.columns"
        :row-buttons="logDialogOption.tableOption.rowButtons"
        :page-size="logDialogOption.tableOption.table.pageSize"
        :page-num="logDialogOption.tableOption.table.pageNum"
        show-pagination
        :total="logDialogOption.tableOption.table.total"
        :max-height="logDialogOption.tableOption.maxHeight"
        @current-change="logHandleCurrentChange"
        @size-change="logHandleSizeChange"
      />
    </el-dialog>
  </div>
</template>
<config>
{
"title": "移动门户设计列表"
}
</config>
<script>
import { userBussOrganName } from '@jxcc/tr-plugin-api'
import { getDictName } from '@/utils'
import { downloadFn } from '@/utils/filters'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'index',
  data() {
    return {
      currentOrgId: this.$store.state.user.buss_organ_id,
      currentOrgName: '',
      currentVisionInfo: '',
      currentLogInfo: '',
      orgTreeOps: {
        data: [],
        props: {
          label: 'snameL2',
          children: 'children'
        }
      },
      searchFormOps: {
        data: {},
        listTypes: {
          stateList: getDictionaryListFromType('portal_state'),
          isMainList: getDictionaryListFromType('whether_type')
        },
        formItems: [
          {
            label: '门户code：',
            prop: 'code',
            bind: {
              placeholder: '请输入门户id',
              clearable: true
            }
          },
          {
            label: '门户名称：',
            prop: 'name',
            bind: {
              placeholder: '请输入门户名称',
              clearable: true
            }
          },
          {
            label: '显示名称：',
            prop: 'showName',
            bind: {
              placeholder: '请输入显示名称',
              clearable: true
            }
          },
          {
            label: '启用：',
            prop: 'state',
            type: 'select',
            listTypeName: 'stateList',
            bind: {
              placeholder: '请选择是否启用',
              clearable: true
            }
          },
          {
            label: '主门户：',
            prop: 'isMain',
            type: 'select',
            listTypeName: 'isMainList',
            bind: {
              placeholder: '请选择是否主门户',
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
            label: '门户code',
            prop: 'code',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '门户名称',
            prop: 'name',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '显示名称',
            prop: 'showName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '可见组织',
            prop: 'visibleOrganizations',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '启用',
            prop: 'state',
            align: 'center',
            minWidth: '160',
            render: (text, row) => {
              return text === 'enable' ? (
                <span onClick={event => this.enableNet(event, row)}>{<el-checkbox checked />}</span>
              ) : (
                <span onClick={event => this.enableNet(event, row)}>{<el-checkbox checked disabled />}</span>
              )
            }
          },
          {
            label: '主门户',
            prop: 'isMain',
            align: 'center',
            minWidth: '160',
            render: (text, row) => {
              return (
                <span onClick={event => this.setMainNet(event, row)}>
                  {text === 1 ? <el-checkbox checked /> : <el-checkbox checked disabled />}
                </span>
              )
            }
          }
        ],
        rowButtons: [
          {
            name: '预览',
            func: row => {
              const { href } = this.$router.resolve({
                path: '/design-manage/net-design/module/preview',
                query: {
                  code: row.code
                }
              })
              window.open(href, '_blank')
            }
          },
          {
            name: '编辑',
            func: row => {
              this.editPortal(row)
            }
          },
          {
            name: '设计',
            func: row => {
              this.designBtn(row)
            }
          },
          // {
          //   name: '导出',
          //   func: row => {
          //     this.exportPortalItem()
          //   }
          // },
          {
            name: '版本',
            func: row => {
              this.versionDialogOption.versionDialogVisible = true
              this.versionFormData(row, true)
            }
          },
          {
            name: '操作日志',
            func: row => {
              this.logDialogOption.logDialogVisible = true
              this.logFormData(row, row)
            }
          }
        ],
        data: [],
        topButtons: [
          {
            name: '新建',
            title: '新建',
            type: 'primary',
            func: () => {
              this.netFormShow = true
              this.netForm = {
                authType: this.$store.state.user.buss_organ_id === 1 ? 0 : 1,
                visibleType: this.$store.state.user.buss_organ_id === 1 ? 0 : 1,
                organizationId: [],
                authOrgList: [],
                visibleOrgId: [],
                visibleOrgList: [],
                userList: [],
                authUserList: [],
                visibleUserId: [],
                visibleUserList: []
              }
            }
          },
          {
            name: '批量删除',
            title: '批量删除',
            type: 'primary',
            func: () => {
              this.deleteGroup()
            }
          }
        ],
        firstColumn: {
          type: 'selection',
          width: '80',
          label: '',
          fixed: true
        },
        rowButtonsConfig: {
          width: 180
        }
      },
      netFormShow: false,
      netForm: {
        authType: this.$store.state.user.buss_organ_id === 1 ? 0 : 1,
        visibleType: this.$store.state.user.buss_organ_id === 1 ? 0 : 1,
        organizationId: [],
        authOrgList: [],
        visibleOrgId: [],
        visibleOrgList: [],
        userList: [],
        authUserList: [],
        visibleUserId: [],
        visibleUserList: []
      },
      netFormItems: [
        {
          label: '门户名称',
          prop: 'name',
          type: 'input',
          rules: [{ required: true, message: '请输入' }]
        },
        {
          label: '显示名称',
          prop: 'showName',
          type: 'input',
          rules: [{ required: true, message: '请输入' }]
        },
        {
          label: '可见组织',
          slotName: 'visibleOrg',
          rules: [{ required: true, message: '请输入' }]
        },
        {
          label: '可见人员',
          slotName: 'visibleUser',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '授权组织',
          slotName: 'authOrgan',
          rules: [{ required: true, message: '请输入' }]
        },
        {
          label: '授权人员',
          slotName: 'authUser',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '备注',
          prop: 'remark',
          type: 'input',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '启用',
          slotName: 'state',
          rules: [{ required: true, message: '请输入' }]
        }
      ],
      // 权限ID
      orgId: this.$store.state.user.buss_organ_id,
      // 可见ID
      visibleOrgId: this.$store.state.user.buss_organ_id,
      userChoiceDisabled: false,
      visibleUserChoiceDisabled: false,
      selectItem: [],
      versionDialogOption: {
        versionDialogtitle: '版本查看',
        versionDialogVisible: false,
        versionDialogWidth: '1200px',
        formOption: {
          listTypes: {
            stateType: []
          },
          isNeed: true,
          formData: {},
          formItems: [
            {
              label: '操作时间',
              prop: 'updateTime',
              type: 'input'
            },
            {
              label: '操作者',
              prop: 'operationUserName',
              type: 'input'
            },
            {
              label: '员工号',
              prop: 'operationUserNo',
              type: 'input'
            },
            {
              label: '门户ID',
              prop: 'operationUserNo',
              type: 'input'
            },
            {
              label: '门户名称',
              prop: 'operationUserNo',
              type: 'input'
            }
          ]
        },
        tableOption: {
          maxHeight: 500,
          table: {
            total: 10,
            // 当前页
            data: [],
            pageNum: 1,
            pageSize: 10
          },
          rowButtons: [
            {
              name: '查看',
              func: row => {
                const history = this.$router.resolve({
                  path: '/design-manage/net-design/module/preview', //跳转目标窗口的地址
                  query: {
                    id: row.id
                  }
                })
                window.open(history.href)
                const now = this.$router.resolve({
                  path: '/design-manage/net-design/module/preview', //跳转目标窗口的地址
                  query: {
                    id: row.id
                  }
                })
                window.open(now.href)
              }
            },
            {
              name: '还原',
              func: row => {
                this.$commonGet('navigation', 'restore', { id: row.id }).then(res => {
                  if (res.code === 200) {
                    this.versionDialogOption.versionDialogVisible = false
                    this.loadData()
                  }
                })
              }
            }
          ],
          columns: [
            {
              label: '操作时间',
              minWidth: 200,
              align: 'center',
              prop: 'updateTime'
            },
            {
              label: '操作者',
              minWidth: 150,
              align: 'center',
              prop: 'operationUserName'
            },
            {
              label: '员工号',
              align: 'center',
              minWidth: 150,
              prop: 'operationUserNo'
            },
            {
              label: '门户ID',
              align: 'center',
              minWidth: 100,
              prop: 'id'
            },
            {
              label: '门户名称',
              align: 'center',
              minWidth: 150,
              prop: 'name'
            },
            {
              label: '版本号',
              align: 'center',
              minWidth: 150,
              prop: 'version'
            }
          ]
        }
      },
      logDialogOption: {
        logDialogtitle: '操作日志查看',
        logDialogVisible: false,
        logDialogWidth: '1200px',
        formOption: {
          listTypes: {
            operationTypeList: getDictionaryListFromType('operation_type')
          },
          isNeed: true,
          formData: {},
          formItems: [
            {
              label: '操作时间',
              prop: 'updateTime',
              type: 'input'
            },
            {
              label: '操作者',
              prop: 'operationUserName',
              type: 'input'
            },
            {
              label: '员工号',
              prop: 'operationUserNo',
              type: 'input'
            },
            {
              label: '门户id',
              prop: 'portalPageId',
              type: 'input'
            },
            {
              label: '门户名称',
              prop: 'portalPageName',
              type: 'input'
            },
            {
              label: '操作类型',
              prop: 'operationType',
              type: 'select',
              labelKey: 'label',
              valueKey: 'value',
              listTypeName: 'operationTypeList'
            }
          ]
        },
        tableOption: {
          maxHeight: 500,
          table: {
            total: 10,
            // 当前页
            data: [],
            pageNum: 1,
            pageSize: 10
          },
          // rowButtons: [
          //   {
          //     name: '查看',
          //     func: {}
          //   }
          // ],
          columns: [
            {
              label: '操作时间',
              minWidth: 200,
              align: 'center',
              prop: 'updateTime'
            },
            {
              label: '操作者',
              minWidth: 150,
              align: 'center',
              prop: 'operationUserName'
            },
            {
              label: '员工号',
              align: 'center',
              minWidth: 150,
              prop: 'operationUserNo'
            },
            {
              label: '门户ID',
              align: 'center',
              minWidth: 100,
              prop: 'portalPageId'
            },
            {
              label: '门户名称',
              align: 'center',
              minWidth: 150,
              prop: 'portalPageName'
            },
            {
              label: '操作类型',
              align: 'center',
              minWidth: 150,
              prop: 'operationType',
              render: (text, row) => {
                const typeStr = getDictName('operation_type', String(text))
                return <span> {typeStr} </span>
              }
            }
          ]
        }
      }
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    getLogParams(refresh) {
      const { pageNum, pageSize } = this.logDialogOption.tableOption.table
      const { updateTime, operationUserName, operationUserNo, portalPageId, portalPageName, operationType } =
        this.logDialogOption.formOption.formData
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        updateTime,
        operationUserName,
        operationUserNo,
        portalPageId,
        portalPageName,
        operationType
      }
    },
    getVersionParams(refresh) {
      const { pageNum, pageSize } = this.versionDialogOption.tableOption.table
      const { updateTime, operationUserName, operationUserNo, id, name } = this.versionDialogOption.formOption.formData
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        updateTime,
        operationUserName,
        operationUserNo,
        id,
        name
      }
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.netDesignTableOps
      const { code, name, showName, state, isMain } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        code,
        name,
        showName,
        state,
        isMain
      }
    },
    init() {
      userBussOrganName(this.$store.state.user.buss_organ_id).then(res => {
        this.currentOrgName = res.result[0].orgname
      })
      this.getList()
    },
    editPortal(row) {
      const params = {
        code: row.code
      }
      this.$commonGet('designManage', 'getDesignLayout', params).then(res => {
        const netForm = {
          userList: res.result.authUserList?.map(item => item.userId).join(','),
          visibleUserId: res.result.visibleUserList?.map(item => item.userId).join(','),
          organizationId: res.result.organizationId?.map(item => item.visibleOrgId),
          visibleOrgId: res.result.visibleOrgList?.map(item => item.visibleOrgId)
        }
        this.netForm = { ...netForm, ...res.result }
        this.netFormShow = true
      })
    },
    setVisibleUser(users) {
      this.netForm.visibleUserList = []
      users.map(item => {
        this.netForm.visibleUserList.push({
          userId: item.id,
          userName: item.name,
          visibleOrgId: item.deptId,
          visibleOrgName: item.deptName
        })
      })
    },
    setUser(users) {
      this.netForm.authUserList = []
      users.map(item => {
        this.netForm.authUserList.push({
          userId: item.id,
          userName: item.name,
          visibleOrgId: item.deptId,
          visibleOrgName: item.deptName
        })
      })
    },
    setOrg(orgs) {
      orgs.map(item => {
        console.log(item)
        this.netForm.authOrgList.push({
          visibleOrgId: item.id,
          visibleOrgName: item.snameL2
        })
      })
    },
    setVisibleOrg(orgs) {
      orgs.map(item => {
        this.netForm.visibleOrgList.push({
          visibleOrgId: item.id,
          visibleOrgName: item.snameL2
        })
      })
    },
    authTypeChange(type) {
      if (type === 0) {
        this.userChoiceDisabled = true
      } else {
        this.userChoiceDisabled = false
      }
    },
    visibleTypeChange(type) {
      if (type === 0) {
        this.visibleUserChoiceDisabled = true
      } else {
        this.visibleUserChoiceDisabled = false
      }
    },
    loadNode(node, resolve) {
      if (node.level === 0) {
        const obj = { id: this.$store.state.user.buss_organ_id, pageSize: 1000 }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          console.log(res)
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      } else if (node.level > 0) {
        const obj = { sparentid: node.data.id, pageSize: 1000 }
        this.$commonGet('base', 'organizationPageList', obj).then(res => {
          console.log(res)
          if (res.code === 200) {
            return resolve(res.result.records)
          } else {
            return resolve([])
          }
        })
      }
    },
    getList(refresh) {
      let params = this.getQueryParams(refresh)
      params = {
        ...params,
        organizationId: this.currentOrgId,
        platform: 1
      }
      this.$commonGet('designManage', 'getList', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.netDesignTableOps.data = JSON.parse(JSON.stringify(res.result.rows))
            this.netDesignTableOps.total = res.result.total
          } else {
            this.netDesignTableOps.data = []
            this.netDesignTableOps.total = 0
          }
        }
      })
    },
    designBtn(row) {
      this.$router.push({
        path: '/design-manage/net-design/module/index',
        query: {
          code: row.code,
          terminal: 'app'
        }
      })
    },
    // 获取组织的网页
    handleNodeClick(node) {
      this.currentOrgId = node.id
      this.currentOrgName = node.snameL2
      this.getList(true)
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
      this.netDesignTableOps.pageSize = curPageSize
      this.getList()
    },
    handlePageNumChange(curPageNum) {
      this.netDesignTableOps.pageNum = curPageNum
      this.getList()
    },
    selectionItem(data) {
      this.selectItem = data
    },
    enableNet(event, row) {
      event.preventDefault()
      event.stopPropagation()
      this.$confirm('是否在 ' + this.currentOrgName + ' 启(禁)用该门户?', '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(res => {
          const params = {
            id: row.id
          }
          const _apiName = row.state === 'disable' ? 'enablePortalPage' : 'disablePortalPage'
          this.$commonGet('designManage', _apiName, params).then(res => {
            if (res.code === 200) {
              this.$message.success('操作成功')
              this.getList()
            }
          })
        })
        .catch(res => {})
    },
    setMainNet(event, row) {
      event.preventDefault()
      event.stopPropagation()
      this.$confirm('是否将当前门户作为' + this.currentOrgName + '的主门户?', '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(res => {
          const params = {
            id: row.id
          }
          const _apiName = row.isMain === 1 ? 'cancelMainPortal' : 'setMainPortal'
          this.$commonGet('designManage', _apiName, params).then(res => {
            if (res.code === 200) {
              this.$message.success('操作成功')
              this.getList()
            }
          })
        })
        .catch(res => {})
    },
    confirmAddNetDesign() {
      let params = this.netForm
      params = {
        ...params,
        chartList: [],
        pageConfig: { w: 1920, h: 1080, bgColor: '#F5F7FA' },
        type: 'dashboard',
        organizationId: this.currentOrgId,
        platform: 1
      }
      this.$commonPost('designManage', 'addNetDesign', params).then(res => {
        if (res) {
          this.$router.push({
            path: '/design-manage/net-design/module/index',
            query: {
              code: res.result,
              terminal: 'app'
            }
          })
        }
      })
    },
    deleteGroup() {
      const _this = this
      if (this.selectItem.length === 0) {
        this.$message.error('请先选择需要删除的门户')
        return
      }
      const params = this.selectItem.map(item => item.id)
      this.$confirm('确定删除已选择的项目吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(q => {
        _this.$commonPost('designManage', 'deleteNetDesign', params).then(res => {
          if (res.code === 200) {
            _this.getList()
          }
        })
      })
    },
    // 导出
    exportPortalItem(row) {
      const params = {
        id: row.id
      }
      this.$commonGet('designManage', 'exportPortalItem', params, {
        isToken: true,
        responseType: 'blob'
      }).then(res => {
        downloadFn(res, res.name + '的门户数据.json')
      })
    },
    // 操作日志
    logFormData(row, refresh) {
      let params = this.getLogParams(refresh)
      this.currentLogInfo = row
      params = {
        ...params,
        code: row.code
      }
      this.$commonGet('designManage', 'getOperateRecord', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.logDialogOption.tableOption.table.data = res.result.rows
            this.logDialogOption.tableOption.table.total = res.result.total
          } else {
            this.logDialogOption.tableOption.table.data = []
            this.logDialogOption.tableOption.table.total = 0
          }
        }
      })
    },
    logFormResetClick() {
      this.logDialogOption.formOption.formData = {}
      this.logFormData(this.currentLogInfo, true)
    },
    logFormSearchClick() {
      this.logFormData(this.currentLogInfo, true)
    },
    logHandleCurrentChange(val) {
      this.logDialogOption.tableOption.table.pageNum = val
      this.versionFormData(this.currentLogInfo)
    },
    logHandleSizeChange(val) {
      this.logDialogOption.tableOption.table.pageSize = val
      this.versionFormData(this.currentLogInfo)
    },
    // 版本日志
    versionFormData(row, refresh) {
      let params = this.getVersionParams(refresh)
      this.currentVisionInfo = row
      params = {
        ...params,
        code: row.code
      }
      this.$commonGet('designManage', 'getHistoryRecord', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.versionDialogOption.tableOption.table.data = res.result.rows
            this.versionDialogOption.tableOption.table.total = res.result.total
          } else {
            this.versionDialogOption.tableOption.table.data = []
            this.versionDialogOption.tableOption.table.total = 0
          }
        }
      })
    },
    versionFormResetClick() {
      this.versionDialogOption.formOption.formData = {}
      this.versionFormData(this.currentVisionInfo, true)
    },
    versionFormSearchClick() {
      this.versionFormData(this.currentVisionInfo, true)
    },
    versionHandleCurrentChange(val) {
      this.versionDialogOption.tableOption.table.pageNum = val
      this.versionFormData(this.currentVisionInfo)
    },
    versionHandleSizeChange(val) {
      this.versionDialogOption.tableOption.table.pageSize = val
      this.versionFormData(this.currentVisionInfo)
    }
  }
}
</script>

<style scoped lang="scss">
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
}
::v-deep .el-checkbox__input.is-disabled .el-checkbox__inner {
  cursor: pointer;
}
::v-deep .el-checkbox__input.is-disabled.is-checked .el-checkbox__inner::after {
  cursor: pointer;
}
</style>
