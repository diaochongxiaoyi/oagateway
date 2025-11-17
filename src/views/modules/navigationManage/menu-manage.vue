<!-- eslint-disable vue/no-v-for-template-key -->
<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-02-26 14:45:56
-->
<template>
  <div class="page-wrapper" style="padding-bottom: 100px">
    <div class="container">
      <div class="menu">
        <span style="font-size: 14px">所属组织：</span
        ><el-select v-model="organizationId" placeholder="请选择" @change="changeOrg">
          <el-option v-for="item in sysCodeList" :key="item.orgId" :label="item.orgName" :value="item.orgId"> </el-option>
        </el-select>
      </div>
      <div class="buttons">
        <el-button type="primary" @click="show('addClass', null)">新建分类</el-button>
        <el-button type="primary" @click="show('addCategory', null)">新建模块</el-button>
        <el-button
          type="primary"
          @click="
            logDialogOption.logDialogVisible = true
            getLog()
          "
          >操作日志</el-button
        >
        <el-button type="primary" @click="delet()">删除</el-button>
      </div>
      <!-- 新建分类/修改分类弹窗 -->
      <el-dialog
        show-close
        :close-on-click-modal="false"
        :title="tag === 0 ? addClassOption.addClasstitle : '修改分类名称'"
        :visible.sync="addClassOption.addClassVisible"
        :width="addClassOption.addClassWidth"
      >
        <tr-block-form
          ref="add-class"
          :span-size="addClassOption.spanSize"
          :form-items="addClassOption.addFormItems"
          :data="addClassOption.addForm"
          :list-types="addClassOption.listTypes"
        >
          <template #state>
            <el-radio v-model="addClassOption.addForm.state" :label="0">启用</el-radio>
            <el-radio v-model="addClassOption.addForm.state" :label="1">停用</el-radio>
          </template>
        </tr-block-form>
        <span slot="footer" class="dialog-footer">
          <tr-button :time="time" type="primary" @click="tag === 0 ? confirm('addClass', tag) : confirm('editClass', tag)">
            {{ tag === 0 ? '保 存' : '修 改' }}
          </tr-button>
        </span>
      </el-dialog>
      <!-- 新建模块 -->
      <el-dialog
        show-close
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
          <template #categoriesClass>
            <!-- 使用 v-for 循环遍历新建分类的标题作为下拉选项 -->
            <el-select v-model="addDialogOption.addForm.parentId" placeholder="请选择" style="width: 100%">
              <el-option v-for="category in menus" :key="category.id" :label="category.name" :value="category.id" />
            </el-select>
          </template>
          <template #moduleType>
            <el-radio v-model="addDialogOption.addForm.moduleType" :label="0">内部应用</el-radio>
            <el-radio v-model="addDialogOption.addForm.moduleType" :label="1">业务系统</el-radio>
            <el-radio v-model="addDialogOption.addForm.moduleType" :label="2">第三方链接</el-radio>
            <el-radio v-model="addDialogOption.addForm.moduleType" :label="3">门户页面</el-radio>
          </template>
          <template #appSlot>
            <el-input v-model="appDialogOption.input1" placeholder="请选择应用" class="cursorPointer" readonly @focus="getapp()">
              <i slot="suffix" class="el-icon-search" @click="getapp()"></i>
            </el-input>
          </template>
          <template #state>
            <el-radio v-model="addDialogOption.addForm.state" :label="0">启用</el-radio>
            <el-radio v-model="addDialogOption.addForm.state" :label="1">停用</el-radio>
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
        </tr-block-form>
        <span slot="footer" class="dialog-footer">
          <tr-button
            :time="time"
            type="primary"
            @click.stop="
              addDialogOption.addDialogVisible = false
              tag === 0 ? confirm('addCategory', tag) : confirm('editCategory', tag)
            "
            >保 存</tr-button
          >
        </span>
      </el-dialog>
      <!-- 应用选择 -->
      <el-dialog
        show-close
        :close-on-click-modal="false"
        :title="appDialogOption.appDialogtitle"
        :visible.sync="appDialogOption.appDialogVisible"
        :width="appDialogOption.appDialogWidth"
      >
        <div class="tr-comm-list-tree-table">
          <div clsaa="top-container"></div>
          <div class="bottom-container">
            <div class="treeBox">
              <div class="tree-header">
                <el-input v-model="systemFilter" clearable placeholder="搜索系统..."></el-input>
              </div>
              <div class="tree-scroll">
                <el-tree
                  ref="treeRef"
                  :data="treeData"
                  node-key="id"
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
          <el-button style="margin-top: 50px" type="primary" @click="addApp()">保 存</el-button>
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
    </div>
    <!-- 下方分类 -->
    <div class="bottomclass">
      <template v-for="menu in menus">
        <card-title
          :key="menu.id"
          :title="menu.name"
          :class="{ 'gray-card-title': menu.state === 1 }"
          @cardTitle="handleTitleClick(menu.id, true)"
        >
          <template #card-title-div>
            <div style="padding-left: 2px">
              <i class="el-icon-edit-outline" style="cursor: pointer" @click="show('editClass', menu.id)"></i>
              <el-checkbox v-model="menu.isCheck"></el-checkbox>
            </div>
          </template>
          <div v-for="item in menu.moduleList" :key="item.id" class="modules" style="display: inline-flex; margin-right: 20px">
            <el-checkbox v-model="item.isCheck" style="padding-right: 5px"> </el-checkbox>
            <span :class="{ 'gray-card-title': item.state === 1 }" style="cursor: pointer" @click="show('editCategory', item.id)">
              {{ item.name }}
            </span>
            <div style="padding: 0px 15px 0px 2px; vertical-align: middle">
              <i class="el-icon-s-tools" style="color: #409eff; cursor: pointer" @click="show('editCategory', item.id)"></i>
            </div>
          </div>
        </card-title>
      </template>
    </div>
  </div>
</template>
<config>
  {
  "title":"菜单管理"
  }
</config>
<script>
import GatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import { getDictionaryListFromType, getDictName } from '@/utils'
import CardTitle from '@/components/CardTitle.vue'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import menuManage from '../../../apis/modules/menuManage'
import listMixins from '@/mixins/list'
import store from '@/store'
// import { pages } from 'vue.config'
export default {
  name: 'menu-manage',
  components: {
    CardTitle,
    GatewayOrganChoice,
    GatewayUserChoice
  },
  mixins: [listMixins],
  data() {
    return {
      expandedKeys: [], // 用来存放需要展开的二级节点 id
      systemFilter: '',
      leafs: [],
      sysname: '',
      sysCodeList: [],
      organizationId: null,
      activeMenuIndex: '1',
      tag: 0,
      selectionList: [],
      filterText: '',
      time: 1500,

      menus: [],
      logDialogOption: {
        logDialogtitle: '操作日志查看',
        logDialogVisible: false,
        logDialogWidth: '1200px',
        formOption: {
          listTypes: {
            operationTypeList: getDictionaryListFromType('operation_log')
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
              label: '操作类型',
              align: 'center',
              minWidth: 150,
              prop: 'operationType',
              render: (text, row) => {
                const typeStr = getDictName('operation_log', String(text))
                return <span> {typeStr} </span>
              }
            },
            {
              label: '操作前',
              align: 'center',
              minWidth: 150,
              prop: 'operationBefore'
            },
            {
              label: '操作后',
              align: 'center',
              minWidth: 150,
              prop: 'operationAfter'
            }
          ]
        }
      },
      addDialogOption: {
        addDialogtitle: '新建模块',
        addDialogVisible: false,
        addDialogWidth: '700px',
        spanSize: 1,
        listTypes: {
          systemList: [],
          protalLists: []
        },
        addForm: {
          id: '',
          moduleType: null,
          state: 0,
          menuLevel: 2,
          name: '',
          moduleList: [],
          referenceBiz: '',
          referenceName: '',
          referenceUrl: '',
          categoriesClass: '',
          parentId: null
        },
        addFormItems: [
          {
            label: '模块类型',
            slotName: 'moduleType',
            rules: [{ required: true, message: '请输入模块类型', trigger: 'blur' }]
          },
          {
            label: '启用',
            slotName: 'state',
            rules: [{ required: true, message: '请选择', trigger: 'blur' }]
          },
          {
            label: '所属分类',
            // prop: 'categoriesClass',
            slotName: 'categoriesClass',
            bind: {
              placeholder: '请输入所属分类'
            },
            rules: [{ required: true, message: '请输入所属分类', trigger: 'blur' }]
          },
          {
            label: '模块名称',
            prop: 'name',
            bind: {
              placeholder: '请输入名称',
              maxlength: 20
            },
            type: 'input',
            rules: [{ required: true, message: '请输入名称', trigger: 'blur' }]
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
                this.addDialogOption.addForm.referenceUrl = target.entry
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
            prop: 'referenceUrl',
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
          }
        ]
      },
      addClassOption: {
        addClasstitle: '新建分类',
        addClassVisible: false,
        addClassWidth: '700px',
        spanSize: 1,
        addForm: {
          id: '',
          moduleType: null,
          state: 0,
          menuLevel: 1,
          name: '',
          moduleList: [],
          referenceBiz: '',
          referenceName: '',
          referenceUrl: '',
          parentId: 0
        },
        addFormItems: [
          {
            label: '分类名称',
            prop: 'name',
            bind: {
              placeholder: '请输入名称',
              maxlength: 20
            },
            type: 'input',
            rules: [{ required: true, message: '请输入名称' }]
          },
          {
            label: '启用',
            slotName: 'state',
            rules: [{ required: true, message: '请选择' }]
          }
        ]
      },
      appDialogOption: {
        appDialogtitle: '应用选择',
        appDialogVisible: false,
        appDialogWidth: '1000px',
        spanSize: 1,
        checkData: '',
        input1: [],
        names: [],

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
  watch: {
    menus: {
      handler(val) {},
      deep: true,
      immediate: true
    },
    filterText(val) {
      this.$refs.treeRef.fliter(val)
    }
  },
  async mounted() {
    await this.getListBySysCodeList()
    this.loadData()
  },
  methods: {
    async getListBySysCodeList() {
      return this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['portal'] }).then(res => {
        if (res.code === 200) {
          this.sysCodeList = res.result
          if (res.result.length) {
            this.organizationId = res.result[0].orgId
          }
        }
      })
    },
    handleTitleClick(id) {
      this.show('editClass', id)
    },
    //获取id

    //获取门户信息
    getProtal() {
      this.$commonGet('menuManage', 'portalPagesNew', {
        orgId: this.organizationId
      }).then(res => {
        if (res.code === 200) {
          this.addDialogOption.listTypes.protalLists = res.result
        }
      })
    },
    //获取业务系统
    getService() {
      this.$commonGet('base', 'getAllSys').then(res => {
        if (res.code === 200) {
          this.addDialogOption.listTypes.systemList = res.result
        }
      })
    },
    changeOrg() {
      this.loadData()
    },
    //刷新
    loadData() {
      this.$commonGet('menuManage', 'adminMenu', { orgId: this.organizationId }).then(res => {
        if (res.code === 200) {
          this.menus = res.result
        }
      })
    },
    //操作日志
    getLog() {
      delete this.logDialogOption.formOption.formData.operation
      const param = {
        pageNum: this.logDialogOption.tableOption.table.pageNum,
        pageSize: this.logDialogOption.tableOption.table.pageSize,
        ...this.logDialogOption.formOption.formData,
        menuOrgId: this.organizationId
      }
      if (!param.operationType) {
        delete param.operationType
      }
      this.$commonGet('menuManage', 'openLog', param).then(res => {
        if (res.result && res.code === 200) {
          this.logDialogOption.tableOption.table.data = res.result.rows
          this.logDialogOption.tableOption.table.total = res.result.total
        } else {
          this.logDialogOption.tableOption.table.data = []
          this.logDialogOption.tableOption.table.total = 0
        }
      })
    },
    operationLog() {
      this.logDialogOption.logDialogVisible = true
      this.getLog()
    },
    logHandleCurrentChange(val) {
      this.logDialogOption.tableOption.table.pageNum = val
      this.getLog()
    },
    appHandleCurrentChange(val) {
      // console.log('val= ', val, 'data= ', this.appDialogOption.tableOption.table.data)
      this.appDialogOption.tableOption.table.pageNum = val
      this.getapp()
    },
    logHandleSizeChange(val) {
      this.logDialogOption.tableOption.table.pageSize = val
      this.getLog()
    },
    appHandleSizeChange(val) {
      this.appDialogOption.tableOption.table.pageSize = val
      this.getapp()
    },
    logFormResetClick() {
      this.logDialogOption.formOption.formData = {}
      this.logDialogOption.tableOption.table.pageNum = 1
      this.getLog()
    },
    logFormSearchClick() {
      this.logDialogOption.tableOption.table.pageNum = 1
      this.getLog()
    },
    //新建/修改
    show(dialogType, id) {
      this.appDialogOption.input1 = []
      this.appDialogOption.checkData = []
      this.addDialogOption.addForm = {
        id: '',
        moduleType: null,
        state: 0,
        menuLevel: 2,
        name: '',
        moduleList: [],
        referenceBiz: '',
        referenceName: '',
        referenceUrl: '',
        categoriesClass: '',
        parentId: null
      }
      this.addClassOption.addForm = {
        id: '',
        moduleType: null,
        state: 0,
        menuLevel: 1,
        name: '',
        moduleList: [],
        referenceBiz: '',
        referenceName: '',
        referenceUrl: '',
        parentId: null
      }
      this.dialogType = dialogType
      if (this.dialogType === 'addClass') {
        this.addClassOption.addClassVisible = true
        this.tag = 0
      } else if (this.dialogType === 'editClass') {
        this.addClassOption.addClassVisible = true
        this.tag = 1
      } else if (this.dialogType === 'addCategory') {
        this.appDialogOption.tableOption.table.data = []
        this.addDialogOption.addDialogVisible = true
        this.appDialogOption.input1 = ''
        this.tag = 0
      } else {
        this.addDialogOption.addDialogVisible = true
        this.tag = 1
      }
      if (id) {
        this.fetchDetailById(dialogType, id)
      }
      this.getService()
      this.getProtal()
    },
    // 根据ID拉取详情 - 已删除父节点接口调用
    async fetchDetailById(dialogType, id) {
      this.dialogType = dialogType
      const resp = await trRequestGet(menuManage.getOneById, { id }).catch(console.log)
      if (resp && resp.result) {
        const respData = resp.result

        // 回显父类信息 - 仅保留自身信息回显，删除父节点接口调用
        if (respData.moduleType === 0) {
          this.addDialogOption.addForm.referenceName = respData.referenceName
          this.addDialogOption.addForm.referenceBiz = respData.referenceBiz
          this.addDialogOption.addForm.referenceUrl = respData.referenceUrl
        }

        // 区分类/菜单表单
        if (this.dialogType === 'editClass') {
          this.addClassOption.addForm = respData
          this.addClassOption.addForm.menuLevel = 1
        } else {
          this.addDialogOption.addForm = respData
          this.addDialogOption.addForm.menuLevel = 2
        }
        this.appDialogOption.input1 = respData.referenceName
      }
    },
    confirm(dialogType, tag) {
      this.dialogType = dialogType
      this.tag = tag
      const checkData = this.appDialogOption.checkData
      const params =
        this.dialogType === 'addClass' || this.dialogType === 'editClass' ? this.addClassOption.addForm : this.addDialogOption.addForm
      const apiName = this.tag === 0 ? 'save' : 'updateById'
      this.$refs[this.dialogType === 'addClass' || this.dialogType === 'editClass' ? 'add-class' : 'add-category'].$refs[
        'tr-block-form'
      ].validate((valid, err) => {
        if (valid) {
          //没有修改数 点击弹窗直接点确定
          const addForm = this.addDialogOption.addForm
          debugger
          this.$commonPost('menuManage', apiName, {
            ...params,
            menuOrgId: this.organizationId,
            type: parseInt(this.activeMenuIndex),
            referenceUserIds: addForm.moduleType == 2 ? addForm.referenceUserIds : '',
            referenceOrgIds: addForm.moduleType == 2 ? addForm.referenceOrgIds : '',
            ...(this.addDialogOption.addForm.moduleType == 0 && {
              referenceBiz: checkData.id ? checkData.id : addForm.referenceBiz,
              referenceSys: checkData.sysid ? checkData.sysid : addForm.referenceSys,
              referenceUrl: checkData.type ? (checkData.type === 'Menu' ? checkData.menuurl : checkData.uniqueq) : addForm.referenceUrl
            })
          })
            .then(res => {
              this.addDialogOption.addDialogVisible = false
              this.addClassOption.addClassVisible = false
              this.$emit('success')
              this.loadData()
            })
            .catch(console.log)
        } else {
          this.$message.error('请按要求填写！')
        }
      })
    },
    //应用选择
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
    },
    addApp() {
      if (!this.appDialogOption.checkData) {
        this.$message.warning(`请选择应用！`)
        return
      }
      const row = this.appDialogOption.checkData
      this.appDialogOption.tableOption.table.filteredList = []
      this.appDialogOption.appDialogVisible = false
    },
    //勾选
    handleSelectionChange(menus, selectionList) {
      this.menus.forEach(item => {
        if (item.isCheck === true) {
          this.selectionList.push(item)
        }
        if (item.moduleList?.length > 0) {
          item.moduleList.forEach(item => {
            if (item.isCheck === true) {
              this.selectionList.push(item)
            }
          })
        }
      })
    },
    //批量删除
    delet() {
      console.log(this.selectionList)
      this.handleSelectionChange()
      if (this.selectionList.length === 0) {
        this.$message.warning('请选择删除内容')
      } else {
        const _params = []
        this.selectionList.forEach(item => {
          _params.push(item.id)
        })
        this.$confirm('该菜单已有导航正在引用中，删除后将影响门户显示，请确认是否删除?', '删除提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(q => {
            this.$commonPost('menuManage', 'delFlagBatch', _params).then(res => {
              if (res.code === 200) {
                this.$message({
                  message: '删除成功',
                  type: 'success'
                })
                this.selectionList = []
                this.loadData()
              }
            })
          })
          .catch(() => {})
      }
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
    filterAllNodes(arr) {
      return arr.map(item => {
        if (item.children && item.children.length > 0) {
          item.children = this.filterAllNodes(item.children)
        }
        return item
      })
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
          }
        })
      })

      this.appDialogOption.tableOption.table.pageNum = 1
    },
    filterNode(value, data) {
      if (!value) return true
      return data.name.indexOf(value) !== -1
    }
  }
}
</script>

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
