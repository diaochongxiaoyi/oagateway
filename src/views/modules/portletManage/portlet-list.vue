<template>
  <div class="table-page">
    <!-- 搜索列表 -->
    <tr-search-form
      ref="searchForm"
      :form-items="formOption.formItems"
      :list-types="formOption.listTypes"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <!-- 操作行 -->
    <div>
      <!-- 新建导入行 -->
      <el-row style="display: flex; justify-content: flex-start">
        <el-button type="primary" @click="addPortlet()">新建</el-button>
        <el-button type="primary" @click="importPortlet()">导入</el-button>
        <el-button type="primary" @click="delPortlet">批量删除</el-button>
      </el-row>
      <br />
      <!-- 列表缩略图单选行 -->
      <el-row style="display: flex; justify-content: flex-end">
        <el-radio-group v-model="scanType">
          <el-radio label="list">列表查看</el-radio>
          <el-radio label="picture">缩略图查看</el-radio>
        </el-radio-group>
      </el-row>
    </div>
    <div class="table">
      <!-- 表格
      total显示总数
      selection-change设置了多选
      -->
      <tr-table
        v-if="scanType === 'list'"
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
        <!-- 列插槽实现启用禁用勾选 -->
        <template #open="{ scope }">
          <el-checkbox
            v-model="scope.row.state"
            true-label="enable"
            false-label="disable"
            @change="changeState(scope.row.state, scope.row.id)"
          ></el-checkbox>
        </template>
      </tr-table>
      <div v-else>
        <div class="card-table">
          <div v-for="item in tableOption.table.data" :key="item.id">
            <div class="card-item">
              <el-row style="height: 25px; margin-top: 5px">
                <span style="font-size: 12px; margin-left: 5px">{{ 'Code: ' + item.code }}</span>
                <el-dropdown class="more" trigger="click" size="primary" type="primary" placement="bottom">
                  <i class="el-icon-s-operation" />
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item>
                      <el-button
                        type="text"
                        @click="
                          showDialog = true
                          selectCode = item.code
                        "
                        >预览
                      </el-button>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <el-button type="text" @click="edit(item)">编辑 </el-button>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <el-button type="text" @click="design(item.code)">设计</el-button>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <el-button type="text" @click="_downloadJson(item.config, item.name)">导出</el-button>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <el-button
                        type="text"
                        @click="
                          versionDialogOption.versionDialogVisible = true
                          selectId = item.id
                          getVersion(item.code)
                        "
                        >版本
                      </el-button>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <el-button
                        type="text"
                        @click="
                          refDialogOption.refDialogVisible = true
                          getRef(item.code)
                        "
                        >引用记录
                      </el-button>
                    </el-dropdown-item>
                    <el-dropdown-item>
                      <el-button
                        type="text"
                        @click="
                          logDialogOption.logDialogVisible = true
                          getLog(item.code)
                        "
                        >操作日志
                      </el-button>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
                <!-- <i class="el-icon-s-operation more" @click="" /> -->
              </el-row>
              <el-image
                :src="item.logoUrl"
                fit="fill"
                :style="{
                  width: '300px',
                  marginLeft: '25px',
                  height: '150px',
                  opacity: 1
                }"
                draggable="false"
              >
                <div slot="placeholder" class="image-slot">加载中···</div>
              </el-image>
            </div>
            <el-row class="card-title">
              <span>{{ item.name }}</span>
            </el-row>
          </div>
        </div>
        <el-pagination
          :current-page.sync="tableOption.table.pageNum"
          :page-sizes="[5, 10, 15, 20]"
          :page-size="tableOption.table.pageSize"
          layout="total,sizes, prev, pager, next,jumper"
          :total="tableOption.table.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
      </div>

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
          :form-items="addDialogOption.addFormItems"
          :list-types="addDialogOption.listTypes"
          :data="addDialogOption.addForm"
        >
          <template #model>
            <el-select v-model="addDialogOption.addForm.modelCode" style="width: 100%" clearable>
              <el-option v-for="item in modelOptions" :key="item.id" :label="item.name" :value="item.code"> </el-option>
            </el-select>
          </template>
          <!-- 单选框插槽实现停用启用 -->
          <template #state>
            <el-radio v-model="addDialogOption.addForm.state" label="enable">启用</el-radio>
            <el-radio v-model="addDialogOption.addForm.state" label="disable">停用</el-radio>
          </template>
          <!-- 下拉框插槽实现使用组织选取 -->
          <template #organization>
            <el-col :span="10">
              <el-select v-model="addDialogOption.addForm.authType" @change="authTypeChange">
                <el-option label="所有组织" :value="0" :disabled="$store.state.user.buss_organ_id !== 1"> </el-option>
                <el-option label="指定组织" :value="1"> </el-option>
              </el-select>
            </el-col>
            <el-col :span="14">
              <base-organization-choice
                :id="1"
                v-model="addDialogOption.addForm._authOrgList"
                multiple
                :disabled="addDialogOption.userChoiceDisabled"
                @getOrgInfo="setOrg"
              ></base-organization-choice>
            </el-col>
          </template>
          <!-- 授权人员选择插槽 -->
          <template #user>
            <!-- 封装组件集团用户选取 -->
            <base-mut-user-choice
              v-model="addDialogOption.addForm.userList"
              multiple
              :org-id="1"
              @selectData="setUser"
            ></base-mut-user-choice>
          </template>
          <template #file>
            <span v-if="!addDialogOption.addForm.type || addDialogOption.addForm.type === ''">请先选择组件类型再上传</span>
            <accessory-json
              v-else
              v-model="addDialogOption.addForm.file"
              title=""
              :limit="1"
              show-upload
              accept=".json"
              @updateFileData="setFile"
            ></accessory-json>
          </template>
        </base-tr-block-form>
        <span slot="footer" class="dialog-footer">
          <el-button type="primary" @click="savePortlet()">保 存</el-button>
        </span>
      </el-dialog>
      <!-- 操作日志 -->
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
      <!-- 引用记录 -->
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
      <!-- 版本查看 -->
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
    <!-- 组件预览弹窗 -->
    <portlet-preview v-if="showDialog" :show-dialog="showDialog" :code="selectCode" @closeDialog="closeDialog"></portlet-preview>
    <!-- 版本中查看历史版本对比的弹窗 -->
    <portlet-compare
      v-if="showCompareDialog"
      :id="selectId"
      :show-dialog="showCompareDialog"
      :history-id="historyId"
      @closeDialog="closeCompareDialog"
    ></portlet-compare>
  </div>
</template>
<config>
  {
      "title": "组件列表"
  }
  </config>
<script>
import filters from '@/utils/filters'
import { userBussOrganName } from '@jxcc/tr-plugin-api'
import { getDictionaryListFromType, getDictName, downloadJson } from '@/utils'
import PortletPreview from './portlet-preview.vue'
import PortletCompare from './portlet-compare.vue'
import AccessoryJson from '@/components/AccessoryJson'
import baseTrBlockForm from '@/components/base/baseTrBlockForm'
import { transType } from './transType'
export default {
  name: 'portlet-list',
  components: {
    PortletPreview,
    PortletCompare,
    AccessoryJson,
    baseTrBlockForm
  },
  data() {
    return {
      modelOptions: [],
      importConfig: {},
      currentOrgName: '',
      showCompareDialog: false,
      showDialog: false,
      scanType: 'list',
      orgId: this.$store.state.user.buss_organ_id,
      dialogForm: {},
      selectId: null,
      historyId: null,
      selectCode: null,
      dialog: false,
      options: [],
      code: '',
      //导出参数，为上一次查询时查询表单的内容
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
            total: 0,
            // 当前页
            data: [],
            pageNum: 1,
            pageSize: 10
          },
          rowButtons: [
            {
              name: '查看',
              func: row => {
                this.historyId = row.id
                this.showCompareDialog = true
              }
            },
            {
              name: '还原',
              func: row => {
                this.$commonGet('portlet', 'restore', { id: row.id }).then(res => {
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
              label: '组件Code',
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
              label: '组件名称',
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
            total: 0,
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
              label: '组件code',
              align: 'center',
              minWidth: 100,
              prop: 'portletCode'
            },
            {
              label: '组件名称',
              align: 'center',
              minWidth: 150,
              prop: 'portletName'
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
            total: 0,
            // 当前页
            data: [],
            pageNum: 1,
            pageSize: 10
          },
          rowButtons: [
            {
              name: '查看',
              func: {}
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
              label: '组件code',
              align: 'center',
              minWidth: 100,
              prop: 'portletCode'
            },
            {
              label: '组件名称',
              align: 'center',
              minWidth: 150,
              prop: 'portletName'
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
        //用于判断公司组织选取组件是否可用
        userChoiceDisabled: false,
        addDialogtitle: '新建',
        addDialogVisible: false,
        addDialogWidth: '700px',
        //每行的组件数
        spanSize: 1,
        listTypes: {
          sysCodeList: []
          // state: getDictionaryListFromType('state')
          // modelList: []
        },
        addForm: {
          name: '',
          state: 'enable',
          organizationId: [],
          authOrgList: [],
          authType: 1,
          userList: [],
          authUserList: [],
          remark: '',
          modelCode: '',
          type: ''
        },
        addFormItems: [
          {
            label: '组件名称',
            prop: 'name',
            type: 'input',
            rules: [{ required: true, message: '请先输入组件名称', trigger: 'change' }]
          },
          {
            label: '组件类型',
            prop: 'type',
            type: 'cascader',
            disable: false,
            bind: {
              options: getDictionaryListFromType('portlet_type'),
              props: { children: 'child' }
            },
            event: {
              change: val => {
                this.setModelList(val)
              }
            },
            rules: [{ required: true, message: '请先选择组件类型', trigger: 'change' }]
          },
          {
            label: '所属组织',
            prop: 'organizationId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            disable: false,
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织'
            },
            rules: [{ required: true, message: '请输入' }]
          },
          {
            label: '选择模板',
            type: 'select',
            slotName: 'model',
            show: true
          },
          {
            label: '使用组织',
            slotName: 'organization',
            rules: [{ required: false, message: '请先选择使用组织' }]
          },
          {
            label: '使用人员',
            slotName: 'user'
          },
          {
            label: '备注',
            prop: 'remark',
            type: 'input',
            rules: [{ required: false, message: '请先输入备注' }]
          },
          {
            label: '启用',
            slotName: 'state',
            rules: [{ required: false, message: '请先选择是否启用' }]
          },
          {
            label: '组件文件',
            slotName: 'file',
            prop: 'file',
            show: false,
            rules: [{ required: true, message: '请先选择组件文件' }]
          }
        ]
      },
      // 搜索表单的配置
      formOption: {
        listTypes: {
          stateList: getDictionaryListFromType('portlet_state'),
          typeList: getDictionaryListFromType('portlet_type'),
          sysCodeList: []
        },
        isNeed: true,
        formData: {},
        formItems: [
          {
            label: '组件code',
            prop: 'code',
            type: 'input'
          },
          {
            label: '组件名称',
            prop: 'name',
            type: 'input'
          },
          {
            label: '所属组织：',
            prop: 'organizationId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList'
          },
          {
            label: '组件类型',
            prop: 'parentType',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'typeList'
          },
          {
            label: '引用门户',
            prop: 'pageCode',
            type: 'input'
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
              this.showDialog = true
              this.selectCode = row.code
            }
          },
          {
            name: '编辑',
            func: (row, index, tableData) => {
              // 获取数据
              this.edit(row)
            }
          },
          {
            name: '设计',
            func: (row, index, tableData) => {
              this.design(row.code)
            }
          },
          {
            name: '版本',
            func: (row, index, tableData) => {
              this.versionDialogOption.versionDialogVisible = true
              this.selectId = row.id
              this.getVersion(row.code)
            }
          },
          {
            name: '引用记录',
            func: (row, index, tableData) => {
              this.refDialogOption.refDialogVisible = true
              this.getRef(row.code)
            }
          },
          {
            name: '操作日志',
            func: (row, index, tableData) => {
              this.logDialogOption.logDialogVisible = true
              this.getLog(row.code)
            }
          },
          {
            name: '导出',
            func: row => {
              downloadJson(row.config, row.name)
            }
          }
        ],
        columns: [
          {
            label: '组件code',
            minWidth: 200,
            align: 'center',
            prop: 'code'
          },
          {
            label: '组件名称',
            minWidth: 150,
            align: 'center',
            prop: 'name'
          },
          {
            label: '组件类型',
            align: 'center',
            minWidth: 150,
            prop: 'type',
            render: (text, row) => {
              const typeStr = this.getPortletType(String(text))
              return <span> {typeStr} </span>
            }
          },
          {
            label: '所属组织',
            align: 'center',
            minWidth: 100,
            prop: 'organizationName'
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
    userBussOrganName(this.$store.state.user.buss_organ_id).then(res => {
      this.currentOrgName = res.result[0].orgname
    })
    this.loadData()
  },
  methods: {
    _downloadJson(config, name) {
      downloadJson(config, name)
    },
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['portal'] }).then(res => {
        if (res.code === 200) {
          this.addDialogOption.listTypes.sysCodeList = res.result
          this.formOption.listTypes.sysCodeList = res.result
        }
      })
    },
    edit(item) {
      this.addDialogOption.addDialogtitle = '编辑'
      this.addDialogOption.addFormItems[7].show = false
      this.addDialogOption.addFormItems[2].disabled = true
      this.addDialogOption.addFormItems[1].disabled = true
      this.addDialogOption.addForm.modelCode = ''
      this.getInfoById(item.id)
      this.$nextTick(() => {
        this.addDialogOption.addDialogVisible = true
      })
    },
    setModelList(val) {
      if (val instanceof Array && val.length > 0)
        this.$commonGet('designManage', 'getAllComponentsList', {
          type: val[1],
          organizationId: this.$store.state.user.buss_organ_id
        }).then(res => {
          if (res.code === 200) {
            this.$nextTick(() => {
              this.modelOptions = res.result ? res.result.rows : []
            })
          }
        })
      else this.modelOptions = []
    },
    async setFile(val) {
      let temp = {}
      // 当选择文件后，使用FileReader API读取文件，返回数据
      const reader = new FileReader()
      reader.readAsText(val.file)
      reader.onload = event => {
        try {
          temp = JSON.parse(event.target.result)
          const configJson = JSON.parse(temp)
          if (
            configJson.type === transType(this.addDialogOption.addForm.type[1]) ||
            (configJson.type === 'customComponent' && this.addDialogOption.addForm.type[0] === 'TBZJ')
          )
            this.importConfig = temp
          else {
            console.log(configJson.type)
            console.log(this.addDialogOption.addForm.type[1])
            this.addDialogOption.addForm.file = []
            this.$message({
              type: 'error',
              message: '组件类型与文件不匹配或未选择组件类型，请重新导入。'
            })
          }
          // 导入成功
        } catch (e) {
          this.addDialogOption.addForm.file = []
          this.$message({
            type: 'error',
            message: '文件导入失败,非组件Json文件'
          })
          throw new Error(e)
        }
      }
    },
    importPortlet() {
      this.addDialogOption.addDialogtitle = '导入'
      this.addDialogOption.addFormItems[7].show = true
      this.addDialogOption.addDialogVisible = true
      this.addDialogOption.addFormItems[2].show = false
      this.addDialogOption.addFormItems[1].disabled = false
      // 数据还原
      this.addDialogOption.addForm = {
        name: '',
        state: 'enable',
        organizationId: [],
        authOrgList: [],
        authType: 1,
        userList: [],
        authUserList: [],
        remark: '',
        file: [],
        modelCode: ''
      }
    },
    design(code) {
      debugger
      const query = {
        code: code //括号内是要传递给新窗口的参数
      }
      this.$store.commit('dashboard/resetStoreData')
      this.$router.push({
        path: '/portletManage/portlet-designer',
        query: query
      })
    },
    closeDialog() {
      this.showDialog = false
    },
    //关闭查看历史版本的弹窗
    closeCompareDialog() {
      this.showCompareDialog = false
    },
    //组件类型有两层字典，需特殊处理
    getPortletType(text) {
      if (text !== null) {
        const fixedText = text.split('_')
        const typeList = getDictionaryListFromType('portlet_type')
        const firstNode = typeList.filter(o => {
          return o.value === fixedText[0]
        })
        if (firstNode.length > 0) {
          const result = firstNode[0].child.filter(o => {
            return o.value === text
          })
          if (result.length > 0) return result[0].label
          else return ''
        } else return ''
      } else return ''
    },
    //选择启用禁用
    changeState(newState, id) {
      if (newState === 'enable') {
        // 启用
        this.$commonGet('portlet', 'enable', { id: id }).then(res => {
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
        this.$commonGet('portlet', 'disable', { id: id }).then(res => {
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
    //获取该组件操作日志
    getLog(code) {
      this.code = code
      delete this.logDialogOption.formOption.formData.operation
      this.$commonGet('portlet', 'operLog', {
        portletCode: code,
        ageNum: this.logDialogOption.tableOption.table.pageNum,
        pageSize: this.logDialogOption.tableOption.table.pageSize,
        ...this.logDialogOption.formOption.formData
      }).then(res => {
        if (res.code === 200) {
          this.logDialogOption.tableOption.table.data = res.result ? res.result.rows : []
          this.logDialogOption.tableOption.table.total = res.result ? res.result.total : 0
        }
      })
    },
    //获取组件历史版本数据
    getVersion(code) {
      this.code = code
      delete this.versionDialogOption.formOption.formData.operation
      this.$commonGet('portlet', 'getVersionList', {
        code: code,
        pageNum: this.versionDialogOption.tableOption.table.pageNum,
        pageSize: this.versionDialogOption.tableOption.table.pageSize,
        ...this.versionDialogOption.formOption.formData
      }).then(res => {
        if (res.code === 200) {
          this.versionDialogOption.tableOption.table.data = res.result ? res.result.rows : []
          this.versionDialogOption.tableOption.table.total = res.result ? res.result.total : 0
        }
      })
    },
    // 获取组件引用记录
    getRef(code) {
      this.code = code
      delete this.refDialogOption.formOption.formData.operation
      this.$commonGet('portlet', 'quoteRecord', {
        portletCode: code,
        pageNum: this.refDialogOption.tableOption.table.pageNum,
        pageSize: this.refDialogOption.tableOption.table.pageSize,
        ...this.refDialogOption.formOption.formData
      }).then(res => {
        if (res.code === 200) {
          this.refDialogOption.tableOption.table.data = res.result ? res.result.rows : []
          this.refDialogOption.tableOption.table.total = res.result ? res.result.total : 0
        }
      })
    },
    //获取公司组织的子组件中传回的选取列表
    setOrg(orgs) {
      this.addDialogOption.addForm.authOrgList = []
      orgs.map(item => {
        console.log(item)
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
    //获取公司用户的子组件中传回的选取用户
    setUser(users) {
      const authUserList = []

      users.map(item => {
        const temp = this.addDialogOption.addForm.authUserList.filter(o => {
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
      this.addDialogOption.addForm.authUserList = authUserList
    },
    //通过下拉选取指定组织来设置公司组织选取组件可用
    authTypeChange(type) {
      if (type === 0) {
        this.addDialogOption.userChoiceDisabled = true
      } else {
        this.addDialogOption.userChoiceDisabled = false
      }
    },
    //表格页码改变触发函数，应为日志表格中使用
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
    //表格页码改变触发函数，应为日志表格中使用
    refHandleCurrentChange(val) {
      this.refDialogOption.tableOption.table.pageNum = val
      this.getRef(this.code)
    },
    refHandleSizeChange(val) {
      this.refDialogOption.tableOption.table.pageSize = val
      this.getRef(this.code)
    },
    refFormResetClick() {
      this.refDialogOption.formOption.formData = {}
      this.refDialogOption.tableOption.table.pageNum = 1
      this.getRef(this.code)
    },
    refFormSearchClick() {
      this.refDialogOption.tableOption.table.pageNum = 1
      this.getRef(this.code)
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
    //组件表中多选触发函数
    handleSelectionChange(row, val) {
      console.log(row, val, 12)
      this.selectionList = row
    },
    //修改当前组件信息，与添加组件使用同一弹框表单
    getInfoById(id) {
      // this.$refs['addForm'].$refs['tr-block-form'].clearValidate()
      this.$commonGet('portlet', 'getInfoById', { id: id }).then(res => {
        if (res.code === 200) {
          this.addDialogOption.addForm.id = res.result.id
          this.addDialogOption.addForm.name = res.result.name
          this.addDialogOption.addForm.organizationId = res.result.organizationId
          this.addDialogOption.addForm.state = res.result.state
          this.addDialogOption.addForm.remark = res.result.remark
          this.addDialogOption.addForm.authOrgList = res.result.authOrgList ? res.result.authOrgList : []
          this.addDialogOption.addForm._authOrgList = res.result.authOrgList ? res.result.authOrgList.map(item => item.visibleOrgId) : []
          this.addDialogOption.addForm.authType = res.result.authType
          this.addDialogOption.addForm.type = res.result.type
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
    //加载组件列表
    loadData() {
      const params = this.getQueryParams()
      this.$commonGet('portlet', 'list', params).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result ? res.result.rows : []
          this.tableOption.table.total = res.result ? res.result.total : 0
        }
      })
    },
    //加载组件列表时的参数设置，与搜索表单进行组合实现查询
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
    //导出当前查询到的所有组件列表信息
    export() {
      delete this.exportParams.pageNum
      delete this.exportParams.pageSize
      //使用上一次查询时的表单内容作为本次查询的参数
      this.$commonGet('article', 'export', this.exportParams, {
        responseType: 'blob'
      }).then(res => {
        filters.downloadFn(res, '组件列表导出.xlsx')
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
    //表格页面条数变化的触发函数
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },
    addPortlet() {
      this.addDialogOption.addDialogtitle = '新建'
      this.addDialogOption.addDialogVisible = true
      this.addDialogOption.addFormItems[7].show = false
      this.addDialogOption.addFormItems[2].disabled = false
      this.addDialogOption.addFormItems[1].disabled = false
      // 数据还原
      this.addDialogOption.addForm = {
        name: '',
        state: 'enable',
        authOrgList: [],
        authType: 1,
        userList: [],
        authUserList: [],
        remark: '',
        modelCode: ''
      }
      if (this.formOption.listTypes.sysCodeList.length === 1) {
        this.addDialogOption.addForm.organizationId = this.formOption.listTypes.sysCodeList[0].orgId
      }
      // setTimeout(() => {
      //   this.$refs['addForm'].$refs['tr-block-form'].validate()
      // }, 100)
    },
    savePortlet() {
      this.$refs['addForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          if (this.addDialogOption.addDialogtitle === '导入') this.import()
          else this.save()
        }
      })
    },
    import() {
      const param = this.addDialogOption.addForm
      if (param.type instanceof Array) {
        param.type = param.type[param.type.length - 1]
      }
      this.$commonPost('portlet', 'frontImport', {
        ...this.addDialogOption.addForm,
        organizationId: this.$store.state.user.buss_organ_id,
        organizationName: this.currentOrgName,
        config: this.importConfig
      }).then(res => {
        if (res.code === 200) {
          this.addDialogOption.addDialogVisible = false
          this.jumpDesign(res.result.code)
        } else {
          this.$message({
            type: 'error',
            message: res.message
          })
        }
      })
    },
    save() {
      const param = this.addDialogOption.addForm
      param.organizationName = this.addDialogOption.listTypes.sysCodeList.find(item => {
        return item.orgId === param.organizationId
      })?.orgName
      if (param.type instanceof Array) {
        param.type = param.type[param.type.length - 1]
      }
      debugger
      if (param.id) {
        this.$commonPost('portlet', 'updateById', {
          ...this.addDialogOption.addForm
        }).then(res => {
          if (res.code === 200) {
            this.$message({
              message: '成功',
              type: 'success'
            })
            this.addDialogOption.addDialogVisible = false
            this.loadData()
          } else {
            this.$message({
              message: res.message,
              type: 'error'
            })
          }
        })
      } else {
        this.$commonPost('portlet', 'save', {
          ...this.addDialogOption.addForm
        }).then(res => {
          if (res.code === 200) {
            this.$message({
              message: '成功',
              type: 'success'
            })
            this.addDialogOption.addDialogVisible = false
            this.jumpDesign(res.result.code)
            this.loadData()
          } else {
            this.$message({
              message: res.message,
              type: 'error'
            })
          }
        })
      }
    },
    jumpDesign(code) {
      const query = {
        code: code, //括号内是要传递给新窗口的参数
        modelCode: this.addDialogOption.addForm.modelCode
      }
      this.$store.commit('dashboard/resetStoreData')
      this.$router.push({
        path: '/portletManage/portlet-designer',
        query: query
      })
    },
    // 批量删除
    delPortlet() {
      const _params = []
      this.selectionList.forEach(item => {
        _params.push(item.id)
      })
      this.$confirm('确定删除已选择的组件吗?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(q => {
          this.$commonPost('portlet', 'delById', _params).then(res => {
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
::v-deep .tr-block-form {
  padding: 0 20px;
}
.click {
  color: #00afff;
  cursor: pointer;
}
.card-table {
  min-height: 500px;
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(370px, 1fr));
  grid-template-rows: repeat(auto-fit, minmax(220px, 1fr));
  align-items: center;
  .card-item {
    background-color: whitesmoke;
    width: 350px;
    height: 200px;
    .more {
      left: 330px;
      top: 5px;
      position: absolute;
    }
  }
  .card-title {
    height: 40px;
    width: 350px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
