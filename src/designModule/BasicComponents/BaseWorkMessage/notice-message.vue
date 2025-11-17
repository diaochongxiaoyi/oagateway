<template>
  <div>
    <tr-search-form
      :list-types="listTypes"
      :form-items="searchFormOps.formItems"
      :data="searchFormOps.data"
      @reset="handleFormResetClick"
      @search="handleFormSearchClick"
    />
    <div style="margin-top: 5px">
      <tr-table
        :columns="tableOps.columns"
        :data="tableOps.data"
        :table="tableOps.table"
        :top-buttons="tableOps.topButtons"
        :row-buttons="tableOps.rowButtons"
        :page-size="tableOps.table.pageSize"
        :page-num="tableOps.table.pageNum"
        :total="tableOps.table.total"
        show-pagination
        @size-change="handlePageSizeChange"
        @current-change="handlePageNumChange"
      />
    </div>
  </div>
</template>

<script>
import dayjs from 'dayjs'
const defaultSearchParams = {
  name: '',
  releaserName: '',
  createTime: []
}
export default {
  name: 'notice-message',
  data() {
    return {
      allSys: '',
      pageTitle: '',
      listTypes: {},
      listTypesTable: {
        pageList: [
          { label: '1条页', value: 1 },
          { label: '2条页', value: 2 },
          { label: '3条页', value: 3 }
        ]
      },
      searchFormOps: {
        data: {
          name: '',
          releaserName: '',
          createTime: []
        },
        formItems: [
          {
            label: '标题：',
            prop: 'name'
          },
          {
            label: '发布人：',
            prop: 'releaserName'
          },
          {
            label: '发布时间：',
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
        ]
      },
      tableOps: {
        columns: [
          {
            label: '标题',
            prop: 'name',
            minWidth: 300,
            render: (text, row) => {
              return (
                <el-link
                  type="primary"
                  onClick={() => {
                    this.viewDetail(row)
                  }}
                >
                  {text}
                </el-link>
              )
            }
          },
          {
            label: '发布人',
            prop: 'releaserName'
          },
          {
            label: '状态',
            prop: 'isRead',
            render: (text, row) => {
              return <span>{text === '1' ? '已读' : '未读'}</span>
            }
          },
          {
            label: '时间',
            prop: 'releaseDate',
            render: text => {
              const formattedDate = dayjs(text).format('YYYY-MM-DD HH:mm:ss')
              return <span>{formattedDate}</span>
            }
          }
        ],
        data: [],
        selectedDataList: [],
        table: {
          pageNum: 1,
          pageSize: 10,
          total: 0
        }
      }
    }
  },
  created() {
    this.getAllSys()
    this.fetchPageList(true)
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
    handleFormResetClick() {
      this.searchFormOps.data = Object.assign({}, defaultSearchParams)
      this.fetchPageList(true)
    },
    reset() {
      this.searchData = {
        pageSize: 10,
        pageNum: 1
      }
      this.loadData()
    },
    handleFormSearchClick() {
      this.fetchPageList(true)
    },
    handlePageSizeChange(pageSize) {
      this.tableOps.table.pageSize = pageSize
      this.fetchPageList(true)
    },
    handlePageNumChange(pageNum) {
      this.tableOps.table.pageNum = pageNum
      this.fetchPageList()
    },
    getQueryParams(refresh = false) {
      const pageNum = refresh ? 1 : this.tableOps.table.pageNum
      const temp = {
        ...this.searchFormOps.data,
        pageNum,
        pageSize: this.tableOps.table.pageSize
      }
      delete temp.createTime
      return temp
    },
    async fetchPageList(refresh = false) {
      const resp = await this.$commonGet('notice', 'notice', {
        ...this.getQueryParams(refresh)
      }).catch(console.log)
      if (resp && resp.result) {
        const data = resp.result.records
        this.tableOps.data = data
        this.tableOps.table.total = resp.result.total
      } else {
        this.tableOps.data = []
        this.tableOps.table.total = 0
      }
    },
    // 通知公告跳转
    viewDetail(item) {
      this.$commonGet('common', 'updateNoticeAnnouncementRead', { id: item.id }).then(res => {
        this.$router.push({
          path: item.businessUrl + (item.businessUrl.includes('?') ? '&' : '?') + item.businessParams
        })
      })
    },
    fixUrl(url) {
      if (url[0] !== '/') {
        return '/' + url
      } else return url
    }
  }
}
</script>
