<template>
  <div>
    <div class="top-title">
      <span class="span-title">督察督办详情</span>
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
            <!--          <el-button v-btn="'supervisor-view-update'" :disabled="!isUpdate" type="primary" @click="handleUpdate">进度更新</el-button>-->
            <!--          <el-button v-btn="'supervisor-view-view'" :disabled="!isView" @click="handleDetail">详情</el-button>-->
            <!--          <el-button v-btn="'supervisor-view-approve'" :disabled="!isApprove" @click="handleApprove">审批</el-button>-->
          </template>
        </tr-table>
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
import TrExtendComp from '@/components/TrExtendComp'
import listMixins from '@/mixins/list'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'view-list',
  components: {},
  mixins: [listMixins],
  data() {
    return {
      pageTitle: '',
      listTypes: {
        workType: [
          { label: '年度计划事项', value: '0' },
          { label: '动态事项', value: '1' }
        ],
        statusTypeList: getDictionaryListFromType('sxzt')
      },
      isUpdate: false,
      isView: false,
      isApprove: false,
      // 查询条件
      searchFormItemList: [
        {
          label: `事项名称`,
          prop: `itemName`,
          type: 'input'
        },
        {
          label: `状态`,
          prop: `status`,
          type: 'select',
          labelKey: 'label',
          valueKey: 'value',
          listTypeName: 'statusTypeList'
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
          label: `实际开始时间`,
          prop: `1`,
          type: 'daterange',
          begin: 'startActualStartDate',
          end: 'endActualStartDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        },
        {
          label: `预计开始时间`,
          prop: `2`,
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
          prop: `3`,
          type: 'daterange',
          begin: 'startEndDate',
          end: 'endEndDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        },
        {
          label: `结项时间`,
          prop: `4`,
          type: 'daterange',
          begin: 'startProjectEndDate',
          end: 'endProjectEndDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        }
      ],
      tableOption: {
        table: {
          rowButtonsConfig: {
            width: 150
          }
        },
        rowId: [],
        rowButtons: [
          {
            name: '进度更新',
            func: row => {
              this.$router.push({
                path: '/partySupervise/view/index',
                query: { id: row.id, timeStr: new Date().getTime(), showUpper: true, showChargePerson: true }
              })
            },
            disabled: row => {
              return !row.isUpdate
            }
          },
          {
            name: '详情',
            func: row => {
              this.$router.push({
                path: '/partySupervise/view/index',
                query: { id: row.id, timeStr: new Date().getTime(), showUpper: true }
              })
            },
            disabled: row => {
              return !row.isViewable
            }
          },
          {
            name: '审批',
            func: row => {
              this.$router.push({
                path: '/partySupervise/view/index',
                query: {
                  id: row.id,
                  timeStr: new Date().getTime(),
                  showApprove: true,
                  showApproveTable: true,
                  toDo: true
                }
              })
            },
            disabled: row => {
              return !row.isApproval
            }
          }
        ],
        columns: [
          { label: `事项名称`, minWidth: 200, prop: `itemName` },
          { label: `状态`, minWidth: 150, prop: `statusName` },
          { label: `事项类型`, minWidth: 200, prop: `itemTypeName` },
          { label: `牵头部门`, minWidth: 150, prop: `responsibleOrgName` },
          { label: `协作部门`, minWidth: 150, prop: `collaboratingOrgName` },
          { label: `预计开始时间`, minWidth: 150, prop: `startDateStr` },
          { label: `完成时间`, minWidth: 150, prop: `endDateStr` }
        ]
      },
      tableSelect: {} // 列表选中
    }
  },
  created() {},
  methods: {
    columnStyle({ row, column, rowIndex, columnIndex }) {
      if (columnIndex == 1) {
        return 'background:#ffffff'
      }
    },
    handleUpdate() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      this.$router.push({
        path: '/partySupervise/view/index',
        query: { id: this.tableSelect.id, timeStr: new Date().getTime(), showUpper: true, showChargePerson: true }
      })
    },
    handleApprove() {
      if (!this.tableSelect.id) {
        this.$message.warning('请选择要查看的数据行')
        return
      }
      this.$router.push({
        path: '/partySupervise/view/index',
        query: {
          id: this.tableSelect.id,
          timeStr: new Date().getTime(),
          showApprove: true,
          showApproveTable: true,
          toDo: true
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
        query: { id: this.tableSelect.id, timeStr: new Date().getTime(), showUpper: true }
      })
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10
      }
    },
    formatSearchParamsGet(params) {
      if (params.parameterMap) {
        const keys = Object.keys(params.parameterMap)
        if (keys && keys.length > 0) {
          keys.forEach((item, index) => {
            if (item.charAt(item.length - 1) !== '_' && item !== 'pageNum' && item !== 'pageSize') {
              params[`l[${index}].k`] = item
              params[`l[${index}].v`] = params.parameterMap[item]
            }
          })
        }
        delete params.parameterMap
      }
      return params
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
      this.$commonGet('partySupervise', 'selectInventoryList', _params).then(res => {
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

      this.isUpdate = e.isUpdate
      this.isView = e.isViewable
      this.isApprove = e.isApproval
    },
    handleChangeEvent(type, val) {
      console.log('handleChangeEvent事件', type, val)
    }
  }
}
</script>
