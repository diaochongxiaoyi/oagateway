<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-02 08:43:18
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2025-06-04 08:24:35
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/index.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">督办督查</span>
    </div>
    <div class="table-page">
      <tr-search-form
        :form-items="searchFormItemList"
        :list-types="listTypes"
        :data="query"
        @handleChangeEvent="handleChangeEvent"
        @reset="_reset"
        @search="_doSearch"
      >
        <template slot="tree">
          {{ currBussName }}
        </template>
        <template #yearRange>
          <div class="year-range-picker">
            <el-date-picker
              v-model="query.beginYear"
              type="year"
              placeholder="开始年份"
              :picker-options="[]"
              value-format="yyyy"
              @change="handleYearChange"
            ></el-date-picker>
            <span class="span-style">&nbsp;至&nbsp;</span>
            <el-date-picker
              v-model="query.endYear"
              type="year"
              placeholder="结束年份"
              :picker-options="[]"
              value-format="yyyy"
              @change="handleYearChange"
            ></el-date-picker>
          </div>
        </template>
      </tr-search-form>
      <div class="edu-table">
        <tr-table
          ref="tr-table"
          :data="list"
          :total="total"
          :table="tableOption.table"
          :columns="tableOption.columns"
          :row-buttons="tableOption.rowButtons"
          :row-button-size="5"
          :page-size="query.pageSize"
          :page-num="query.pageNum"
          :cell-style="columnStyle"
          show-pagination
          @current-change="_pageChange"
          @size-change="_sizeChange"
          @radio-change="handleSelectionChange"
        >
          <template #topButtons>
            <el-button v-btn="'supervisor-year-add'" type="primary" @click="handleAdd">新增年度清单</el-button>
          </template>
        </tr-table>
      </div>

      <year-list-add v-if="yearListAddShow" ref="yearAdd" @refresh="loadData" @close="closeYearListAdd" />
      <export-list ref="exportList" />
    </div>
  </div>
</template>
<config>
{
"title": "督查督办"
}
</config>
<script>
import DepartmentTree from '@/components/PartyBuilding/DepartmentTree'
import listMixins from '@/mixins/list'
import YearListAdd from './components/YearListAdd.vue'
import ExportList from './components/ExportList.vue'
import { mapGetters } from 'vuex'
import { userBussOrganName } from '@jxcc/tr-plugin-api'

export default {
  name: 'index-supervise',
  components: { YearListAdd, ExportList, DepartmentTree },
  mixins: [listMixins],
  computed: {
    ...mapGetters(['currentBussOrganId'])
  },
  watch: {
    currentBussOrganId: {
      handler(newValue, oldValue) {
        // 业务实体id名称转换
        userBussOrganName(newValue).then(res => {
          this.currBussName = res.result[0].orgname
        })
      },
      immediate: true
    }
  },
  data() {
    return {
      yearListAddShow: false,
      listTypes: {
        inventoryStatus: [
          { label: '已创建', value: 0 },
          { label: '已下发', value: 1 },
          { label: '进行中', value: 2 },
          { label: '已结束', value: 3 }
        ]
      },
      // 查询条件
      searchFormItemList: [
        {
          label: `当前组织机构`,
          slotName: 'tree'
        },
        {
          label: `清单名称`,
          prop: `inventoryName`,
          type: 'input'
        },
        {
          label: `年度`,
          slotName: 'yearRange'
        },
        {
          label: `状态`,
          prop: `inventoryStatus`,
          type: 'select',
          listTypeName: 'inventoryStatus'
        },
        {
          label: `创建人`,
          prop: `createByName`,
          type: 'input'
        }
      ],
      tableOption: {
        table: {
          disabledAutoLoad: true,
          rowButtonsConfig: {
            width: 230
          }
        },
        rowId: [],
        rowButtons: [
          {
            name: '详情',
            func: row => {
              this.$router.push({
                path: '/partySupervise/view-list',
                query: { id: row.id, timeStr: new Date().getTime() }
              })
            }
          },
          {
            name: '复用',
            func: row => {
              this.yearListAddShow = true
              setTimeout(() => {
                const _row = JSON.parse(JSON.stringify(row))
                this.tableSelect = row
                const yearAdd = this.$refs.yearAdd
                yearAdd.openDialog(_row)
              }, 500)
            }
          },
          {
            name: '事项维护',
            func: row => {
              this.$router.push({
                path: '/partySupervise/maintenance-list',
                query: { id: row.id, timeStr: new Date().getTime() }
              })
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
                this.$commonPost('partySupervise', 'delInventoryFlagById', {
                  id: this.tableSelect.id
                }).then(res => {
                  if (res.code === 200) {
                    this.$message.success('删除成功')
                    this.loadData()
                  }
                })
              })
            }
          }
        ],

        columns: [
          { label: `清单名称`, minWidth: 250, prop: `inventoryName` },
          { label: `所属单位`, minWidth: 200, prop: `orgName` },
          { label: `年度`, minWidth: 100, prop: `year` },
          { label: `创建人`, minWidth: 150, prop: `createByName` },
          { label: `状态`, minWidth: 150, prop: `inventoryStatusName` }
        ]
      },
      tableSelect: {}, // 列表选中
      currBussName: ''
    }
  },
  created() {},
  methods: {
    closeYearListAdd() {
      this.yearListAddShow = false
    },
    partNodeChange(nodeData) {
      console.log('partNodeChange')
      this.query.orgId = nodeData.id
      this.query.orgName = nodeData.name
      this.query.orgCode = nodeData.coded

      this.loadData()
    },
    columnStyle({ row, column, rowIndex, columnIndex }) {
      if (columnIndex == 1) {
        return 'background:#ffffff'
      }
    },
    handleAdd() {
      this.yearListAddShow = true
      setTimeout(() => {
        const yearAdd = this.$refs.yearAdd
        yearAdd.openDialog()
      }, 500)
    },
    handleMaintenance() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }

      this.$router.push({
        path: '/partySupervise/maintenance-list',
        query: { id: this.tableSelect.id, timeStr: new Date().getTime() }
      })
    },
    handleCopy() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      const yearAdd = this.$refs.yearAdd
      yearAdd.openDialog(this.tableSelect)
    },
    handleExport() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      const exportList = this.$refs.exportList
      exportList.openDialog(this.tableSelect)
    },
    handleDetail() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      this.$router.push({
        path: '/partySupervise/view-list',
        query: { id: this.tableSelect.id, timeStr: new Date().getTime() }
      })
    },
    handleDelete() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }

      this.$confirm('请确认是否删除?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonPost('partySupervise', 'delInventoryFlagById', {
          id: this.tableSelect.id
        }).then(res => {
          if (res.code === 200) {
            this.$message.success('删除成功')
            this.loadData()
          }
        })
      })
    },
    _reset() {
      if (this._initQuery) {
        this.query = this._initQuery()
        this.loadData()
      }
    },
    handleYearChange() {
      const begin = this.query.beginYear
      const end = this.query.endYear
      if (typeof begin == 'string' && typeof end == 'string' && begin > end) {
        this.query.beginYear = end
        this.query.endYear = begin
      }
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10,
        beginYear: [],
        endYear: []
      }
    },
    loadData() {
      const params = {
        ...this.query,
        pageNum: this.query.pageNum,
        pageSize: this.query.pageSize
      }

      Object.keys(this.query).map(key => {
        const reg = /\d/
        const nkey = reg.test(key) ? key.substring(1, key.length) : key
        params[nkey] = this.query[key]
      })

      this.$commonGet('partySupervise', 'queryYearList', this.$utils.common.formatSearchParamsGet(params)).then(res => {
        if (res.result) {
          this.list = (res.result && res.result.records) || []
          this.total = res.result.total
        } else {
          this.list = []
          this.total = 0
        }
      })
    },

    // 列表选中
    handleSelectionChange(e) {
      this.tableSelect = e
    },
    handleChangeEvent(type, val) {
      console.log('handleChangeEvent事件', type, val)
    }
  }
}
</script>
<style lang="scss" scoped>
.year-range-picker {
  display: flex;
  align-items: center;
}
</style>
