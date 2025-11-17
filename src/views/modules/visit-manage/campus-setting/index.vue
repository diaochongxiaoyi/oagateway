<template>
  <div>
    <div class="top-title">
      <span style="padding-left: 30px">园区设置</span>
    </div>
    <el-button type="primary" class="top-button" style="margin-top: 20px" @click="addCampus">添加园区</el-button>
    <div>
      <tr-table
        ref="table"
        class="all"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
    </div>
    <add-campus-dialog ref="addCampusDialog" @success="loadData"> </add-campus-dialog>
  </div>
</template>
<config>
  {
      "title": "园区设置",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import { getOrganId } from '@/utils/index.js'
import AddCampusDialog from './components/AddCampusDialog'

export default {
  name: 'index',
  components: {
    CardTitle,
    AddCampusDialog
  },
  data() {
    return {
      dialogVisible: false,
      orgIdList: [],
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10
        }
      },
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonsConfig: {
            label: '操作',
            align: 'center',
            minWidth: 150
          }
        },
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',
            func: (row, index, tableData) => {
              this.$refs.addCampusDialog.show('edit', row.id)
            }
          },

          {
            name: '删除',
            title: '删除',
            func: (row, index, tableData) => {
              this.delRow(row)
            }
          }
        ],
        columns: [
          {
            label: '园区',
            align: 'center',
            prop: 'areaName',
            minWidth: '100'
          },
          {
            label: '园区地址说明',
            align: 'center',
            prop: 'address',
            minWidth: '150'
          },
          {
            label: '单位',
            align: 'center',
            prop: 'units',
            minWidth: '150'
          },
          {
            label: '园区管理员',
            align: 'center',
            prop: 'managers',
            minWidth: '150'
          },
          {
            label: '核验人员',
            align: 'center',
            prop: 'checkUsers',
            minWidth: '150'
          }
        ]
      }
    }
  },
  mounted() {
    this.loadData()
  },

  methods: {
    //新增园区
    addCampus() {
      this.$refs.addCampusDialog.show('add')
    },

    //删除会议室
    delRow(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('visitManage', 'delFlagByIdArea', { id: val.id }).then(res => {
            if (res.code == 200) {
              this.$message.success('删除成功')
              this.loadData()
            } else {
              this.$message({
                type: 'info',
                message: '删除失败'
              })
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    //加载数据
    async loadData() {
      try {
        const orgIdList = await getOrganId('Button', '/visitManage')
        this.orgIdList = Array.from(new Set(orgIdList))
        const formData = {
          ...this.formOption.formData
        }
        this.$commonGet('visitManage', 'pageQueryArea', formData)
          .then(res => {
            if (res.code === 200) {
              const tableData = res.result?.rows ?? []
              tableData.forEach(row => {
                if (row.checkUsers && Array.isArray(row.checkUsers)) {
                  row.checkUsers = row.checkUsers.map(user => user.userName).join(',')
                }
                if (row.managers && Array.isArray(row.managers)) {
                  row.managers = row.managers.map(user => user.userName).join(',')
                }
                if (row.units && Array.isArray(row.units)) {
                  row.units = row.units.map(user => user.unitName).join(',')
                }
              })
              this.tableOption.table.data = tableData
              this.tableOption.table.total = res.result?.total ?? 0
            }
          })
          .catch(console.log)
      } catch (error) {
        console.error('Error getting orgIdList:', error)
      }
    },
    //查询、重置、分页
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.formOption.formData.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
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

<style lang="scss" scoped></style>
