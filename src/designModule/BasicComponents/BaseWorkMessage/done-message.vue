<template>
  <div class="table-page">
    <tr-search-form :form-items="formItems" :data="searchData" @reset="reset" @search="search" />
    <div style="margin-top: 5px">
      <tr-table
        ref="trTable"
        :table="table"
        :columns="columns"
        :data="tableData"
        :row-buttons="table.rowButtons"
        :page-num="searchData.pageNum"
        :page-size="searchData.pageSize"
        :total="table.total"
        show-pagination
        @current-change="currentChange"
        @size-change="sizeChange"
      />
    </div>
  </div>
</template>
<script>
import commonListMixin from '@/designModule/js/mixins/commonListMixin.js'

export default {
  name: 'done-message',
  mixins: [commonListMixin],
  data() {
    return {
      allSys: [],
      formItems: [
        {
          label: '标题',
          prop: 'title',
          type: 'input',
          placeholder: '请输入标题'
        },
        {
          label: '发起人',
          prop: 'startByName',
          type: 'input',
          placeholder: '请输入发起人'
        },
        {
          label: '接收时间',
          prop: 'createTime',
          type: 'daterange',
          begin: 'Begin',
          end: 'End',
          bind: {
            startPlaceholder: '请选择开始日期',
            endPlaceholder: '请选择结束日期',
            valueFormat: 'yyyy-MM-dd'
          }
        }
      ],
      searchData: {
        pageSize: 10,
        pageNum: 1
      },
      table: {
        // firstColumn: { type: 'selection', label: '行号', width: '60' }
        rowButtons: [
          {
            name: '查看',
            title: '查看',
            func: row => {
              this.handleView(row)
            }
          }
        ]
      },
      columns: [
        {
          label: '标题',
          prop: 'title',
          minWidth: 300,
          align: 'center'
        },
        {
          label: '编号',
          prop: 'taskNo',
          minWidth: 120,
          align: 'center'
        },
        {
          label: '已办类型',
          prop: 'businessBillType',
          minWidth: 120,
          align: 'center'
        },
        {
          label: '发起人',
          prop: 'startByName',
          minWidth: 120,
          align: 'center'
        },
        {
          label: '接收时间',
          prop: 'updateTime',
          minWidth: 120,
          align: 'center'
        }
      ],
      tableData: []
    }
  },
  created() {
    this.getAllSys()
    this.loadData()
  },
  methods: {
    // 获取全部系统
    getAllSys() {
      this.$commonGet('base', 'getAllSys').then(res => {
        res.result.map(item => {
          item.id = String(item.id)
        })
        this.allSys = res.result
      })
    },
    reset() {
      this.searchData = {
        pageSize: 10,
        pageNum: 1
      }
      this.loadData()
    },
    cancel() {
      this.$store.dispatch('distoryTab', this.$route.fullPath)
      this.$router.go(-1)
    },
    loadData() {
      const searchData = JSON.parse(JSON.stringify(this.searchData))
      searchData.uniqueBusinessIdFlag = true
      delete searchData.createTime
      this.$commonGet('notice', 'doneDetail', searchData).then(res => {
        if (res.code === 200 && res.result) {
          this.tableData = res.result.records || []
          this.tableData.forEach(item => {
            item.title = item.title.replace(/待办】$/, '已办】')
          })
          this.table.total = res.result.total || 0
        } else {
          this.tableData = []
          this.table.total = 0
        }
      })
    },
    handleView(item) {
      // 因为有些页面详情页和审批页是公用的需要加上operateType=approve标识
      const sysInfo = this.allSys.filter(o => {
        return Number(o.id) === Number(item.sysId)
      })
      // if (sysInfo.length > 0) {
      const targetSys = sysInfo[0]
      // 李恒说消息公告跳转要调已读未读接口
      this.$commonGet('common', 'updateNoticeMessageRead', { id: item.id }).then(res => {})

      // TODO:特殊处理数字化办公平台的跳转
      if (targetSys && targetSys.syscode === 'oaGateway') {
        if (item.businessUrl.includes('/innerNotice')) {
          this.$router.push(item.businessUrl + (item.businessUrl.includes('?') ? '&' : '?') + 'id=' + item.businessId)
          return
        } else if (item.businessUrl.includes('/workflow-instance/detail')) {
          this.$router.push('/workflow-instance/doneDetail' + (item.businessUrl.includes('?') ? '&' : '?') + item.businessParams)
          return
        } else {
          this.$router.push(item.businessUrl + (item.businessUrl.includes('?') ? '&' : '?') + item.businessParams)
          return
        }
      }

      const link =
        sysInfo[0].entry +
        item.businessUrl +
        (item.businessUrl.includes('?') ? '&' : '?') +
        item.businessParams +
        '&operateType=approve&menuCode=' +
        this.$route.query.code
      window.open(link, '_blank')
    }
  }
}
</script>
<style scoped lang="scss">
.page-warrp {
  height: 500px;
}
::v-deep.table-page {
  .tr-table {
    .el-table {
      .el-table__body-wrapper::-webkit-scrollbar {
        width: 10px; /*滚动条宽度*/
        height: 8px; /*滚动条高度*/
      }
    }
  }
}
</style>
