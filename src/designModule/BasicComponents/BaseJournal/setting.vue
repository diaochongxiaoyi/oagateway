<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-27 16:21:59
-->
<template>
  <div class="db-setting-wrap">
    <el-tabs>
      <el-form ref="form" label-width="100px" label-position="left" :model="config" :rules="rules">
        <setting-title>期刊设置</setting-title>
        <div class="lc-field-body">
          <el-button type="primary" @click="openDialog">添加期刊</el-button>
          <tr-table
            ref="table"
            :table="tableOption.table"
            :data="tableOption.table.data"
            :columns="tableOption.columns"
            :row-buttons="tableOption.rowButtons"
          >
            <template #_index="{ scope }">
              <div style="display: flex; align-items: center">
                <span>{{ getItemIndexFromTable(scope.$index) }}</span>
                <div style="display: flex; flex-direction: column; margin-left: 5px">
                  <el-button
                    v-if="scope.$index !== 0"
                    type="text"
                    icon="el-icon-caret-top"
                    size="mini"
                    @click="move(scope.row, 'up')"
                  ></el-button>
                  <el-button
                    v-if="scope.$index !== tableOption.table.data.length - 1"
                    style="margin-left: 0px"
                    type="text"
                    icon="el-icon-caret-bottom"
                    size="mini"
                    @click="move(scope.row, 'down')"
                  ></el-button>
                </div>
              </div>
            </template>
          </tr-table>
        </div>
      </el-form>
    </el-tabs>
    <add-journal-dialog ref="addJournalDialog" :config="config" @success="addJournal"></add-journal-dialog>
  </div>
</template>
<script>
import SettingTitle from '@/designModule/SettingTitle/index.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import AddJournalDialog from './components/AddJournalDialog.vue'
import API from './api.js'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import bus from './bus.js'
export default {
  name: 'setting',
  components: {
    SettingTitle,
    AccessoryUpload,
    AddJournalDialog
  },
  data() {
    return {
      rules: {},
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 100,
          rowButtonsConfig: {
            label: '操作栏',
            align: 'center',
            minWidth: 120
          }
        },
        rowButtons: [
          // {
          //   name: '上升',
          //   title: '上升',
          //   func: (row, index, tableData) => {}
          // },
          // {
          //   name: '下降',
          //   title: '下降',
          //   func: (row, index, tableData) => {}
          // },
          {
            name: '查看',
            title: '查看',
            func: (row, index, tableData) => {
              this.$refs.addJournalDialog.show('detail', row.id)
            }
          },
          {
            name: '编辑',
            title: '编辑',
            func: (row, index, tableData) => {
              this.$refs.addJournalDialog.show('edit', row.id)
            }
          },
          {
            name: '删除',
            title: '删除',
            func: (row, index, tableData) => {
              this.$confirm('确认删除吗?', '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              })
                .then(() => {
                  trRequestPost(API.delFlagById, { id: row.id }).then(res => {
                    this.$message({
                      message: '删除成功',
                      type: 'success'
                    })
                    this.loadData()
                  })
                })
                .catch(() => {
                  this.$message({
                    type: 'info',
                    message: '已取消删除'
                  })
                })
            }
          }
        ],
        columns: [
          {
            label: '序号',
            slotName: '_index',
            align: 'center',
            width: '50'
          },
          {
            label: '显示名称',
            align: 'center',
            prop: 'journalName'
            // minWidth: '100',
          },
          {
            label: '打开方式',
            align: 'center',
            prop: 'openingMethod',
            render: (text, row) => {
              return <span>{row.openingMethod === '_self' ? '当前窗口' : '新窗口'}</span>
            }
            // minWidth: '100'
          }
        ]
      }
    }
  },
  computed: {
    config: {
      get() {
        return this.$store.state.dashboard.activeItemConfig
      },
      set(val) {
        this.$store.state.dashboard.activeItemConfig = val
      }
    }
  },
  watch: {},
  mounted() {
    this.loadData()
  },
  methods: {
    getItemIndexFromTable(index) {
      console.log('index', index)

      const page = this.tableOption.table.pageNum
      const pageSize = this.tableOption.table.pageSize
      return index + 1 + (page - 1) * pageSize
    },
    openDialog() {
      this.$refs.addJournalDialog.show('add')
    },
    addJournal() {
      this.loadData()
    },
    move(row, flag) {
      const tableData = this.tableOption.table.data
      const currentIndex = tableData.findIndex(item => item.id === row.id)
      let beforeId, afterId

      if (flag === 'up' && currentIndex > 0) {
        beforeId = tableData[currentIndex - 1].id
        afterId = row.id
      } else if (flag === 'down' && currentIndex < tableData.length - 1) {
        beforeId = row.id
        afterId = tableData[currentIndex + 1].id
      }
      const params = {
        beforeId: beforeId,
        afterId: afterId
      }
      trRequestPost(API.sort, params).then(res => {
        this.loadData()
      })
    },
    loadData() {
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        journalId: this.config?.customize.id
        // portalPageId: JSON.parse(localStorage.getItem('pageInfo')).id,
        // portalPageCode: JSON.parse(localStorage.getItem('pageInfo')).code
      }
      trRequestGet(API.pageQuery, params).then(res => {
        // 获取数据
        const data = res.result?.rows ?? []
        // 根据 sequenceNumber 排序
        if (data.length > 1) {
          data.sort((a, b) => {
            return a.sequenceNumber - b.sequenceNumber
          })
        }

        // 将排序后的数据赋值给表格
        this.tableOption.table.data = data
        bus.$emit('refresh')
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.db-slider {
  .el-input-number__decrease {
    background: var(--db-el-background-1);
    border-right: 1px solid var(--db-background-1);
  }

  .el-input-number__increase {
    background: var(--db-el-background-1);
    border-left: 1px solid var(--db-background-1);
  }
}
.db-setting-wrap {
  padding-top: 16px;
  .el-form-item {
    margin-bottom: 10px !important;
  }
}
.lc-field-body {
  margin: 20px 10px;
}
</style>
