<template>
  <div class="table-page">
    <tr-search-form :form-items="formConfig" :data="searchData" @search="search" @reset="reset" />
    <div class="gray-bar" />
    <div style="margin-top: 5px">
      <tr-table
        ref="baseTable"
        table-name=""
        :columns="tableColumn"
        :data="tableData"
        :total="total"
        :row-buttons="table.rowButtons"
        :page-size.sync="searchData.pageSize"
        :page-num.sync="searchData.pageNum"
        :current-page.sync="searchData.pageNum"
        :show-selection="true"
        :show-pagination="true"
        @refresh-list="loadData"
        @handles="handlesFactory"
        @current-change="currentChange"
        @size-change="sizeChange"
      />
    </div>
  </div>
</template>
<script>
import qs from 'qs'
import commonListMixin from '@/designModule/js/mixins/commonListMixin.js'
export default {
  name: 'message-message',
  mixins: [commonListMixin],
  beforeRouteEnter(to, from, next) {
    if (from.path === '/trade/merchantsManagement/merchantsInfo') {
      // console.log('详情页返回，不更新<<<<<<<<<<>>>>>>>>>>>>>')
      to.meta.isBack = true
    } else {
      // console.log('其他页面返回，更新<<<<<<<<<<>>>>>>>>>>>>>')
      to.meta.isBack = false
    }
    next()
  },
  data() {
    return {
      allSy: [],
      formConfig: [
        {
          label: '发起人',
          prop: 'createByName',
          type: 'input',
          placeholder: '请输入发起人'
        },
        {
          label: '发送时间',
          prop: 'createTime',
          type: 'daterange',
          placeholder: '请选择发送时间',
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
      tableData: [],
      table: {
        rowButtons: [
          {
            name: '查看',
            title: '查看',
            func: async row => {
              // if (row.isRead === '0' || row.doneByOther === '0') {
              // 因为有些页面详情页和审批页是公用的需要加上operateType=approve标识
              const sysInfo = this.allSys.filter(o => {
                return o.id === row.sysId
              })
              if (row.isRead === '0') {
                this.$commonGet('common', 'updateNoticeMessageRead', { id: row.id }).then(res => {})
              }
              const targetSys = sysInfo[0]
              // 催办消息处理
              if (row.messageType === 'workflow_expedite') {
                // 查询跳转的页面
                const params = {
                  businessId: row.businessId,
                  businessType: row.businessType
                }
                const resp = await this.$commonGet('notice', 'getExpediteUrl', params)
                if (resp.code === 200 && resp.result) {
                  row.businessUrl = resp.result.businessUrl
                  row.businessParams = resp.result.businessParams
                }
              }
              // TODO:特殊处理数字化办公平台的跳转
              if (targetSys && targetSys.syscode === 'oaGateway') {
                // 问卷特殊处理
                if (row.businessType === 'OA_SURVEY_TYPE' && row.businessUrl === '') {
                  this.$message.warning('请使用移动端参与问卷填报')
                  return
                } else if (row.businessUrl.includes('/workflow-instance/detail')) {
                  this.$router.push('/workflow-instance/doneDetail' + (row.businessUrl.includes('?') ? '&' : '?') + row.businessParams)
                  return
                }
                this.$router.push(row.businessUrl + (row.businessUrl.includes('?') ? '&' : '?') + row.businessParams)
                return
              }

              if (sysInfo.length > 0) {
                const link = sysInfo[0].entry + row.businessUrl + '?' + row.businessParams
                window.open(link, '_blank')
              }
              //this.$router.push({ path: item.businessUrl + '?' + item.businessParams + '&operateType=approve' })
              // } else {
              //   this.$message.error('已交由其他人处理')
              // }
            }
          }
        ]
      },
      total: 0,
      tableColumn: [
        {
          label: '标题',
          prop: 'title',
          minWidth: 300,
          isTableFixed: false,
          isTableShow: true,
          slot: { tag: 'customized', template: this.renderContent }
        },
        {
          label: '内容',
          prop: 'content',
          isTableFixed: false,
          isTableShow: true,
          minWidth: 210,
          slot: {
            value: row => {
              return row.content
            }
          }
        },
        {
          label: '发起人',
          prop: 'createByName',
          isTableFixed: false,
          isTableShow: true
        },
        {
          label: '发送时间',
          prop: 'updateTime',
          isTableFixed: false,
          isTableShow: true
        },
        {
          label: '状态',
          prop: 'isRead',
          minWidth: 120,
          align: 'center',
          render: (text, row, index) => {
            return <span>{text === '1' ? '已读' : '未读'}</span>
          }
        }
      ]
    }
  },

  created() {
    this.getAllSys()
    // this.getList()
    this.loadData()
  },
  methods: {
    cancel() {
      this.$store.dispatch('distoryTab', this.$route.fullPath)
      this.$router.go(-1)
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
    reset() {
      this.searchData = {
        pageSize: 10,
        pageNum: 1
      }
      // this.getList()
      this.loadData()
    },
    renderContent(h, item) {
      if (item.isRead !== '0') {
        return <span>{item.title}</span>
      } else {
        return (
          <span>
            <span class="noread">[未读] </span>
            <span>{item.title}</span>
          </span>
        )
      }
    },
    loadData() {
      const param = { ...this.searchData }
      delete param.createTime
      this.$commonGet('notice', 'messageDetail', param).then(res => {
        // console.log(res)
        if (res.code === 200) {
          this.tableData = (res.result && res.result.records) || []
          this.total = (res.result && res.result.total) || 0
        } else {
          this.tableData = []
          this.total = 0
        }
      })
    },
    // getList() {
    //   const param = { ...this.searchData }
    //   delete param.createTime
    //   this.$commonGet('notice', 'messageDetail', param).then(res => {
    //     // console.log(res)
    //     if (res.code === 200) {
    //       this.tableData = (res.result && res.result.rows) || []
    //       this.total = (res.result && res.result.total) || 0
    //     }
    //   })
    // },
    // 按钮触发事件
    handlesFactory(methodName, row) {
      this[methodName](row)
    },
    async handleView(item) {
      this.$commonPut('workflow', 'updateFlagBatch', [item.id]).then(res => {})
      // 因为有些页面详情页和审批页是公用的需要加上operateType=approve标识
      const sysInfo = this.allSys.filter(o => {
        return Number(o.id) === Number(item.sysId)
      })
      // if (sysInfo.length > 0) {
      const targetSys = sysInfo[0]
      // 李恒说消息公告跳转要调已读未读接口
      if (this.config.customize.message && item.isRead != '1') {
        this.$commonGet('common', 'updateNoticeMessageRead', { id: item.id }).then(res => {})
      }
      // TODO:特殊处理数字化办公平台的跳转
      if (targetSys && targetSys.syscode === 'oaGateway') {
        if (item.businessUrl.includes('/innerNotice')) {
          this.$router.push(item.businessUrl + (item.businessUrl.includes('?') ? '&' : '?') + 'id=' + item.businessId)
          return
        } else if (item.businessType === 'OA_SURVEY_TYPE' && item.businessUrl === '') {
          this.$message.warnning('请使用移动端参与问卷填报')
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
.page-warrp {
  height: 500px;
}
::v-deep .noread {
  color: #f56c6c;
}
</style>
