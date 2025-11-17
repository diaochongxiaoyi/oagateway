<template>
  <tr-page-layout>
    <div class="top-title">
      <span class="span-title">申请审批</span>
    </div>
    <div class="paddinglr30">
      <el-tabs v-model="activeTab" @tab-click="tabClick">
        <tr-search-form-next v-model="query" :models="queryModels" @reset="_reset" @search="_doSearch"> </tr-search-form-next>

        <el-tab-pane label="待审批" :name="0">
          <tr-table-pro
            ref="tr-table-pro"
            align="center"
            :columns="columns"
            :data="list"
            :row-buttons="rowButtons"
            :top-buttons="topButtons"
            border
            resizable
            show-overflow
            pagination
            :page-size="query.pageSize"
            :page-num="query.pageNum"
            :total="total"
            @current-change="_pageChange"
            @size-change="_sizeChange"
          ></tr-table-pro>
        </el-tab-pane>
        <el-tab-pane label="已审批" :name="1">
          <tr-table-pro
            ref="tr-table-pro"
            align="center"
            :columns="columns"
            :data="list"
            :top-buttons="topButtons"
            border
            resizable
            show-overflow
            pagination
            :page-size="query.pageSize"
            :page-num="query.pageNum"
            :total="total"
            @current-change="_pageChange"
            @size-change="_sizeChange"
          >
          </tr-table-pro>
        </el-tab-pane>
      </el-tabs>
    </div>
    <tr-import-dialog ref="tr-import-dialog" />
  </tr-page-layout>
</template>
<config>
{
  "title": "申请审批"
}
</config>
<script>
import listMixins from '@/mixins/supplies-list'
import { dictDataList } from '@/views/modules/dict/apis'
import { approvalPageQuery } from './apis'
export default {
  name: 'list',
  mixins: [listMixins],
  data() {
    return {
      activeTab: 0,
      queryModels: [
        {
          id: 'applyNo',
          prop: 'applyNo',
          label: '申请单编号',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 32,
            minlength: 0
          }
        },
        {
          id: 'applyTitle',
          prop: 'applyTitle',
          label: '申请单名称',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 200,
            minlength: 0
          }
        },
        {
          id: 'applicantName',
          prop: 'applicantName',
          label: '申请人',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 64,
            minlength: 0
          }
        },
        {
          id: 'applicantDeptName',
          prop: 'applicantDeptName',
          label: '申请部门',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 120,
            minlength: 0
          }
        },
        {
          id: 'applyState',
          prop: 'applyState',
          label: '状态',
          component: 'tr-select',
          bind: {
            labelKey: 'name',
            valueKey: 'code',
            clearable: true,
            optionsFunc: async () => {
              const res = await dictDataList({ type: 'office_supplies_apply_state' })
              return res?.result ?? []
            }
          }
        },
        {
          id: 'createTime',
          prop: 'createTime',
          label: '创建时间',
          splitField: true,
          component: 'tr-date-picker',
          bind: {
            placeholder: '请选择',
            clearable: true,
            type: 'daterange',
            format: 'yyyy-MM-dd',
            valueFormat: 'yyyy-MM-dd'
          }
        }
      ],
      columns: [
        { type: 'checkbox', width: 40 },
        {
          title: '申请单编号',
          minWidth: 100,
          slots: {
            default: ({ row }) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({ path: '/officeSupplies/apply/apply/detail', query: { id: row.applyId, type: 'view' } })
                  }}
                >
                  {row.applyNo}
                </span>
              )
            }
          }
        },
        {
          title: '申请单名称',
          field: 'applyTitle',
          minWidth: 100
        },
        {
          title: '总金额(元)',
          field: 'totalPrice',
          minWidth: 100
        },
        {
          title: '申请人',
          field: 'applicantName',
          minWidth: 100
        },
        {
          title: '申请部门',
          field: 'applicantDeptName',
          minWidth: 100
        },
        {
          title: '创建时间',
          field: 'createTime',
          minWidth: 100
        }
      ],
      topButtons: [],
      rowButtons: [
        {
          name: '审批',
          title: '审批',
          show: ({ row }) => row.approvalFlag === 0,
          func: ({ row }) => {
            this.$router.push({
              path: '/officeSupplies/apply/apply/detail',
              query: { id: row.applyId }
            })
          }
        }
      ]
    }
  },
  mounted() {
    // 初始化查询条件
    if (this._initQuery) {
      this.query = this._initQuery()
    }
    this.loadData()
  },
  methods: {
    tabClick() {
      this.query.approvalFlag = this.activeTab
      this.query.pageNum = 1 // 切换tab时重置页码为1
      this._reload()
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10,
        approvalFlag: this.activeTab
      }
    },
    _load(params) {
      return approvalPageQuery(params)
    }
  }
}
</script>
<style scoped lang="scss">
.click {
  color: #00afff;
  cursor: pointer;
}
</style>
