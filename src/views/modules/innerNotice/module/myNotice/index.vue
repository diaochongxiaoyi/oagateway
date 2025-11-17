<template>
  <div>
    <div class="top-title">
      <span class="span-title">我的公告</span>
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
      :row-button-size="noticeTableOps.rowButtonSize"
      show-pagination
      @size-change="handlePageSizeChange"
      @current-change="handlePageNumChange"
      @selection-change="selectionItem"
    >
    </tr-table>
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
"title": "公告管理"
}
</config>
<script>
import { getDictionaryListFromType, getDictName } from '@/utils'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import IconPicker from '@/designModule/IconPicker/index.vue'
import CardTitle from '@/components/CardTitle.vue'

export default {
  name: 'index',
  components: { CardTitle, IconPicker, AccessoryUpload },
  data() {
    return {
      logDialogOption: {
        logDialogtitle: '操作日志查看',
        logDialogVisible: false,
        logDialogWidth: '1200px',
        formOption: {
          listTypes: {
            operationTypeList: getDictionaryListFromType('NoticeOperateType')
          },
          isNeed: true,
          formData: {},
          formItems: [
            {
              label: '操作时间',
              prop: 'operateTime',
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
              prop: 'operatorName',
              type: 'input'
            },
            {
              label: '员工号',
              prop: 'operatorNo',
              type: 'input'
            },
            {
              label: '公告标题',
              prop: 'noticeTitle',
              type: 'input'
            },
            {
              label: '操作类型',
              prop: 'operateType',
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
              prop: 'operateTime'
            },
            {
              label: '操作者',
              minWidth: 150,
              align: 'center',
              prop: 'operatorName'
            },
            {
              label: '员工号',
              align: 'center',
              minWidth: 150,
              prop: 'operatorNo'
            },
            {
              label: '部门',
              align: 'center',
              minWidth: 150,
              prop: 'operatorDeptName'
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
              prop: 'operateType',
              render: (text, row) => {
                const typeStr = getDictName('NoticeOperateType', String(text))
                return <span> {typeStr} </span>
              }
            },
            {
              label: '审批说明',
              align: 'center',
              minWidth: 150,
              prop: 'operateRemark'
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
            label: '状态：',
            type: 'select',
            prop: 'noticeStatus',
            listTypeName: 'stateList',
            bind: {
              placeholder: '请选择状态',
              clearable: true
            }
          },
          {
            label: '发布时间：',
            prop: 'publishTime',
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
        rowButtonSize: 9,
        maxHeight: 500,
        pageNum: 1,
        pageSize: 10,
        total: 10,
        columns: [
          {
            label: '公告标题',
            prop: 'noticeTitle',
            align: 'center',
            minWidth: '180',
            render: (text, row) => {
              return (
                <span style="cursor:pointer" class="noticeTitleTop" onClick={event => this.toDetail(row, 1)}>
                  {text}
                </span>
              )
            }
          },
          {
            label: '公告分类',
            prop: 'categoryName',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '状态',
            prop: 'stateName',
            align: 'center',
            minWidth: '100'
          },
          {
            label: '审批说明',
            prop: 'approvalRemark',
            align: 'center',
            minWidth: '160'
          },
          {
            label: '创建时间',
            prop: 'createTime',
            align: 'center',
            minWidth: '160'
          },
          {
            label: '发布时间',
            prop: 'publishTime',
            align: 'center',
            minWidth: '160'
          },
          {
            label: '失效时间',
            prop: 'expireTime',
            align: 'center',
            minWidth: '160'
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              this.$router.push({
                path: '/innerNotice/noticePublish',
                query: {
                  noticeId: row.id
                }
              })
            },
            disabled: row => {
              return !(
                row.noticeStatus === 'new' ||
                row.noticeStatus === 'off' ||
                row.noticeStatus === 'approval_reject' ||
                row.noticeStatus === 'expire' ||
                row.noticeStatus === 'timing'
              )
            }
          },
          {
            name: '发布',
            show: row => {
              return (
                row.noticeStatus === 'new' ||
                row.noticeStatus === 'timing' ||
                row.noticeStatus === 'off' ||
                row.noticeStatus === 'expire' ||
                row.noticeStatus === 'approval_reject'
              )
            },
            func: row => {
              this.publishForId(row)
            }
          },
          {
            name: '取回',
            func: row => {
              this.retrieveForId(row)
            },
            show: row => {
              return row.noticeStatus === 'under_approval'
            }
          },
          {
            name: '下架',
            func: row => {
              this.offForId(row)
            },
            show: row => {
              return row.noticeStatus === 'publish'
            }
          },
          // {
          //   name: '置顶',
          //   func: row => {
          //     this.setTopNoticeInfo(row)
          //   },
          //   disabled: row => {
          //     return row.noticeStatus !== 'publish'
          //   }
          // },
          {
            name: '删除',
            func: row => {
              this.deleteCategoryItem(row)
            },
            disabled: row => {
              return row.noticeStatus === 'publish' || row.noticeStatus === 'under_approval'
            }
          }
        ],
        data: [],
        topButtons: [
          {
            name: '新建',
            title: '新建',
            type: 'primary',
            func: row => {
              this.$router.push('/innerNotice/noticePublish')
            }
          },
          {
            name: '删除',
            title: '删除',
            type: 'primary',
            func: row => {
              this.deleteCategoryItem()
            }
          },
          {
            name: '操作日志',
            title: '操作日志',
            func: () => {
              this.logDialogOption.logDialogVisible = true
              this.getLog()
            }
          }
        ],
        firstColumn: {
          type: 'selection',
          width: '50',
          label: '',
          fixed: true,
          selectable: row => {
            return !(row.noticeStatus === 'publish' || row.noticeStatus === 'under_approval')
          }
        },
        rowButtonsConfig: {
          width: 150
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
    setTopNoticeInfo(row) {
      this.$commonPost('innerNotice', 'setTopNoticeInfo', { id: row.id }).then(res => {
        if (res.code === 200) {
          this.getList(true)
        }
      })
    },
    publishForId(row) {
      this.$commonPost('innerNotice', 'publishNotice', { id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('发布成功')
          this.getList(true)
        }
      })
    },
    offForId(row) {
      this.$commonPost('innerNotice', 'offNotice', { id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('下架成功')
          this.getList(true)
        }
      })
    },
    retrieveForId(row) {
      this.$commonPost('innerNotice', 'retrieveNotice', { id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('取回成功')
          this.getList(true)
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
    deleteCategoryItem(row) {
      let param = []
      if (row) {
        param = [row.id]
      } else {
        if (this.selectItem.length === 0) {
          this.$message.error('请选择需要删除的公告')
          return
        }
        param = this.selectItem.map(item => item.id)
      }
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonPost('innerNotice', 'deleteNoticeAllInfo', param).then(res => {
          this.$message.success('删除成功')
          this.getList(true)
        })
      })
    },
    closeDialog() {
      this.form = {
        groupCategoryFlag: 0,
        categoryIcon: null
      }
    },
    submitForm() {
      const param = {
        ownerOrgId: this.currentOrgId,
        ...this.form
      }
      this.$refs['formName'].validate(res => {
        if (res) {
          this.$commonPost('innerNotice', 'saveNoticeCategoryInfo', param).then(res => {
            if (res.code === 200) {
              this.$message.success('新增/修改成功')
              this.categoryVisible = false
              this.getList(true)
            }
          })
        }
      })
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
        ownerOrgId: this.currentOrgId
      }
      if (this.$route.query.id) {
        params.categoryId = this.$route.query.id
      }
      this.$commonGet('innerNotice', 'myNoticeList', params).then(res => {
        if (res.code === 200) {
          if (res.result) {
            res.result.rows.forEach(item => {
              item.stateName = this.searchFormOps.listTypes.stateList.find(items => items.value === item.noticeStatus)?.label || null
            })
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
      const { noticeTitle, categoryId, noticeStatus, publishTimeStart, publishTimeEnd } = this.searchFormOps.data
      return {
        pageNum: refresh ? 1 : pageNum,
        pageSize,
        noticeTitle,
        categoryId,
        noticeStatus,
        publishTimeStart,
        publishTimeEnd
      }
    },
    //操作日志
    logFormResetClick() {
      this.logDialogOption.formOption.formData = {}
      this.logDialogOption.tableOption.table.pageNum = 1
      this.getLog()
    },
    logFormSearchClick() {
      this.logDialogOption.tableOption.table.pageNum = 1
      this.getLog()
    },
    getLog() {
      const _param = JSON.parse(JSON.stringify(this.logDialogOption.formOption.formData))
      delete _param.operateTime
      this.$commonGet('innerNotice', 'getOperateLogList', {
        pageNum: this.logDialogOption.tableOption.table.pageNum,
        pageSize: this.logDialogOption.tableOption.table.pageSize,
        ..._param,
        ownerOrgId: this.currentOrgId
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
    logHandleSizeChange(val) {
      this.logDialogOption.tableOption.table.pageSize = val
      this.getLog()
    },
    logHandleCurrentChange(val) {
      this.logDialogOption.tableOption.table.pageNum = val
      this.getLog()
    },
    toDetail(val, type) {
      this.$router.push({
        path: '/innerNotice/noticeDetail',
        query: {
          id: val.id,
          type: 'view'
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.noticeTitleTop {
  color: #00afff;
}
</style>
