<template>
  <div class="container">
    <el-dialog title="修改历史" :visible.sync="dialogVisible" width="80%">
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
        <template #titleSlot="{ scope: scope }">
          <div class="item-title" @click="toDetail(scope.row, 'historyDetail')">
            <span>{{ scope.row.name }} </span>
          </div>
        </template>
        <template #labelSlot="{ scope: scope }">
          <span>{{ scope.row.labelNameList && Array.isArray(scope.row.labelNameList) ? scope.row.labelNameList.join(',') : '-' }} </span>
        </template>
        <!-- <template #commentFlagSlot="{ scope: scope }">
          <span>{{ scope.row.commentFlagSlot ? '是' : '否' }} </span>
        </template> -->
      </tr-table>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'change-history',
  data() {
    return {
      dialogVisible: false,
      code: null,
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [],
          firstColumn: {
            type: 'index',
            width: '50px',
            label: '序号'
          },
          pageNum: 1,
          pageSize: 10
        },
        columns: [
          {
            label: '编号',
            align: 'center',
            prop: 'code',
            minWidth: 150
          },
          {
            label: '标题',
            minWidth: 200,
            align: 'center',
            prop: 'name',
            slotName: 'titleSlot'
          },
          {
            label: '知识目录',
            align: 'center',
            prop: 'catalogyIsnName',
            minWidth: 150
          },
          {
            label: '知识标签',
            align: 'center',
            prop: 'labelNameList',
            slotName: 'labelSlot',
            minWidth: 200
          },
          // {
          //   label: '允许评论',
          //   minWidth: 100,
          //   align: 'center',
          //   prop: 'commentFlag',
          //   slotName: 'commentFlagSlot'
          // },
          {
            label: '创建时间',
            minWidth: 200,
            align: 'center',
            prop: 'createTime'
          },
          {
            label: '创建人',
            align: 'center',
            prop: 'createByName',
            minWidth: 100
          },
          {
            label: '发布时间',
            align: 'center',
            prop: 'publishTime',
            minWidth: 200
          },
          {
            label: '发布人',
            align: 'center',
            prop: 'publishByName',
            minWidth: 100
          }
        ]
      }
    }
  },
  methods: {
    open(row) {
      this.dialogVisible = true
      this.code = row.code ? row.code : null
      this.loadData()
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
    loadData() {
      const param = {
        code: this.code,
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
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
