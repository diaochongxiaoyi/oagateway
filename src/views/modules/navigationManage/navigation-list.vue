<template>
  <div class="table-page">
    <tr-search-form
      ref="searchForm"
      :form-items="formOption.formItems"
      :list-types="formOption.listTypes"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <div class="table">
      <tr-table
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :is-show-select="true"
        :max-height="tableOption.maxHeight"
        :is-selectable="true"
        :selection-length="selectionList.length"
        @selection-change="handleSelectionChange"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
        <template #open="{ scope }">
          <el-checkbox
            v-model="scope.row.state"
            true-label="enable"
            false-label="disable"
            @change="changeState(scope.row.state, scope.row.id)"
          ></el-checkbox>
        </template>
        <template #topButtons>
          <el-button type="primary" @click="addNav()">新建</el-button>
          <el-button type="primary" @click="delNav">批量删除</el-button>
        </template>
      </tr-table>
      <el-dialog
        show-close
        :close-on-click-modal="false"
        :title="addDialogOption.addDialogtitle"
        :visible.sync="addDialogOption.addDialogVisible"
        :width="addDialogOption.addDialogWidth"
      >
        <base-tr-block-form
          ref="addForm"
          :span-size="addDialogOption.spanSize"
          :list-types="addDialogOption.listTypes"
          :form-items="addDialogOption.addFormItems"
          :data="addDialogOption.addForm"
        >
          <template #state>
            <el-radio v-model="addDialogOption.addForm.state" label="enable">启用</el-radio>
            <el-radio v-model="addDialogOption.addForm.state" label="disable">停用</el-radio>
          </template>
          <template #organization>
            <el-col :span="10">
              <el-select v-model="addDialogOption.addForm.authType" @change="authTypeChange">
                <el-option label="所有组织" :value="0" :disabled="Number($store.state.user.buss_organ_id) !== 1"> </el-option>
                <el-option label="指定组织" :value="1"> </el-option>
              </el-select>
            </el-col>
            <el-col :span="14">
              <base-organization-choice
                v-model="addDialogOption.addForm._authOrgList"
                multiple
                :disabled="addDialogOption.userChoiceDisabled"
                @getOrgInfo="setOrg"
              ></base-organization-choice>
            </el-col>
          </template>
          <template #user>
            <base-mut-user-choice
              v-model="addDialogOption.addForm.userList"
              multiple
              :org-id="addDialogOption.addForm.organizationId"
              @selectData="setUser"
            ></base-mut-user-choice>
          </template>
        </base-tr-block-form>
        <span slot="footer" class="dialog-footer">
          <el-button type="primary" @click="saveNav()">保 存</el-button>
        </span>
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
      <el-dialog
        show-close
        :close-on-click-modal="false"
        :title="refDialogOption.refDialogtitle"
        :visible.sync="refDialogOption.refDialogVisible"
        :width="refDialogOption.refDialogWidth"
      >
        <tr-search-form
          :form-items="refDialogOption.formOption.formItems"
          :list-types="refDialogOption.formOption.listTypes"
          :data="refDialogOption.formOption.formData"
          @reset="refFormResetClick"
          @search="refFormSearchClick"
        />
        <tr-table
          :table="refDialogOption.tableOption.table"
          :data="refDialogOption.tableOption.table.data"
          :columns="refDialogOption.tableOption.columns"
          :row-buttons="refDialogOption.tableOption.rowButtons"
          :page-size="refDialogOption.tableOption.table.pageSize"
          :page-num="refDialogOption.tableOption.table.pageNum"
          show-pagination
          :total="refDialogOption.tableOption.table.total"
          :max-height="refDialogOption.tableOption.maxHeight"
          @current-change="refHandleCurrentChange"
          @size-change="refHandleSizeChange"
        />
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
    </div>
  </div>
</template>
<config>
  {
      "title": "导航列表"
  }
  </config>
<script>
import filters from '@/utils/filters'
import { userBussOrganName } from '@jxcc/tr-plugin-api'
import { getDictionaryListFromType, getDictName } from '@/utils'
import BaseTrBlockForm from '@/components/base/baseTrBlockForm'
export default {
  name: 'navigation-list',
  components: {
    BaseTrBlockForm
  },
  data() {
    return {
      currentOrgName: '',
      dialogForm: {},
      selectId: null,
      selectName: null,
      dialog: false,
      options: [],
      code: '',
      exportParams: null,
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
              prop: 'operation',
              type: 'daterange',
              begin: 'StartDate',
              end: 'EndDate',
              bind: {
                rangeSeparator: '-',
                startPlaceholder: '开始日期',
                endPlaceholder: '结束日期',
                valueFormat: 'yyyy-MM-dd'
              }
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
                const compare = this.$router.resolve({
                  path: '/navigationManage/navigation-compare', //跳转目标窗口的地址
                  query: {
                    id: this.selectId, //括号内是要传递给新窗口的参数
                    title: this.selectName,
                    historyId: row.id
                  }
                })
                window.open(compare.href)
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
              },
              disabled: row => {
                if (row.status === 'effect') {
                  return true
                } else {
                  return false
                }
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
              label: '导航Code',
              align: 'center',
              minWidth: 100,
              prop: 'code',
              render: (text, row) => {
                if (row.status === 'effect') {
                  return <span style="font-weight:700">{text}</span>
                } else {
                  return <span>{text}</span>
                }
              }
            },
            {
              label: '导航名称',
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
      refDialogOption: {
        refDialogtitle: '引用记录查看',
        refDialogVisible: false,
        refDialogWidth: '1200px',
        formOption: {
          listTypes: {
            stateType: getDictionaryListFromType('quote_state')
          },
          isNeed: true,
          formData: {},
          formItems: [
            {
              label: '操作时间',
              prop: 'operation',
              type: 'daterange',
              begin: 'StartDate',
              end: 'EndDate',
              bind: {
                rangeSeparator: '-',
                startPlaceholder: '开始日期',
                endPlaceholder: '结束日期',
                valueFormat: 'yyyy-MM-dd'
              }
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
              label: '引用门户',
              prop: 'portalPageCode',
              type: 'input'
            },
            {
              label: '引用状态',
              prop: 'state',
              type: 'select',
              labelKey: 'label',
              valueKey: 'value',
              listTypeName: 'stateType'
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
          columns: [
            {
              label: '操作时间',
              minWidth: 200,
              align: 'center',
              prop: 'operationDate'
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
              label: '导航Code',
              align: 'center',
              minWidth: 100,
              prop: 'navCode'
            },
            {
              label: '导航名称',
              align: 'center',
              minWidth: 150,
              prop: 'navName'
            },
            {
              label: '引用门户',
              align: 'center',
              minWidth: 150,
              prop: 'portalPageCode'
            },
            {
              label: '引用状态',
              align: 'center',
              minWidth: 150,
              prop: 'state',
              render: (text, row) => {
                const typeStr = getDictName('quote_state', String(text))
                return <span> {typeStr} </span>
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
              label: '操作时间',
              prop: 'operation',
              type: 'daterange',
              begin: 'StartDate',
              end: 'EndDate',
              bind: {
                rangeSeparator: '-',
                startPlaceholder: '开始日期',
                endPlaceholder: '结束日期',
                valueFormat: 'yyyy-MM-dd'
              }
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
          columns: [
            {
              label: '操作时间',
              minWidth: 200,
              align: 'center',
              prop: 'operationDate'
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
              label: '导航Code',
              align: 'center',
              minWidth: 100,
              prop: 'navCode'
            },
            {
              label: '导航名称',
              align: 'center',
              minWidth: 150,
              prop: 'navName'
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
      },
      addDialogOption: {
        showUserDialog: false,
        userChoiceDisabled: false,
        addDialogtitle: '新建',
        addDialogVisible: false,
        addDialogWidth: '700px',
        spanSize: 1,
        listTypes: {
          sysCodeList: []
          // state: getDictionaryListFromType('state')
        },
        addForm: {
          name: '',
          state: 'enable',
          organizationId: [],
          authOrgList: [],
          authType: 1,
          userList: [],
          authUserList: [],
          remark: ''
        },
        addFormItems: [
          {
            label: '导航名称',
            prop: 'name',
            type: 'input',
            bind: {
              maxlength: '128'
            },
            rules: [{ required: true, message: '请输入' }]
          },
          {
            label: '所属组织',
            prop: 'organizationId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织'
            },
            rules: [{ required: true, message: '请输入' }]
          },
          {
            label: '使用组织',
            slotName: 'organization',
            prop: 'authOrgList',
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
            label: '使用人员',
            slotName: 'user'
          },
          {
            label: '备注',
            prop: 'remark',
            type: 'input',
            bind: {
              maxlength: '256'
            },
            rules: [{ required: false, message: '请输入' }]
          },
          {
            label: '启用',
            slotName: 'state',
            rules: [{ required: false, message: '请选择' }]
          }
        ]
      },
      formOption: {
        listTypes: {
          sysCodeList: [],
          stateList: getDictionaryListFromType('nav_state'),
          typeList: getDictionaryListFromType('nav_type')
        },
        isNeed: true,
        formData: {},
        formItems: [
          {
            label: '导航Code',
            prop: 'code',
            type: 'input'
          },
          {
            label: '导航名称',
            prop: 'name',
            type: 'input'
          },

          {
            label: '所属组织',
            prop: 'organizationId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList'
          },
          {
            label: '导航类型',
            prop: 'type',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'typeList'
          },
          {
            label: '引用门户',
            prop: 'pageCode',
            type: 'input',
            bind: {
              placeholder: '请输入引用门户Code'
            }
          },
          {
            label: '启用',
            prop: 'state',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'stateList'
          }
        ]
      },
      rules: {
        code: [{ required: true, message: '请输入栏目编号', trigger: 'change' }],
        name: [{ required: true, message: '请输入权栏目名称', trigger: 'change' }]
      },
      selectionList: [],
      tableOption: {
        maxHeight: 500,
        table: {
          total: 10,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonsConfig: { width: 200 },
          firstColumn: {
            type: 'selection',
            width: '80',
            label: '',
            fixed: true
          }
        },
        rowButtons: [
          {
            name: '预览',
            func: row => {
              const routeData = this.$router.resolve({
                path: '/navigationManage/navigation-preview', //跳转目标窗口的地址
                query: {
                  id: row.id, //括号内是要传递给新窗口的参数
                  title: row.name
                }
              })
              window.open(routeData.href, '_blank')
            }
          },
          {
            name: '编辑',
            func: (row, index, tableData) => {
              // 获取数据
              this.addDialogOption.addDialogtitle = '编辑'
              this.addDialogOption.addDialogVisible = true
              this.getInfoById(row.id)
            }
          },
          {
            name: '设计',
            func: (row, index, tableData) => {
              const routeData = this.$router.resolve({
                path: '/navigationManage/navigation-designer', //跳转目标窗口的地址
                query: {
                  id: row.id //括号内是要传递给新窗口的参数
                }
              })
              window.open(routeData.href, '_self')
              this.loadData()
            }
          },
          {
            name: '版本',
            func: (row, index, tableData) => {
              this.versionDialogOption.versionDialogVisible = true
              this.selectId = row.id
              this.selectName = row.name
              this.getVersion(row.code)
            }
          },
          {
            name: '引用记录',
            func: (row, index, tableData) => {
              this.refDialogOption.refDialogVisible = true
              this.getRefData(row.code)
            }
          },
          {
            name: '操作日志',
            func: (row, index, tableData) => {
              this.logDialogOption.logDialogVisible = true
              this.getLog(row.code)
            }
          }
        ],
        columns: [
          {
            label: '导航Code',
            minWidth: 200,
            align: 'center',
            prop: 'code'
          },
          {
            label: '导航名称',
            minWidth: 150,
            align: 'center',
            prop: 'name'
          },
          {
            label: '所属组织',
            prop: 'organizationName',
            type: 'input'
          },
          {
            label: '导航类型',
            align: 'center',
            minWidth: 150,
            prop: 'type',
            render: (text, row) => {
              const typeStr = getDictName('nav_type', String(text))
              return <span> {typeStr} </span>
            }
          },
          {
            label: '使用组织',
            align: 'center',
            minWidth: 100,
            prop: 'authOrganizations'
          },
          {
            label: '引用门户',
            align: 'center',
            minWidth: 150,
            prop: 'referencePortals'
          },
          {
            label: '启用',
            align: 'center',
            minWidth: 150,
            slotName: 'open'
          }
        ]
      }
    }
  },

  mounted() {
    this.getListBySysCodeList()
  },
  async activated() {
    this.loadData()
    userBussOrganName(this.$store.state.user.buss_organ_id).then(res => {
      this.currentOrgName = res.result[0].orgname
    })
  },
  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['portal'] }).then(res => {
        if (res.code === 200) {
          this.addDialogOption.listTypes.sysCodeList = res.result
          this.formOption.listTypes.sysCodeList = res.result
        }
      })
    },
    getRefData(code) {
      this.code = code
      delete this.refDialogOption.formOption.formData.operation
      this.$commonGet('navigation', 'quoteRecord', {
        navCode: code,
        pageNum: this.refDialogOption.tableOption.table.pageNum,
        pageSize: this.refDialogOption.tableOption.table.pageSize,
        ...this.refDialogOption.formOption.formData
      }).then(res => {
        this.refDialogOption.tableOption.table.data = res.result ? res.result.rows : []
        this.refDialogOption.tableOption.table.total = res.result ? res.result.total : 0
      })
    },
    changeState(newState, id) {
      if (newState === 'enable') {
        // 启用
        this.$commonGet('navigation', 'enable', { id: id }).then(res => {
          if (res.code === 200) {
            this.$message({
              message: '启用成功',
              type: 'success'
            })
          } else {
            this.$message({
              message: res.message,
              type: 'success'
            })
          }
        })
      } else {
        // 禁用
        this.$commonGet('navigation', 'disable', { id: id }).then(res => {
          if (res.code === 200) {
            this.$message({
              message: '禁用成功',
              type: 'success'
            })
          } else {
            this.$message({
              message: res.message,
              type: 'success'
            })
          }
        })
      }
    },
    getLog(code) {
      this.code = code
      delete this.logDialogOption.formOption.formData.operation
      this.$commonGet('navigation', 'operLog', {
        navCode: code,
        pageNum: this.logDialogOption.tableOption.table.pageNum,
        pageSize: this.logDialogOption.tableOption.table.pageSize,
        ...this.logDialogOption.formOption.formData
      }).then(res => {
        if (res.result && res.code === 200) {
          this.logDialogOption.tableOption.table.data = res.result.rows
          this.logDialogOption.tableOption.table.total = res.result.total
        } else {
          this.logDialogOption.tableOption.table.data = []
          this.logDialogOption.tableOption.table.total = 0
        }
      })
    },
    getVersion(code) {
      this.code = code
      delete this.versionDialogOption.formOption.formData.operation
      this.$commonGet('navigation', 'getVersionList', {
        code: code,
        pageNum: this.versionDialogOption.tableOption.table.pageNum,
        pageSize: this.versionDialogOption.tableOption.table.pageSize,
        ...this.versionDialogOption.formOption.formData
      }).then(res => {
        if (res.result && res.code === 200) {
          this.versionDialogOption.tableOption.table.data = res.result.rows
          this.versionDialogOption.tableOption.table.total = res.result.total
        } else {
          this.versionDialogOption.tableOption.table.data = []
          this.versionDialogOption.tableOption.table.total = res.result.total
        }
      })
    },
    setOrg(orgs) {
      this.addDialogOption.addForm.authOrgList = []
      orgs.map(item => {
        this.addDialogOption.addForm.authOrgList.push({
          visibleOrgId: item.id,
          visibleOrgName: item.snameL2
        })
      })
      this.addDialogOption.addForm._authOrgList = orgs.map(item => item.id)
      if (!this.addDialogOption.addForm.authOrgList.length > 0) {
        this.addDialogOption.addForm.userList = ''
        this.addDialogOption.addForm.authUserList = []
      }
    },
    setUser(users) {
      const authUserList = []
      users.map(item => {
        const temp =
          this.addDialogOption.addForm.authUserList &&
          this.addDialogOption.addForm.authUserList.filter(o => {
            return o.userId === item.id
          })
        // 非新选中的用户则用原数据
        if (temp && temp.length > 0) {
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
      this.addDialogOption.addForm.authUserList = authUserList
    },
    authTypeChange(type) {
      if (type === 0) {
        this.addDialogOption.userChoiceDisabled = true
      } else {
        this.addDialogOption.userChoiceDisabled = false
      }
    },
    operationLog() {
      this.logDialogOption.logDialogVisible = true
      this.getLog(this.code)
    },
    logHandleCurrentChange(val) {
      this.logDialogOption.tableOption.table.pageNum = val
      this.getLog(this.code)
    },
    logHandleSizeChange(val) {
      this.logDialogOption.tableOption.table.pageSize = val
      this.getLog(this.code)
    },
    logFormResetClick() {
      this.logDialogOption.formOption.formData = {}
      this.logDialogOption.tableOption.table.pageNum = 1
      this.getLog(this.code)
    },
    logFormSearchClick() {
      this.logDialogOption.tableOption.table.pageNum = 1
      this.getLog(this.code)
    },
    refHandleCurrentChange(val) {
      this.refDialogOption.tableOption.table.pageNum = val
      this.getRefData(this.code)
    },
    refHandleSizeChange(val) {
      this.refDialogOption.tableOption.table.pageSize = val
      this.getRefData(this.code)
    },
    refFormResetClick() {
      this.refDialogOption.formOption.formData = {}
      this.refDialogOption.tableOption.table.pageNum = 1
      this.getRefData(this.code)
    },
    refFormSearchClick() {
      this.refDialogOption.tableOption.table.pageNum = 1
      this.getRefData(this.code)
    },
    versionHandleCurrentChange(val) {
      this.versionDialogOption.tableOption.table.pageNum = val
      this.getVersion(this.code)
    },
    versionHandleSizeChange(val) {
      this.versionDialogOption.tableOption.table.pageSize = val
      this.getVersion(this.code)
    },
    versionFormResetClick() {
      this.versionDialogOption.formOption.formData = {}
      this.versionDialogOption.tableOption.table.pageNum = 1
      this.getVersion(this.code)
    },
    versionFormSearchClick() {
      this.versionDialogOption.tableOption.table.pageNum = 1
      this.getVersion(this.code)
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    // 选中列表
    handleSelectionChange(row, val) {
      this.selectionList = row
    },
    getInfoById(id) {
      const orgParentIds = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      this.$commonGet('navigation', 'getInfoById', { id: id, orgParentIds: orgParentIds }).then(res => {
        if (res.code === 200) {
          this.addDialogOption.addForm.orgId = this.addDialogOption.listTypes.sysCodeList[0]?.orgId
          this.addDialogOption.addForm.id = res.result.id
          this.addDialogOption.addForm.organizationId = res.result.organizationId
          this.addDialogOption.addForm.name = res.result.name
          this.addDialogOption.addForm.state = res.result.state
          this.addDialogOption.addForm.remark = res.result.remark
          this.addDialogOption.addForm.authOrgList = res.result.authOrgList ? res.result.authOrgList : []
          this.addDialogOption.addForm._authOrgList = res.result.authOrgList ? res.result.authOrgList.map(item => item.visibleOrgId) : []
          this.addDialogOption.addForm.authType = res.result.authType
          this.addDialogOption.addForm.authUserList = res.result.authUserList ? res.result.authUserList : []
          if (this.addDialogOption.addForm.authType) {
            this.addDialogOption.userChoiceDisabled = false
          }
          this.addDialogOption.addForm.userList = res.result.authUserList
            ? res.result.authUserList
                .map(item => {
                  return item.userId
                })
                .join(',')
            : ''
        }
      })
    },
    loadData() {
      const params = this.getQueryParams()
      this.$commonGet('navigation', 'list', params).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result ? res.result.rows : []
          this.tableOption.table.total = res.result ? res.result.total : 0
        }
      })
    },
    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
        // organizationId: this.$store.state.user.buss_organ_id
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.createTime
      delete params.publishTime
      this.exportParams = JSON.parse(JSON.stringify(params))
      return params
    },

    export() {
      delete this.exportParams.pageNum
      delete this.exportParams.pageSize
      this.$commonGet('article', 'export', this.exportParams, {
        responseType: 'blob'
      }).then(res => {
        filters.downloadFn(res, '导航列表导出.xlsx')
      })
    },
    // 跳转详情
    viewsDetail(row) {
      this.$router.push({ path: '/newsInformation/articleManage/articleModule/view-article', query: { id: row.id } })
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
    addNav() {
      this.addDialogOption.addDialogVisible = true
      this.addDialogOption.addDialogtitle = '新建'
      // 数据还原
      this.addDialogOption.addForm = {
        name: '',
        state: 'enable',
        authOrgList: [],
        authType: 1,
        userList: [],
        authUserList: [],
        remark: ''
      }
      if (this.formOption.listTypes.sysCodeList.length === 1) {
        this.addDialogOption.addForm.organizationId = this.formOption.listTypes.sysCodeList[0].orgId
      }
      this.$refs.addForm.getFormInstance().clearValidate()
      this.$refs.addForm.getFormInstance().resetFields()
    },
    saveNav() {
      debugger
      const param = this.addDialogOption.addForm
      const form = this.$refs['addForm']
      param.orgName = this.addDialogOption.listTypes.sysCodeList.find(item => {
        return item.orgId === param.organizationId
      })?.orgName
      this.$refs['addForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          if (param.id) {
            this.$commonPost('navigation', 'updateById', {
              ...this.addDialogOption.addForm,
              organizationId: param.organizationId,
              organizationName: param.orgName
            }).then(res => {
              if (res.code === 200) {
                this.addDialogOption.addDialogVisible = false
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                this.loadData()
              } else {
                this.$message({
                  message: res.message,
                  type: 'error'
                })
              }
            })
          } else {
            this.$commonPost('navigation', 'save', {
              ...this.addDialogOption.addForm,
              organizationId: param.organizationId,
              organizationName: param.orgName
            }).then(res => {
              if (res.code === 200) {
                this.$message({
                  message: '成功',
                  type: 'success'
                })
                const routeData = this.$router.resolve({
                  path: '/navigationManage/navigation-designer', //跳转目标窗口的地址
                  query: {
                    id: res.result //括号内是要传递给新窗口的参数
                  }
                })
                window.open(routeData.href, '_self')
                this.loadData()
              } else {
                this.$message({
                  message: res.message,
                  type: 'error'
                })
              }
            })
          }
        }
      })
    },
    // 批量删除
    delNav() {
      const _params = []
      this.selectionList.forEach(item => {
        _params.push(item.id)
      })
      this.$confirm('确定删除已选择的导航栏吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(q => {
          this.$commonPost('navigation', 'delById', _params).then(res => {
            if (res.code === 200) {
              this.$message({
                message: '删除成功',
                type: 'success'
              })
              this.loadData()
            }
          })
        })
        .catch(() => {})
    },
    countMaxHeight() {
      this.$nextTick(() => {
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>
<style lang="scss" scoped>
::v-deep .tr-block-form {
  padding: 0 20px;
}
.click {
  color: #00afff;
  cursor: pointer;
}
</style>
