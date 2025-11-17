<template>
  <card-title-new title="督办清单">
    <tr-search-form
      ref="searchForm"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <div class="tableBox">
      <tr-table
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :top-buttons="tableOption.topButtons"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :row-button-size="tableOption.table.rowButtonSize"
        :total="tableOption.table.total"
      >
      </tr-table>
    </div>
    <el-dialog title="创建督办清单类型" :visible.sync="addDialogOption.addDialogVisible">
      <base-tr-block-form
        ref="itemType"
        :span-size="3"
        :list-types="addDialogOption.listTypes"
        :form-items="addDialogOption.addFormItems"
        :data="addDialogOption.addForm"
      >
        <template #viewUserIdList>
          <tr-user-choice
            v-model="addDialogOption.addForm.viewUserIdList"
            :organization-select-root-node="true"
            :hide-code-column="true"
            class="approve-form__user-container"
            :multiple="true"
            btn-text="重新选择人员"
          ></tr-user-choice>
        </template>
        <template #editUserIdList>
          <tr-user-choice
            v-model="addDialogOption.addForm.editUserIdList"
            :organization-select-root-node="true"
            :hide-code-column="true"
            class="approve-form__user-container"
            :multiple="true"
            btn-text="重新选择人员"
          ></tr-user-choice>
        </template>
      </base-tr-block-form>
      <div>
        <el-button>取消</el-button>
        <el-button @click="saveInfo">保存</el-button>
      </div>
    </el-dialog>
    <inspect-list-dialog ref="inspectListDialog" :inspect-list-id="inspectListId"></inspect-list-dialog>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle.vue'
import { getDictionaryListFromType } from '@/utils'
import baseTrBlockForm from '@/components/base/baseTrBlockForm/index.vue'
import inspectListDialog from './components/supviseNoticeTableDialog.vue'

export default {
  name: 'index',
  components: { baseTrBlockForm, CardTitleNew, inspectListDialog },
  data() {
    return {
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {},
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 9,
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作',
            minWidth: 230 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '新建督办清单',
            title: '新建督办清单',
            type: 'primary', // 按钮类型
            func: () => {
              this.addDialogOption.addDialogVisible = true
              this.setUserInfo()
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '查看',
            title: '查看',
            disabled: row => {},
            func: row => {
              this.$router.push({
                path: '/superviseManage/itemService',
                query: {
                  id: row.id,
                  type: 'view'
                }
              })
            }
          },
          {
            name: '编辑',
            title: '编辑',
            disabled: row => {},
            func: (row, index, tableData) => {}
          },
          {
            name: '事项维护',
            title: '事项维护',
            func: row => {
              this.$router.push({
                path: '/superviseManage/itemService',
                query: {
                  id: row.id,
                  type: 'service'
                }
              })
            }
          },
          {
            name: '办结',
            title: '办结',
            show: row => {
              return row.state === 'progress'
            },
            func: () => {}
          },
          {
            name: '督办通知及报告',
            title: '督办通知及报告',
            show: row => {
              return row.state !== 'draft'
            },
            func: row => {
              this.inspectListId = row.id
              this.$refs.inspectListDialog.show()
            }
          },
          {
            name: '删除',
            title: '删除',
            show: row => {
              return row.state === 'draft'
            },
            func: row => {
              this.delInspectList(row)
            }
          }
        ],

        columns: [
          {
            label: '清单类型',
            minWidth: 180,
            align: 'center',
            prop: 'inspectListTypeName'
          },
          {
            label: '督办清单',
            minWidth: 180,
            align: 'center',
            prop: 'name'
          },
          {
            label: '年度',
            minWidth: 180,
            align: 'center',
            prop: 'belongYear'
          },
          {
            label: '状态',
            minWidth: 180,
            align: 'center',
            prop: 'stateName'
          },
          {
            label: '所属集团',
            minWidth: 180,
            align: 'center',
            prop: 'ownerOrgName'
          },
          {
            label: '创建人',
            minWidth: 180,
            align: 'center',
            prop: 'createByName'
          },
          {
            label: '创建时间',
            minWidth: 180,
            align: 'center',
            prop: 'createTime'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          InspectTypeList: []
        },
        formItems: [
          {
            label: '清单类型',
            prop: 'inspectListTypeId',
            type: 'select',
            labelKey: 'name',
            valueKey: 'id',
            listTypeName: 'InspectTypeList',
            labelWidth: '70px'
          },
          {
            label: '清单名称',
            prop: 'name',
            type: 'input'
          },
          {
            label: '年度',
            prop: 'belongYear',
            type: 'year'
          }
        ]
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
          ownerOrgList: [],
          feedbackTypeList: getDictionaryListFromType('feedback_type'),
          InspectTypeList: []
        },
        addForm: {
          editUserIdList: [],
          viewUserIdList: []
        },
        addFormItems: [
          {
            label: '督办所属单位',
            prop: 'ownerOrgId',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'ownerOrgList',
            span: 3,
            event: {
              change: value => {
                const _list = this.addDialogOption.listTypes.ownerOrgList.map(item => {
                  if (item.value === value) {
                    return item.label
                  }
                })
                this.addDialogOption.addForm.ownerOrgName = _list[0]
              }
            }
          },
          {
            label: '清单类型',
            prop: 'inspectListTypeId',
            type: 'select',
            labelKey: 'name',
            valueKey: 'id',
            listTypeName: 'InspectTypeList',
            span: 3
          },
          {
            label: '督办清单名称',
            prop: 'name',
            type: 'input',
            span: 3
          },
          {
            label: '年度',
            prop: 'belongYear',
            type: 'year',
            span: 3,
            bind: {
              valueFormat: 'yyyy'
            }
          },
          {
            label: '督办发起人',
            prop: 'startUserName',
            type: 'input',
            span: 1.5,
            bind: {
              readonly: true
            }
          },
          {
            label: '督办发起部门',
            prop: 'startUnitName',
            type: 'input',
            span: 1.5,
            bind: {
              readonly: true
            }
          },
          {
            label: '可编辑人员',
            prop: 'viewUserIdList',
            slotName: 'viewUserIdList',
            span: 3
          },
          {
            label: '可查看人员',
            prop: 'editUserIdList',
            slotName: 'editUserIdList',
            span: 3
          }
        ]
      },
      inspectListId: 0
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init() {
      this.getInspectList()
      this.getOrgList()
      this.loadData()
    },
    saveInfo() {
      const params = {
        ...this.addDialogOption.addForm
      }
      this.$commonPost('superviseManage', 'saveInspectList', params).then(res => {
        if (res.code === 200) {
          this.addDialogOption.addDialogVisible = false
          this.$message.success('新增成功')
          this.loadData()
        }
      })
    },
    getInspectList() {
      this.$commonGet('superviseManage', 'getInspectTypeList').then(res => {
        if (res.code === 200) {
          this.addDialogOption.listTypes.InspectTypeList = res.result
          this.formOption.listTypes.InspectTypeList = res.result
        }
      })
    },
    setUserInfo() {
      this.addDialogOption.addForm.startUnitName = this.$store.state.user.sysuser.allDeptId[0].orgPathNames
      this.addDialogOption.addForm.startUnitId = this.$store.state.user.sysuser.allDeptId[0].strId
      this.addDialogOption.addForm.startUserId = this.$store.state.user.sysuser.id
      this.addDialogOption.addForm.startUserName = this.$store.state.user.sysuser.name
    },
    getOrgList() {
      const obj = { ext1SplitList: ['inspect_manage'] }
      this.$commonPost('auth', 'roleOriginList', obj).then(resp => {
        if (resp.code == 200 && resp.result) {
          this.addDialogOption.listTypes.ownerOrgList = resp.result.map(item => {
            return {
              label: item.orgName,
              value: item.orgId
            }
          })
        }
      })
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.publishTime
      return params
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('superviseManage', 'getInspectList', params).then(res => {
        if (res.code === 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },
    delInspectList(row) {
      this.$confirm('请确认是否进行删除操作！', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('superviseManage', 'deleteInspectList', { id: row.id })
          .then(res => {
            if (res.code === 200) {
              this.$message.success('删除成功')
              this.loadData()
            }
          })
          .catch(resp => {
            this.$message.error(resp.msg)
          })
      })
    }
  }
}
</script>

<style scoped lang="scss">
.tableBox {
  padding: 0px 20px;
}
</style>
