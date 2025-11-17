<template>
  <div>
    <div class="top-title">
      <span class="span-title">公告审核</span>
    </div>
    <tr-search-form
      :form-items="searchFormOps.formItems"
      :list-types="searchFormOps.listTypes"
      :data="searchFormOps.data"
      @reset="handleResetClick"
      @search="handleSearchClick"
    />
    <tr-table
      ref="netDesignTable"
      class="all"
      :table="noticeTableOps"
      :columns="noticeTableOps.columns"
      :data="noticeTableOps.data"
      :page-num="noticeTableOps.pageNum"
      :top-buttons="noticeTableOps.topButtons"
      :max-height="noticeTableOps.maxHeight"
      :page-size="noticeTableOps.pageSize"
      :total="noticeTableOps.total"
      :row-buttons="noticeTableOps.rowButtons"
      show-pagination
      @size-change="handlePageSizeChange"
      @current-change="handlePageNumChange"
      @selection-change="selectionItem"
    >
    </tr-table>
    <el-dialog
      show-close
      :close-on-click-modal="false"
      :title="approveLogOption.logDialogtitle"
      :visible.sync="approveLogOption.logDialogVisible"
      :width="approveLogOption.logDialogWidth"
    >
      <tr-search-form
        ref="logSearchForm"
        :form-items="approveLogOption.formOption.formItems"
        :list-types="approveLogOption.formOption.listTypes"
        :data="approveLogOption.formOption.formData"
        @reset="logFormResetClick"
        @search="logFormSearchClick"
      />
      <tr-table
        :table="approveLogOption.tableOption.table"
        :data="approveLogOption.tableOption.table.data"
        :columns="approveLogOption.tableOption.columns"
        :row-buttons="approveLogOption.tableOption.rowButtons"
        :page-size="approveLogOption.tableOption.table.pageSize"
        :page-num="approveLogOption.tableOption.table.pageNum"
        show-pagination
        :total="approveLogOption.tableOption.table.total"
        :max-height="approveLogOption.tableOption.maxHeight"
        @current-change="logHandleCurrentChange"
        @size-change="logHandleSizeChange"
      />
    </el-dialog>
    <user-msg-dialog ref="userMsgDialog" :userid="userid"></user-msg-dialog>
  </div>
</template>
<config>
{
"title": "公告管理"
}
</config>
<script>
import { getDictionaryListFromType, getDictName } from '@/utils'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'
import UserMsgDialog from '@/views/modules/innerEmail/opreate/userMsgDialog.vue'
import CardTitle from '@/components/CardTitle.vue'

export default {
  name: 'index',
  components: { CardTitle, UserMsgDialog, IconPicker, AccessoryUpload },
  data() {
    return {
      userid: null,
      approveLogOption: {
        logDialogtitle: '审批记录查看',
        logDialogVisible: false,
        logDialogWidth: '1200px',
        formOption: {
          listTypes: {
            operationTypeList: [
              {
                label: '审批通过',
                value: 1
              },
              {
                label: '审批不通过',
                value: 0
              }
            ]
          },
          isNeed: true,
          formData: {},
          formItems: [
            {
              label: '操作时间',
              prop: 'approvalTime',
              type: 'daterange',
              begin: 'Start',
              end: 'End',
              bind: {
                rangeSeparator: '-',
                startPlaceholder: '开始日期',
                endPlaceholder: '结束日期',
                valueFormat: 'yyyy-MM-dd'
              }
            },
            {
              label: '操作者',
              prop: 'approvalName',
              type: 'input'
            },
            {
              label: '员工号',
              prop: 'approvalNo',
              type: 'input'
            },
            {
              label: '公告标题',
              prop: 'noticeTitle',
              type: 'input'
            },
            {
              label: '操作类型',
              prop: 'approvalPassFlag',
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
              prop: 'approvalTime'
            },
            {
              label: '操作者',
              minWidth: 150,
              align: 'center',
              prop: 'approvalName'
            },
            {
              label: '员工号',
              align: 'center',
              minWidth: 150,
              prop: 'approvalNo'
            },
            {
              label: '部门',
              align: 'center',
              minWidth: 150,
              prop: 'approvalDeptName'
            },
            {
              label: '公告标题',
              align: 'center',
              minWidth: 150,
              prop: 'noticeTitle'
            },
            {
              label: '操作类型',
              align: 'center',
              minWidth: 150,
              prop: 'approvalPassFlag',
              render: (text, row) => {
                return <span> {text === 1 ? '审批通过' : '审批不通过'} </span>
              }
            },
            {
              label: '审批说明',
              align: 'center',
              minWidth: 150,
              prop: 'approvalRemark'
            }
          ]
        }
      },
      searchFormOps: {
        data: {},
        listTypes: {
          stateList: getDictionaryListFromType('NoticeStatus'),
          categoryList: []
        },
        formItems: [
          {
            label: '公告标题：',
            prop: 'noticeTitle',
            bind: {
              placeholder: '请输入公告标题',
              clearable: true
            }
          },
          {
            label: '公告分类：',
            prop: 'categoryId',
            type: 'select',
            listTypeName: 'categoryList',
            bind: {
              placeholder: '请选择公告分类',
              clearable: true
            }
          },
          {
            label: '发布单位：',
            prop: 'ownerOrgName',
            bind: {
              placeholder: '请输入发布单位',
              clearable: true
            }
          },
          {
            label: '创建时间：',
            prop: 'createTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              startPlaceholder: '请选择开始日期',
              endPlaceholder: '请选择结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },
      noticeTableOps: {
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '公告标题',
            prop: 'noticeTitle',
            align: 'center',
            minWidth: '140',
            render: (text, row) => {
              return (
                <span style="cursor:pointer" onClick={event => this.handleJumpView(row, 1)}>
                  {text}
                </span>
              )
            }
          },
          {
            label: '发布人',
            align: 'center',
            minWidth: 150,
            prop: 'publisherName',
            render: (text, row) => {
              return (
                <div onClick={event => this.sendUserMsg(row)} class="arrow">
                  <i class="el-icon-user-solid online"></i>
                  <span>{text}</span>
                </div>
              )
            }
          },
          {
            label: '发布单位',
            prop: 'ownerOrgName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '公告分类',
            prop: 'categoryName',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '创建时间',
            prop: 'noticeCreateTime',
            align: 'center',
            minWidth: '140'
          },
          {
            label: '失效时间',
            prop: 'expireTime',
            align: 'center',
            minWidth: '140'
          }
        ],
        rowButtons: [
          {
            name: '审批',
            func: row => {
              this.handleJumpApprove(row)
            }
          }
        ],
        data: [],
        topButtons: [
          {
            name: '审批记录',
            title: '审批记录',
            func: () => {
              this.approveLogOption.logDialogVisible = true
              this.getLog()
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
      currentOrgId: this.$store.state.user.buss_organ_id,
      categoryVisible: false,
      form: {
        groupCategoryFlag: 0
      },
      rules: {
        categoryName: [{ required: true, message: '请输入分类名称', trigger: ['blur', 'change'] }],
        categorySort: [{ required: true, message: '请输入分类顺序', trigger: ['blur', 'change'] }],
        needApprovalFlag: [{ required: true, message: '请选择是否审核', trigger: 'change' }],
        groupCategoryFlag: [{ required: true, message: '请输入分类名称', trigger: 'change' }]
      },
      selectItem: []
    }
  },
  mounted() {
    this.getClassListInfo()
  },
  methods: {
    sendUserMsg(val) {
      this.userid = val.publisherId
      this.$refs.userMsgDialog.showDialog()
    },
    handleJumpView(item) {
      this.$router.push({
        path: '/innerNotice/noticeDetail',
        query: {
          id: item.noticeId,
          type: 'view'
        }
      })
    },
    handleJumpApprove(item) {
      this.$router.push({
        path: '/innerNotice/approveNoticeDetail',
        query: {
          id: item.noticeId
        }
      })
    },
    getClassListInfo() {
      this.$commonGet('innerNotice', 'getNoticeCategoryAllList').then(res => {
        if (res.code === 200 && res.result.length > 0) {
          const data = res.result
          const _list = []
          data.forEach(item => {
            const obj = {}
            obj.label = item.categoryName
            obj.value = item.id
            _list.push(obj)
          })
          this.searchFormOps.listTypes.categoryList = _list
          this.getList(true)
        }
      })
    },
    closeDialog() {
      this.form = {
        groupCategoryFlag: 0,
        categoryIcon: null
      }
    },
    handleResetClick() {
      this.searchFormOps.data = {}
      this.getList(true)
    },
    handleSearchClick() {
      this.getList(true)
    },
    handlePageSizeChange(curPageSize) {
      this.noticeTableOps.pageSize = curPageSize
      this.getList()
    },
    getList(refresh) {
      let params = this.getQueryParams(refresh)
      params = {
        ...params,
        // ownerOrgId: this.currentOrgId,
        approvalOperateFlag: 0
      }
      this.$commonGet('innerNotice', 'approveInfoList', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.noticeTableOps.data = res.result.rows
            this.noticeTableOps.total = res.result.total
          } else {
            this.noticeTableOps.data = []
            this.noticeTableOps.total = 0
          }
        }
      })
    },
    handlePageNumChange(curPageNum) {
      this.noticeTableOps.pageNum = curPageNum
      this.getList()
    },
    selectionItem(data) {
      this.selectItem = data
    },
    getQueryParams(refresh) {
      const { pageNum, pageSize } = this.noticeTableOps
      const { noticeTitle, categoryId, ownerOrgName, createTimeStart, createTimeEnd } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        noticeTitle,
        categoryId,
        ownerOrgName,
        createTimeStart,
        createTimeEnd
      }
    },
    //操作日志
    logFormResetClick() {
      this.approveLogOption.formOption.formData = {}
      this.approveLogOption.tableOption.table.pageNum = 1
      this.getLog()
    },
    logFormSearchClick() {
      this.approveLogOption.tableOption.table.pageNum = 1
      this.getLog()
    },
    getLog() {
      const _param = JSON.parse(JSON.stringify(this.approveLogOption.formOption.formData))
      delete _param.approvalTime
      this.$commonGet('innerNotice', 'approveInfoList', {
        pageNum: this.approveLogOption.tableOption.table.pageNum,
        pageSize: this.approveLogOption.tableOption.table.pageSize,
        ..._param,
        ownerOrgId: this.currentOrgId,
        approvalOperateFlag: 1
      }).then(res => {
        if (res.result && res.code === 200) {
          this.approveLogOption.tableOption.table.data = res.result.rows
          this.approveLogOption.tableOption.table.total = res.result.total
        } else {
          this.approveLogOption.tableOption.table.data = []
          this.approveLogOption.tableOption.table.total = 0
        }
      })
    },
    logHandleSizeChange(val) {
      this.approveLogOption.tableOption.table.pageSize = val
      this.getLog()
    },
    logHandleCurrentChange(val) {
      this.approveLogOption.tableOption.table.pageNum = val
      this.getLog()
    }
  }
}
</script>

<style scoped lang="scss">
.online {
  color: #1890ff;
}
</style>
