<template>
  <div>
    <tr-search-form :form-items="formItems" :data="query" :list-types="listTypes" @reset="_reset" @search="_doSearch" />
    <div class="gray-bar" />
    <tr-table
      :columns="columns"
      :data="list"
      :row-buttons="rowButtons"
      :top-buttons="topButtons"
      :page-size="query.pageSize"
      :page-num="query.pageNum"
      show-pagination
      :total="total"
      @current-change="_pageChange"
      @size-change="_sizeChange"
    ></tr-table>
    <flow-agent-dialog
      :dialog-view-data="dialogViewData"
      :disabled="agentDialogDisable"
      :title="agentDialogTitle"
      :is-show="showDialog"
      @close-dialog="handleCloseDialog"
      @success="handleSucess"
    ></flow-agent-dialog>
  </div>
</template>
<config>
{
    "title": "流程委托"
}
</config>
<script>
import listMixins from '@/mixins/list'
import TrExtenComp from '@/components/TrExtendComp'
import FlowAgentDialog from './components/FlowAgentDialog.vue'
export default {
  name: 'list',
  components: { FlowAgentDialog },
  mixins: [listMixins],
  data() {
    return {
      showDialog: false,
      agentDialogTitle: '',
      agentDialogDisable: false,
      dialogViewData: {
        entrustUserId: '',
        userId: '',
        entrustTime: []
      },
      formItems: [
        {
          label: '所属组织：',
          prop: 'organizationId',
          type: 'select',
          labelKey: 'orgName',
          valueKey: 'orgId',
          listTypeName: 'sysCodeList'
        },
        {
          label: '委托人',
          prop: 'userName'
        },
        {
          label: '受委托人',
          prop: 'entrustUserName',
          type: 'input'
        },
        {
          label: '委托状态',
          prop: 'entrustState',
          component: TrExtenComp.TrArchivesSelect,
          bind: {
            archivesType: 'entrustStateList'
          }
        },
        {
          label: '创建时间',
          prop: 'createTime',
          type: 'daterange',
          begin: 'Start', // 配置开始时间的后缀，=> createTimeStart
          bind: {
            'value-format': 'yyyy-MM-dd'
          }
        }
      ],
      columns: [
        {
          label: '所属组织',
          align: 'center',
          minWidth: 100,
          prop: 'organizationName'
        },
        { label: '委托人', minWidth: 30, align: 'center', prop: 'userName' },
        { label: '委托人部门', minWidth: 40, align: 'center', prop: 'userDeptName' },
        { label: '受委托人', minWidth: 30, align: 'center', prop: 'entrustUserName' },
        {
          label: '委托状态',
          minWidth: 30,
          align: 'center',
          prop: 'entrustState',
          component: TrExtenComp.TrArchivesSelect,
          bind: {
            archivesType: 'entrustStateList',
            textMode: true
          }
        },
        { label: '受委托人部门', minWidth: 30, align: 'center', prop: 'entrustUserDeptName' },
        {
          label: '委托时间',
          minWidth: 40,
          align: 'center',
          prop: 'entrustStartTime',
          render: (text, row) => {
            let res = ''
            try {
              const { entrustEndTime = '', entrustStartTime = '' } = row
              const entrustEndTimeStr = !entrustEndTime ? '永久' : entrustEndTime
              res = `${entrustStartTime} 至 ${entrustEndTimeStr}`
            } catch (error) {
              console.log('error =', error)
            }
            return <span>{res}</span>
          }
        },
        { label: '创建人', minWidth: 30, align: 'center', prop: 'createName' },
        { label: '创建时间', minWidth: 40, align: 'center', prop: 'createTime' }
      ],
      topButtons: [
        {
          name: '新建委托关系',
          title: '新建委托关系',
          type: 'primary',
          func: () => {
            this.handleAddBtnClick()
          }
        }
      ],
      rowButtons: [
        {
          name: '取消委托',
          title: '取消委托',
          func: row => {
            this._handleMessage(() => this.cancelAgent(row), { msg: '是否确认取消委托?' })
          },
          disabled: row => row.entrustState === 'disable'
        },
        {
          name: '查看',
          title: '查看',
          func: row => {
            this.handleViewBtnClick(row)
          }
        }
      ],
      listTypes: {
        entrustStateList: [],
        sysCodeList: []
      }
    }
  },
  created() {
    this.getListBySysCodeList()
  },
  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['collaborate'] }).then(res => {
        if (res.code === 200) {
          this.listTypes.sysCodeList = res.result
        }
      })
    },
    cancelAgent({ id }) {
      this.$commonPost('workflow-agent', 'postCancelById', { id })
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$message.success('已成功取消委托！')
            this.loadData()
          }
        })
        .catch(console.log)
    },
    // 定义查询数据
    _initQuery() {
      return {
        userName: '',
        entrustUserName: '',
        entrustState: '',
        createTimeStart: '',
        createTimeEnd: '',
        pageNum: 1,
        pageSize: 10
      }
    },
    // 定义查询方法
    _load(params) {
      return this.$commonGet('workflow-agent', 'getPageQuery', params)
    },
    handleCloseDialog() {
      this.showDialog = false
    },
    handleSucess() {
      this.showDialog = false
      this.$message.success('新增成功！')
      this.loadData()
    },
    handleAddBtnClick() {
      this.showDialog = true
      this.agentDialogDisable = false
      this.agentDialogTitle = '新建委托关系'
    },
    handleViewBtnClick({ userName, entrustUserName, entrustEndTime, entrustStartTime }) {
      this.showDialog = true
      this.agentDialogDisable = true
      this.agentDialogTitle = '委托关系详情'
      this.dialogViewData.entrustUserName = entrustUserName
      this.dialogViewData.userName = userName
      this.dialogViewData.entrustTime = [entrustStartTime, entrustEndTime]
    }
  }
}
</script>
