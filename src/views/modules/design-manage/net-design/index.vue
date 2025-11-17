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
            :current-node-key="currentOrgId"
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
    <el-dialog title="定时" :visible.sync="clockFormShow" width="500px" :close-on-click-modal="false">
      <base-tr-block-form ref="clockForm" :span-size="1" :form-items="clockFormItems" :data="clockForm">
        <template #scheduleState>
          <el-radio v-model="clockForm.scheduleState" label="enable">启用</el-radio>
          <el-radio v-model="clockForm.scheduleState" label="disable">停用</el-radio>
        </template>
        <template #scheduleTime>
          <el-date-picker v-model="clockForm.scheduleTime" type="datetime" placeholder="选择日期时间" default-time="8:00:00">
          </el-date-picker>
        </template>
      </base-tr-block-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="clockFormShow = false">取 消</el-button>
        <el-button type="primary" @click="confirmAddClock()">保 存</el-button>
      </span>
    </el-dialog>
    <el-dialog :title="dialogType ? '新增门户' : '编辑门户'" :visible.sync="netFormShow" width="500px" :close-on-click-modal="false">
      <base-tr-block-form ref="addNetDesign" :span-size="1" :form-items="netFormItems" :data="netForm">
        <template #visibleOrg>
          <el-col :span="10">
            <el-select v-model="netForm.visibleType" @change="visibleTypeChange">
              <el-option label="所有组织" :value="0" :disabled="Number($store.state.user.buss_organ_id) !== 1"> </el-option>
              <el-option label="指定组织" :value="1"> </el-option>
            </el-select>
          </el-col>
          <el-col :span="14">
            <base-organization-choice
              :id="1"
              v-model="netForm.visibleOrgId"
              multiple
              :disabled="visibleUserChoiceDisabled"
              @getOrgInfo="setVisibleOrg"
            ></base-organization-choice>
          </el-col>
        </template>
        <template #visibleUser>
          <base-mut-user-choice v-model="netForm.visibleUserId" multiple :org-id="1" @selectData="setVisibleUser"></base-mut-user-choice>
        </template>
        <template #authOrgan>
          <el-col :span="10">
            <el-select v-model="netForm.authType" @change="authTypeChange">
              <el-option label="所有组织" :value="0" :disabled="Number($store.state.user.buss_organ_id) !== 1"> </el-option>
              <el-option label="指定组织" :value="1"> </el-option>
            </el-select>
          </el-col>
          <el-col :span="14">
            <base-organization-choice
              id="1"
              v-model="netForm.authOrganizationId"
              multiple
              :disabled="userChoiceDisabled"
              @getOrgInfo="setOrg"
            ></base-organization-choice>
          </el-col>
        </template>
        <template #imageResolution>
          <el-col :span="10">
            <el-select v-model="netForm.resolutionRatioType" @change="resolutionRatioTypeChange">
              <el-option label="自适应" :value="0"> </el-option>
              <el-option label="固定分辨率" :value="1"> </el-option>
            </el-select>
          </el-col>
          <el-col :span="14">
            <el-select v-model="netForm.resolutionRatioValue" :disabled="!netForm.resolutionRatioType" @change="resolutionRatioValueChange">
              <el-option v-for="item in resolutionList" :key="item.value" :label="item.name" :value="item.value"></el-option>
            </el-select>
          </el-col>
        </template>
        <template #state>
          <el-radio v-model="netForm.state" label="enable">启用</el-radio>
          <el-radio v-model="netForm.state" label="disable">停用</el-radio>
        </template>
      </base-tr-block-form>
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
"title": "网页门户设计列表"
}
</config>
<script>
import { userBussOrganName } from '@jxcc/tr-plugin-api'
import { getDictName } from '@/utils'
import { downloadFn } from '@/utils/filters'
import { getDictionaryListFromType } from '@/utils'
import baseTrBlockForm from '@/components/base/baseTrBlockForm'
import dayjs from 'dayjs'
export default {
  name: 'index',
  components: {
    baseTrBlockForm
  },
  data() {
    return {
      currentName: this.$store.state.user.sysuser.name,
      resolutionList: [
        {
          name: '2560*1080',
          value: 2560
        },
        {
          name: '1920*1080',
          value: 1920
        },
        {
          name: '1440*900',
          value: 1440
        },
        {
          name: '1366*768',
          value: 1366
        },
        {
          name: '1280`*768',
          value: 1280
        }
      ],
      clockFormShow: false,
      seachData: '',
      managerList: [],
      dialogType: 1,
      currentOrgId: '',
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
            label: '排序',
            prop: 'orderNum',
            align: 'center',
            render: (text, row) => {
              return (
                <div class="orderBoxContain">
                  {text}
                  <div class="orderBox">
                    <i class="el-icon-caret-top" onClick={() => this.addOrder(row)}></i>
                    <i class="el-icon-caret-bottom" onClick={() => this.reduceOrder(row)}></i>
                  </div>
                </div>
              )
            }
          },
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
            label: '所属组织',
            prop: 'organizationName',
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
              this.dialogType = 0
              this.editPortal(row)
            },
            disabled: row => {
              if (row.createByName === this.currentName) {
                return false
              } else {
                return this.manageDisabled
              }
            }
          },
          {
            name: '设计',
            func: row => {
              this.designBtn(row)
            },
            disabled: row => {
              if (row.createByName === this.currentName) {
                return false
              } else {
                return this.manageDisabled
              }
            }
          },
          {
            name: '定时',
            func: row => {
              this.clock(row)
            },
            disabled: row => {
              if (row.createByName === this.currentName) {
                return false
              } else {
                return this.manageDisabled
              }
            }
          },
          {
            name: '版本',
            func: row => {
              this.versionDialogOption.versionDialogVisible = true
              this.versionFormData(row, true)
            },
            disabled: row => {
              if (row.createByName === this.currentName) {
                return false
              } else {
                return this.manageDisabled
              }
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
              this.netForm = {
                authType: this.$store.state.user.buss_organ_id === 1 ? 0 : 1,
                visibleType: this.$store.state.user.buss_organ_id === 1 ? 0 : 1,
                resolutionRatioType: 0,
                currentOrgId: this.currentOrgId,
                resolutionRatioValue: null,
                organizationId: [],
                authOrgList: [],
                visibleOrgId: [],
                visibleOrgList: [],
                userList: [],
                authUserList: [],
                visibleUserId: [],
                visibleUserList: []
              }
              this.authTypeChange(this.netForm.authType)
              this.visibleTypeChange(this.netForm.visibleType)
              this.dialogType = 1
              if (!this.currentOrgId) {
                this.$message.warning('请先选择组织')
                return
              }
              this.netFormShow = true
            }
            // show: () => {
            //   return !this.manageDisabled
            // }
          },
          {
            name: '批量删除',
            title: '批量删除',
            type: 'primary',
            // show: () => {
            //   return !this.manageDisabled
            // },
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
      clockForm: {},
      clockFormItems: [
        {
          label: '当前状态',
          prop: 'state',
          disabled: true
        },
        {
          label: '启动',
          slotName: 'scheduleState',
          prop: 'scheduleState',
          rules: [{ required: true, message: '请选择' }]
        },
        {
          label: '时间',
          prop: 'scheduleTime',
          slotName: 'scheduleTime',
          rules: [{ required: true, message: '请选择' }]
        }
      ],
      netFormShow: false,
      netForm: {
        authType: this.$store.state.user.buss_organ_id === 1 ? 0 : 1,
        visibleType: this.$store.state.user.buss_organ_id === 1 ? 0 : 1,
        authOrganizationId: [],
        authOrgList: [],
        visibleOrgId: [],
        visibleOrgList: [],
        userList: [],
        authUserList: [],
        visibleUserId: [],
        visibleUserList: [],
        resolutionRatioType: 0,
        resolutionRatioValue: null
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
          prop: 'visibleOrgId',
          slotName: 'visibleOrg',
          rules: row => [
            {
              validator: (rule, value, callback) => {
                if (row.visibleType === 1) {
                  if (value.length === 0) {
                    callback(new Error('请输入可见组织数据'))
                  } else {
                    callback()
                  }
                } else {
                  callback()
                }
              },
              trigger: ['change', 'blur'],
              required: true
            }
          ]
        },
        {
          label: '可见人员',
          slotName: 'visibleUser',
          rules: [{ required: false, message: '请输入' }]
        },
        {
          label: '使用组织',
          slotName: 'authOrgan'
        },
        {
          label: '屏幕尺寸',
          slotName: 'imageResolution'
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
          prop: 'state',
          rules: [{ required: true, message: '请输入' }]
        }
      ],
      // 权限ID
      orgId: this.$store.state.user.buss_organ_id,
      // 可见ID
      visibleOrgId: 1,
      userChoiceDisabled: false,
      visibleUserChoiceDisabled: this.$store.state.user.buss_organ_id === 1,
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
              prop: 'id',
              type: 'input'
            },
            {
              label: '门户名称',
              prop: 'name',
              type: 'input'
            },
            {
              label: '操作时间：',
              prop: 'operation',
              type: 'daterange',
              begin: 'StartDate',
              end: 'EndDate',
              span: 2,
              bind: {
                'value-format': 'yyyy-MM-dd',
                'start-placeholder': '开始日期',
                'end-placeholder': '结束日期'
              }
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
                    id: row.id,
                    terminal: 'pc'
                  }
                })
                window.open(history.href)
              }
            },
            {
              name: '还原',
              disabled: row => {
                return row.status === 'effect'
              },
              func: row => {
                this.$commonGet('designManage', 'designRestore', { id: row.id }).then(res => {
                  if (res.code === 200) {
                    this.getList()
                    this.versionDialogOption.versionDialogVisible = false
                    this.$message.success('还原成功')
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
              prop: 'operationDate',
              render: (text, row) => {
                if (row.status === 'effect') {
                  return <span style="font-weight:700">{text}</span>
                } else {
                  return <span>{text}</span>
                }
              }
            },
            {
              label: '操作者',
              minWidth: 150,
              align: 'center',
              prop: 'operationUserName',
              render: (text, row) => {
                if (row.status === 'effect') {
                  return <span style="font-weight:700">{text}</span>
                } else {
                  return <span>{text}</span>
                }
              }
            },
            {
              label: '员工号',
              align: 'center',
              minWidth: 150,
              prop: 'operationUserNo',
              render: (text, row) => {
                if (row.status === 'effect') {
                  return <span style="font-weight:700">{text}</span>
                } else {
                  return <span>{text}</span>
                }
              }
            },
            {
              label: '门户ID',
              align: 'center',
              minWidth: 100,
              prop: 'id',
              render: (text, row) => {
                if (row.status === 'effect') {
                  return <span style="font-weight:700">{text}</span>
                } else {
                  return <span>{text}</span>
                }
              }
            },
            {
              label: '门户名称',
              align: 'center',
              minWidth: 150,
              prop: 'name',
              render: (text, row) => {
                if (row.status === 'effect') {
                  return <span style="font-weight:700">{text}</span>
                } else {
                  return <span>{text}</span>
                }
              }
            },
            {
              label: '版本号',
              align: 'center',
              minWidth: 150,
              prop: 'version',
              render: (text, row) => {
                if (row.status === 'effect') {
                  return <span style="font-weight:700">{text}</span>
                } else {
                  return <span>{text}</span>
                }
              }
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
            },
            {
              label: '操作时间：',
              prop: 'operation',
              type: 'daterange',
              begin: 'StartDate',
              end: 'EndDate',
              span: 2,
              bind: {
                'value-format': 'yyyy-MM-dd',
                'start-placeholder': '开始日期',
                'end-placeholder': '结束日期'
              }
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
  computed: {
    manageDisabled: {
      get() {
        const temp = this.managerList.filter(o => {
          return o.orgId === this.currentOrgId
        })
        if (temp.length > 0) {
          return false
        } else return true
      }
    }
  },
  watch: {
    seachData(val) {
      this.$refs.orgTreeRef.filter(val)
    }
  },
  mounted() {
    this.getSysManager()
    this.init()
  },
  methods: {
    resolutionRatioTypeChange(val) {
      if (val === 0) {
        this.$set(this.netForm, 'resolutionRatioValue', null)
      }
    },
    resolutionRatioValueChange(value) {
      this.$set(this.netForm, 'resolutionRatioValue', value)
    },
    filterNode(value, data) {
      if (!value) return true
      return data.snameL2.indexOf(value) !== -1
    },
    // 获取系统管理员
    getSysManager() {
      this.$commonGet('base', 'getSysManager', { sysCode: 'oaGateway' }).then(resp => {
        if (resp.code == 200 && resp.result) {
          this.managerList = resp.result
        } else {
          this.$message.error('获取系统管理员失败')
        }
      })
    },
    addOrder(row) {
      const params = {
        id: row.id,
        orderNum: row.orderNum - 1
      }
      this.$commonPost('designManage', 'changeSortInfo', params).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.getList()
        }
      })
    },
    reduceOrder(row) {
      const params = {
        id: row.id,
        orderNum: row.orderNum + 1
      }
      this.$commonPost('designManage', 'changeSortInfo', params).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.getList()
        }
      })
    },
    getLogParams(refresh) {
      const { pageNum, pageSize } = this.logDialogOption.tableOption.table
      const {
        updateTime,
        operationUserName,
        operationUserNo,
        portalPageId,
        portalPageName,
        operationType,
        operationStartDate,
        operationEndDate
      } = this.logDialogOption.formOption.formData
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        updateTime,
        operationUserName,
        operationUserNo,
        portalPageId,
        portalPageName,
        operationType,
        operationStartDate,
        operationEndDate
      }
    },
    getVersionParams(refresh) {
      const { pageNum, pageSize } = this.versionDialogOption.tableOption.table
      const { updateTime, operationUserName, operationUserNo, id, name, operationStartDate, operationEndDate } =
        this.versionDialogOption.formOption.formData
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        updateTime,
        operationUserName,
        operationUserNo,
        id,
        name,
        operationStartDate,
        operationEndDate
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
      // userBussOrganName(this.$store.state.user.buss_organ_id).then(res => {
      //   this.currentOrgName = res.result[0].orgname
      // })
      // this.getList()
    },
    editPortal(row) {
      const params = {
        code: row.code
      }
      this.$commonGet('designManage', 'getDesignLayout', params).then(res => {
        const netForm = {
          // 使用人
          userList: res.result.authUserList?.map(item => item.userId).join(','),
          authOrganizationId: res.result.authOrgList?.map(item => item.visibleOrgId),
          // 可见人
          visibleUserId: res.result.visibleUserList?.map(item => item.userId).join(','),
          visibleOrgId: res.result.visibleOrgList?.map(item => item.visibleOrgId)
        }
        this.netForm = { ...res.result, ...netForm }
        this.authTypeChange(this.netForm.authType)
        this.visibleTypeChange(this.netForm.visibleType)
        this.netFormShow = true
      })
    },
    setUser(users) {
      const authUserList = []
      users.map(item => {
        const temp = this.netForm.authUserList.filter(o => {
          return o.userId === item.id
        })
        // 非新选中的用户则用原数据
        if (temp.length > 0) {
          authUserList.push(temp[0])
        } else {
          authUserList.push({
            userId: item.id,
            userName: item.name,
            visibleOrgId: item.deptId,
            visibleOrgName: item.deptName
          })
        }
      })
      this.netForm.authUserList = authUserList
    },
    setOrg(orgs) {
      this.netForm.authOrgList = []
      orgs.map(item => {
        this.netForm.authOrgList.push({
          visibleOrgId: item.id,
          visibleOrgName: item.snameL2
        })
      })
    },
    setVisibleOrg(orgs) {
      this.netForm.visibleOrgList = []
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
        this.netForm.authOrganizationId = []
      } else {
        this.userChoiceDisabled = false
      }
    },
    visibleTypeChange(type) {
      if (type === 0) {
        this.visibleUserChoiceDisabled = true
        this.netForm.visibleUserList = []
        this.netForm.visibleOrgId = []
        this.netForm.visibleUserId = []
      } else {
        this.visibleUserChoiceDisabled = false
      }
    },
    setVisibleUser(users) {
      const visibleUserList = []
      users.map(item => {
        const temp =
          this.netForm.visibleUserList &&
          this.netForm.visibleUserList.filter(o => {
            return o.userId === item.id
          })
        // 非新选中的用户则用原数据
        if (temp && temp.length > 0) {
          visibleUserList.push(temp[0])
        } else {
          visibleUserList.push({
            userId: item.id,
            userName: item.name,
            visibleOrgId: item.deptId,
            visibleOrgName: item.deptName
          })
        }
      })
      this.netForm.visibleUserList = visibleUserList
    },
    async loadNode(node, resolve) {
      const res = await this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['portal'] })
      let ids
      if (res.code == 200 && res.result) {
        ids = res.result.map(item => item.orgId)
      }

      if (ids.length === 0) {
        return resolve([])
      } else {
        if (node.level === 0) {
          const obj = { id_bus: ids.toString(), pageSize: 1000 }
          this.$commonGet('base', 'organizationPageList', obj).then(res => {
            if (res.code === 200) {
              this.$nextTick(() => {
                this.currentOrgId = ids[0]
                this.getList()
                this.$refs.orgTreeRef.setCurrentKey(this.currentOrgId)
              })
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
      }
    },
    getList(refresh) {
      let params = this.getQueryParams(refresh)
      params = {
        ...params,
        platform: 0,
        organizationId: this.currentOrgId,
        type: 'unit'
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
      this.$store.commit('dashboard/resetStoreData')
      this.$router.push({
        path: '/design-manage/net-design/module/index',
        query: {
          code: row.code,
          terminal: 'pc',
          orgId: row.organizationId,
          orgName: row.organizationName
        }
      })
    },
    confirmAddClock() {
      const params = this.clockForm
      params.scheduleTime = dayjs(params.scheduleTime).format('YYYY-MM-DD HH:mm:ss')
      this.$refs['clockForm'].getFormInstance().validate(validate => {
        if (validate) {
          this.$commonPost('designManage', 'clock', params).then(res => {
            if (res.success) {
              this.clockFormShow = false
              this.$message.success('设置定时成功')
              this.getList()
            } else {
              this.$message.error('设置定时失败')
            }
          })
        }
      })
    },
    clock(row) {
      this.clockForm = {
        state: row.state === 'enable' ? '已启用' : '已停用',
        scheduleState: row.scheduleState ? row.scheduleState : '',
        scheduleTime: row.scheduleTime ? row.scheduleTime : '',
        id: row.id
      }
      this.clockFormShow = true
    },
    // 获取组织的网页
    handleNodeClick(node) {
      this.currentOrgId = node.id
      this.currentOrgName = node.snameL2
      this.$store.commit('pageSetting/setDesignIndex', node.id)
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
      const _word =
        row.state === 'disable'
          ? '请确认是否在' + this.currentOrgName + '下启用此门户，启用后拥有权限的用户将在展示端看到该门户！'
          : '请确认是否在' + this.currentOrgName + '下停用此门户，停用后在展示端将无法看到该门户！'
      this.$confirm(_word, '提示', {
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
      this.$confirm(
        '一个组织下只允许有一个主门户，请确认是否将当前门户设为' +
          this.currentOrgName +
          '的主门户？确认后原有主门户将自动取消设置，且在展示端会优先显示新的主门户！',
        '提示',
        {
          confirmButtonText: '确认',
          cancelButtonText: '取消',
          type: 'warning'
        }
      )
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
      if (this.dialogType) {
        params = {
          ...params,
          chartList: [],
          pageConfig: { w: 1920, h: 1080, bgColor: '#F5F7FA', iconColor: '#409EFF', layoutType: '0', layoutIndex: -1 },
          type: 'unit',
          organizationId: this.currentOrgId,
          organizationName: this.currentOrgName,
          platform: 0
        }
      }
      if (this.netForm.resolutionRatioType === 1) {
        params.pageConfig.w = this.netForm.resolutionRatioValue
      }
      this.$refs['addNetDesign'].getFormInstance().validate(res => {
        if (res) {
          const _api = this.dialogType ? 'addNetDesign' : 'editDesignInfo'
          this.$commonPost('designManage', _api, params).then(res => {
            if (res) {
              if (this.dialogType) {
                this.$store.commit('dashboard/changeLayout', [])
                this.$store.commit('dashboard/resetActiveItemConfig')
                this.$router.push({
                  path: '/design-manage/net-design/module/index',
                  query: {
                    code: res.result,
                    terminal: 'pc',
                    orgId: this.currentOrgId
                  }
                })
              } else {
                this.netFormShow = false
                this.getList()
              }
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
      this.$confirm('请确认是否删除选择的门户，删除后该门户将无法恢复！', '提示', {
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
        portalPageCode: row.code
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
      this.logFormData(this.currentLogInfo)
    },
    logHandleSizeChange(val) {
      this.logDialogOption.tableOption.table.pageSize = val
      this.logFormData(this.currentLogInfo)
    },
    // 版本日志
    versionFormData(row, refresh) {
      let params = this.getVersionParams(refresh)
      this.currentVisionInfo = row
      params = {
        ...params,
        code: row.code
      }
      debugger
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
.orderBoxContain {
  display: flex;
  align-items: center;
  justify-content: center;
  .orderBox {
    margin-left: 20px;
    display: flex;
    flex-direction: column;
    > i {
      cursor: pointer;
    }
  }
}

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
