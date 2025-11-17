<template>
  <div class="table-page">
    <tr-search-form :form-items="formItems" :data="searchData" @reset="reset" @search="search" />
    <div style="margin-top: 5px">
      <tr-table
        ref="trTable"
        :columns="columns"
        :row-buttons="table.rowButtons"
        :data="tableData"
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
  name: 'more-message',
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
            name: '处理',
            title: '处理',
            func: row => {
              if (row.isRead === '0' || row.doneByOther === '0') {
                // 因为有些页面详情页和审批页是公用的需要加上operateType=approve标识
                this.handleView(row)
                //this.$router.push({ path: item.businessUrl + '?' + item.businessParams + '&operateType=approve' })
              } else {
                this.$message.error('已交由其他人处理')
              }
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
          label: '待办类型',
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
        },
        {
          label: '状态',
          prop: 'doneByOther',
          minWidth: 120,
          align: 'center',
          render: (text, row, index) => {
            return <span>{text === '1' ? '已交由他人处理' : '未处理'}</span>
          }
        }
      ],
      tableData: []
      // urlParam: {
      //   union_declare_suggester: '/recommend/edit',
      //   union_declare_admin: '/recommend/approve',
      //   union_declare_audit: '/recommend/expertreview',
      //   union_declare_impl: '/recommend/implementEdit'
      // }
    }
  },
  created() {
    this.getAllSys()
    this.loadData()
  },
  methods: {
    cancel() {},
    reset() {
      this.searchData = {
        pageSize: 10,
        pageNum: 1
      }
      this.loadData()
    },
    loadData() {
      const searchData = JSON.parse(JSON.stringify(this.searchData))
      delete searchData.createTime
      this.$commonGet('notice', 'todoDetail', searchData).then(res => {
        if (res.code === 200 && res.result) {
          this.tableData = res.result.records || []
          this.table.total = res.result.total || 0
        } else {
          this.tableData = []
          this.table.total = 0
        }
      })
    },
    // 获取全部系统
    getAllSys() {
      this.$commonGet('base', 'getAllSys').then(res => {
        res.result.map(item => {
          item.id = String(item.id)
        })
        this.allSys = res.result
      })
    },
    // // 按钮触发事件
    // handlesFactory(methodName, row) {
    //   this[methodName](row)
    // },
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
    // getInnovationInfo(id) {
    //   this.$commonGet('innovation', 'getInnovationInfo', { id })
    //     .then(res => {
    //       if (res.type === 'success') {
    //         if (res.result.status === '1') {
    //           this.$router.push({
    //             path: '/innovation/grades',
    //             query: { id }
    //           })
    //         } else if (res.result.awardStatus === '2') {
    //           this.$router.push({
    //             path: '/innovation/setLevel',
    //             query: { id }
    //           })
    //         } else if (res.result.awardStatus === '6') {
    //           this.$router.push({
    //             path: '/innovation/edit',
    //             query: { id }
    //           })
    //         }
    //       }
    //     })
    //     .catch(value => {
    //       console.log(value)
    //     })
    // },
    // getAwardInfo(id) {
    //   this.$commonGet('award', 'getAwardInfo', { id })
    //     .then(res => {
    //       if (res.type === 'success') {
    //         if (res.result.awardStatus === '1') {
    //           this.$router.push({
    //             path: '/commend/grades',
    //             query: { id }
    //           })
    //         } else if (res.result.awardStatus === '2') {
    //           this.$router.push({
    //             path: '/commend/setLevel',
    //             query: { id }
    //           })
    //         } else if (res.result.awardStatus === '3') {
    //           this.$router.push({
    //             path: '/commend/list',
    //             query: { id }
    //           })
    //         }
    //       }
    //     })
    //     .catch(value => {
    //       console.log(value)
    //     })
    // }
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
