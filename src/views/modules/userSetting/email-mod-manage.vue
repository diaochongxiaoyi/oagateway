<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <card-title title="邮件模板管理" :collapse="false">
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <tr-table
        ref="table"
        :class="$parent.leftMenuShow ? 'half' : 'all'"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :row-buttons="tableOption.rowButtons"
        :top-buttons="tableOption.topButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :is-show-select="true"
        :selection-length="selectionList.length"
        @selection-change="handleSelectionChange"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
    </card-title>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle'

export default {
  name: 'user-mod-manage',
  components: {
    CardTitle
  },
  data() {
    return {
      userid: null,
      selectionList: [],
      tableOption: {
        maxHeight: 500,
        table: {
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        // 顶部操作按钮
        topButtons: [
          {
            name: '新增',
            title: '新增',
            type: 'primary', // 按钮类型
            func: () => {
              this.toDetail()
            }
          },
          {
            name: '删除',
            title: '删除',
            type: 'primary', // 按钮类型
            func: () => {
              if (Array.isArray(this.selectionList) && this.selectionList.length > 0) {
                this.$confirm('是否确定删除选中的模板?', '提示', {
                  confirmButtonText: '确定',
                  cancelButtonText: '取消',
                  type: 'warning'
                })
                  .then(() => {
                    this.del()
                  })
                  .catch(() => {
                    this.$message({
                      type: 'info',
                      message: '已取消删除'
                    })
                  })
              } else {
                this.$message.warning('请选择要删除的模板')
              }
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',
            func: (row, index, tableData) => {
              this.toDetail(row)
            }
          }
        ],
        columns: [
          {
            label: '模板名称',
            align: 'center',
            minWidth: 150,
            prop: 'templateName'
          },
          {
            label: '模板描述',
            align: 'center',
            minWidth: 100,
            prop: 'templateDescription'
          }
        ]
      },
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10
        },
        formItems: [
          {
            label: '模板名称',
            prop: 'templateName',
            type: 'input'
          },

          {
            label: '模板描述',
            prop: 'templateDescription',
            type: 'input'
          }
        ]
      }
    }
  },
  activated() {
    this.loadData()
  },
  mounted() {
    this.loadData()
  },
  methods: {
    handleClick(val) {
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.loadData()
    },
    loadData(val) {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      this.$commonGet('emailTemplate', 'pageQuery', formData).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result?.rows ?? []
          this.tableOption.table.total = res.result?.total ?? 0
        }
      })
    },
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
    },
    del() {
      console.log(this.selectionList)
      this.$commonPost('emailTemplate', 'batchDelete', this.selectionList).then(res => {
        if (res.code === 200) {
          this.$message.success('删除成功')
          this.loadData()
        }
      })
    },
    formSearchClick() {
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.formOption.formData.pageNum = val
      this.loadData()
    },
    toDetail(val) {
      const query = {}
      if (val) {
        query.id = val.id
      }
      this.$router.push({
        path: '/userSetting/emailModNeworedit',
        query: query
      })
    },
    handleSizeChange(val) {
      this.formOption.formData.pageSize = val
      this.loadData(true)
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
.online {
  color: #1890ff;
}
.arrow {
  cursor: pointer;
}

.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 72px);
}
.new {
  color: red;
  font-size: 10px;
  font-weight: 400;
  vertical-align: top;
}
.item-title {
  color: #1890ff;
  &:hover {
    cursor: pointer;
  }
}
</style>
