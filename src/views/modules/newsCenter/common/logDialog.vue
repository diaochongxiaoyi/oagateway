<template>
  <div class="container">
    <el-dialog title="操作日志查看" :visible.sync="dialogVisible" width="80%">
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :list-types="formOption.listTypes"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <tr-table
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
        <!-- <template #stateSlot="{ scope: scope }">
        <span>
          {{
            formOption.listTypes.stateList.find(i => i.type == scope.row.state)
              ? formOption.listTypes.stateList.find(i => i.type == scope.row.state).label
              : '未获取状态'
          }}
        </span>
      </template> -->
      </tr-table>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'log-dialog',
  data() {
    return {
      dialogVisible: false,
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        columns: [
          {
            label: '操作时间',
            align: 'center',
            prop: 'time',
            minWidth: 150
          },
          {
            label: '操作者',
            minWidth: 200,
            align: 'center',
            prop: 'name'
          },
          {
            label: '员工号',
            align: 'center',
            prop: 'code',
            minWidth: 150
          },
          {
            label: '部门',
            align: 'center',
            prop: 'department',
            minWidth: 200
          },
          {
            label: '公告标题',
            minWidth: 200,
            align: 'center',
            prop: 'title'
          },
          {
            label: '操作类型',
            align: 'center',
            prop: 'state',
            minWidth: 100
          },
          {
            label: '审批说明',
            align: 'center',
            prop: 'approveOpion',
            minWidth: 200
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '操作时间',
            prop: 'operateTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          },
          {
            label: '操作者',
            prop: 'operateUserName',
            type: 'input'
          },
          {
            label: '员工号',
            prop: 'operateUserCode',
            type: 'input'
          },
          {
            label: '公告标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '操作类型',
            prop: 'state',
            type: 'select',
            listTypeName: 'stateList',
            labelKey: 'label',
            valueKey: 'type'
          }
        ],
        listTypes: {
          stateList: [
            { type: 'add', label: '新增' },
            { type: 'edit', label: '编辑' },
            { type: 'delete', label: '删除' },
            { type: 'approve_success', label: '审批通过' }
          ]
        }
      }
    }
  },
  methods: {
    open() {
      this.dialogVisible = true
      this.loadData()
    },
    //跳转事项详情
    toDetail(val, type) {
      const query = {
        id: val.id,
        type: type
      }
      // this.$router.push({
      //   path: '/knowledgeCenter/knowledgeView',
      //   query: query
      // })
    },
    loadData() {
      const param = {
        ...JSON.parse(JSON.stringify(this.formOption.formData)),
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      if (param.publishTime) {
        param.operateStartTime = param.operateTime ? param.operateTime[0] : null
        param.operateEndTime = param.operateTime ? param.operateTime[1] : null
        delete param.operateTime
        delete param.operateTimeBegin
        delete param.operateTimeEnd
      }
      this.$commonPost('knowledge', 'historyPageQuery', param).then(res => {
        if (res.code == 200) {
          console.log(res)
          this.tableOption.table.data = res?.result?.rows ?? []
          this.tableOption.table.total = res?.result?.total ?? 0
        }
      })
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData()
      this.countMaxHeight()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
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
.item-title {
  color: #3ba8f9;
  cursor: pointer;
}
</style>
