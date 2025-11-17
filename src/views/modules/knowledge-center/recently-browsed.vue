<template>
  <div class="container">
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <tr-table
      :class="$parent.isCollapse ? 'all' : 'half'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :row-buttons="tableOption.rowButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :total="tableOption.table.total"
      :is-show-select="true"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
      <template #titleSlot="{ scope: scope }">
        <div
          :class="{ 'item-title': scope.row.operateRole == 'view' || scope.row.operateRole == 'view_download' }"
          @click="scope.row.operateRole == 'view_download' || scope.row.operateRole == 'view' ? toDetail(scope.row, 'view') : () => {}"
        >
          <span>{{ scope.row.name }} </span>
        </div>
      </template>
      <template #operationAuthoritySlot="{ scope: scope }">
        <span>
          {{
            formOption.listTypes.operationAuthorityList.find(i => i.type == scope.row.operateRole)
              ? formOption.listTypes.operationAuthorityList.find(i => i.type == scope.row.operateRole).label
              : '未获取状态'
          }}
        </span>
      </template>
    </tr-table>
    <article-loan ref="articleLoanRef"></article-loan>
  </div>
</template>

<script>
import articleLoan from './compoent/articleLoan.vue'
export default {
  name: 'recently-browsed',
  components: {
    articleLoan
  },
  data() {
    return {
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
            name: '借阅',
            title: '借阅',
            show: row => {
              return row.operateRole == 'borrow'
            },
            func: (row, index, tableData) => {
              this.$refs.articleLoanRef.open(row)
            }
          },
          {
            name: '查看',
            title: '查看',
            show: row => {
              return row.operateRole == 'view_download' || row.operateRole == 'view'
            },
            func: (row, index, tableData) => {
              this.toDetail(row, 'view')
            }
          }
        ],
        columns: [
          {
            label: '浏览时间',
            minWidth: 180,
            align: 'center',
            prop: 'readTime'
          },
          {
            label: '标题',
            minWidth: 300,
            align: 'center',
            prop: 'name',
            slotName: 'titleSlot'
          },
          {
            label: '所属目录',
            minWidth: 200,
            align: 'center',
            prop: 'catalogyIsnName'
          },
          {
            label: '发布人',
            minWidth: 100,
            align: 'center',
            prop: 'publishByName'
          },
          {
            label: '发送时间',
            align: 'center',
            minWidth: 180,
            prop: 'publishTime'
          },
          {
            label: '操作权限',
            align: 'center',
            minWidth: 150,
            prop: 'operateRole',
            slotName: 'operationAuthoritySlot'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '浏览时间',
            prop: 'readTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        listTypes: {
          operationAuthorityList: [
            { type: 'borrow', label: '可借阅' },
            { type: 'view_download', label: '可查看|可下载' },
            { type: 'view', label: '可查看' },
            { type: 'no_role', label: '无权限' }
          ]
        }
      }
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },
    loadData(id) {
      const params = {
        ...this.formOption.formData,
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds
      }
      if (params.readTime) {
        params.readStartTime = params.readTime ? params.readTime[0] : null
        params.readEndTime = params.readTime ? params.readTime[1] : null
        delete params.readTime
        delete params.readTimeBegin
        delete params.readTimeEnd
      }
      this.$commonGet('knowledge', 'selfReadPageQuery', params).then(res => {
        if (res.code == 200) {
          this.tableOption.table.data = res?.result?.rows ?? []
          this.tableOption.table.total = res?.result?.total ?? 0
        }
      })
    },
    //跳转事项详情
    toDetail(val, type) {
      const query = {
        id: val.id,
        type: type
      }
      this.$router.push({
        path: '/knowledgeCenter/knowledgeView',
        query: query
      })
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
.container {
  .half {
    width: calc(100vw - 200px - 60px);
  }
  .all {
    width: calc(100vw - 110px);
  }
  .item-title {
    color: #3ba8f9;
    cursor: pointer;
  }
}
</style>
