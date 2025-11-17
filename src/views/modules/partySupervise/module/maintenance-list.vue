<template>
  <div>
    <div class="top-title">
      <span class="span-title">事项维护</span>
    </div>
    <div class="paddinglbr20">
      <tr-search-form
        :form-items="searchFormItemList"
        :list-types="listTypes"
        :data="query"
        @handleChangeEvent="handleChangeEvent"
        @reset="_reset"
        @search="_doSearch"
      >
      </tr-search-form>
      <p class="gray-bar" />
      <div class="edu-table">
        <tr-table
          ref="tr-table"
          :data="list"
          :total="total"
          :table="tableOption.table"
          :columns="tableOption.columns"
          :row-buttons="tableOption.rowButtons"
          :cell-style="columnStyle"
          @radio-change="handleSelectionChange"
        >
          <template #topButtons>
            <el-button v-btn="'supervisor-maintenance-add'" type="primary" @click="handleAdd">新增事项</el-button>
          </template>
        </tr-table>
      </div>
      <div class="footer-buttons">
        <el-button @click="_back">返回</el-button>
        <el-button type="primary" @click="handleIssue">下发</el-button>
      </div>
    </div>
  </div>
</template>
<config>
{
"title": "督办清单"
}
</config>
<script>
import listMixins from '@/mixins/list'
export default {
  name: 'maintenance-list',
  components: {},
  mixins: [listMixins],
  data() {
    return {
      pageTitle: '',
      listTypes: {
        workType: [
          { label: '年度计划事项', value: '0' },
          { label: '动态事项', value: '1' }
        ]
      },
      // 查询条件
      searchFormItemList: [
        {
          label: `事项名称`,
          prop: `itemName`,
          type: 'input'
        },
        {
          label: `事项类型`,
          prop: `itemType`,
          type: 'select',
          listTypeName: 'workType'
        },
        {
          label: `责任部门`,
          prop: `responsibleOrgName`,
          type: 'input'
        },
        {
          label: `协作部门`,
          prop: `collaboratingOrgName`,
          type: 'input'
        },
        {
          label: `预计开始时间`,
          prop: `1`,
          type: 'daterange',
          begin: 'startStartDate',
          end: 'endStartDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        },
        {
          label: `完成时间`,
          prop: `2`,
          type: 'daterange',
          begin: 'startEndDate',
          end: 'endEndDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        }
      ],
      tableOption: {
        table: {},
        rowId: [],
        rowButtons: [
          {
            name: '编辑',
            func: row => {
              const { id } = this.$route.query
              this.$router.push({
                path: '/partySupervise/add',
                query: {
                  id: row.id,
                  inventoryId: id
                }
              })
            },
            disabled: row => {
              return row.dispatchStatus !== '未下发'
            }
          },
          {
            name: '删除',
            func: row => {
              this.tableSelect = row
              this.$confirm('请确认是否删除?', '确认提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
              }).then(res => {
                if (res) {
                  this.$commonPost('partySupervise', `deleteItems`, { id: this.tableSelect.id })
                    .then(res => {
                      // console.log(res)
                      if (res.success) {
                        this.$message.success(res.message || '')
                        this.loadData()
                      }
                    })
                    .catch(value => {
                      // this.$message.error(value);
                      console.log(value)
                    })
                }
              })
            },
            disabled: row => {
              return row.dispatchStatus !== '未下发'
            }
          }
        ],
        columns: [
          { label: `事项名称`, minWidth: 250, prop: `itemName` },
          { label: `事项类型`, minWidth: 200, prop: `itemTypeName` },
          { label: `牵头部门`, minWidth: 100, prop: `responsibleOrgName` },
          { label: `协作部门`, minWidth: 150, prop: `collaboratingOrgName` },
          { label: `预计开始时间`, minWidth: 200, prop: `startDateStr` },
          { label: `完成时间`, minWidth: 200, prop: `endDateStr` },
          { label: '状态', minWidth: 200, prop: 'dispatchStatus' }
        ]
      },
      tableSelect: {}, // 列表选中
      isEdit: false
    }
  },
  created() {},
  methods: {
    columnStyle({ row, column, rowIndex, columnIndex }) {
      if (columnIndex == 1) {
        return 'background:#ffffff'
      }
    },
    handleIssue() {
      const flag = this.list.findIndex(d => d.dispatchStatus == '未下发') != -1
      if (flag) {
        const { id } = this.$route.query
        this.$commonPost('partySupervise', 'Issue', { id }).then(res => {
          if (res.success) {
            this.$message.success(res.message || '操作成功')
            this.loadData()
          }
        })
      } else {
        this.$message.warning('所有事项均已下发, 请新增事项后重试')
      }
    },
    handleAdd() {
      const { id } = this.$route.query
      this.$router.push({
        path: '/partySupervise/add',
        query: { inventoryId: id }
      })
    },
    handleEdit() {
      const { id } = this.$route.query
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      this.$router.push({
        path: '/partySupervise/add',
        query: {
          id: this.tableSelect.id,
          inventoryId: id
        }
      })
    },
    handleDetail() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      this.$router.push({
        path: '/partySupervise/view/index',
        query: { id: this.tableSelect.id, timeStr: new Date().getTime() }
      })
    },
    handleDelete() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      this._handleMessage(
        () => {
          this.$commonPost('partySupervise', `deleteItems`, { id: this.tableSelect.id })
            .then(res => {
              // console.log(res)
              if (res.success) {
                this.$message.success(res.message || '')
                this.loadData()
              }
            })
            .catch(value => {
              // this.$message.error(value);
              console.log(value)
            })
        },
        { msg: '是否删除选中行，删除后不可恢复，是否继续？' }
      )
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10
      }
    },
    loadData() {
      const { id } = this.$route.query
      const params = {
        ...this.query,
        pageNum: this.query.pageNum,
        pageSize: this.query.pageSize,
        inventoryId: id
      }

      Object.keys(this.query).map(key => {
        const reg = /\d/
        const nkey = reg.test(key) ? key.substring(1, key.length) : key
        params[nkey] = this.query[key]
      })

      const _params = {}
      Object.keys(params).forEach((item, index) => {
        if (!Array.isArray(params[item])) {
          _params[item] = params[item]
        }
      })

      this.$commonGet('partySupervise', 'selectItems', _params).then(res => {
        if (res.result) {
          this.list = res.result || []
        } else {
          this.list = []
        }
      })
    },

    // 列表选中
    handleSelectionChange(e) {
      this.tableSelect = e

      this.isEdit = this.tableSelect?.dispatchStatus == '未下发'
    },
    handleChangeEvent(type, val) {
      console.log('handleChangeEvent事件', type, val)
    }
  }
}
</script>
<style lang="scss" scoped>
.footer-buttons {
  text-align: center;
  margin-top: 16px;
}
</style>
