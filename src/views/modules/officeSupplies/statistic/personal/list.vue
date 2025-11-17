<template>
  <tr-page-layout>
    <div class="top-title">
      <span class="span-title">个人统计</span>
    </div>
    <div class="padding30">
      <tr-search-form-next v-model="query" :models="queryModels" @reset="_reset" @search="_doSearch"> </tr-search-form-next>
      <tr-table-pro
        ref="tr-table-pro"
        :columns="columns"
        :data="list"
        :row-buttons="rowButtons"
        :top-buttons="topButtons"
        align="center"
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
    </div>
    <tr-import-dialog ref="tr-import-dialog" />
  </tr-page-layout>
</template>
<config>
{
  "title": "个人统计"
}
</config>
<script>
import { trRequestPost } from '@jxcc/tr-plugin-request'
import listMixins from '@/mixins/supplies-list'
import { getOrganId } from '@/utils/index.js'
import { pageQuery, exportPersonalStore } from './apis'
export default {
  name: 'list',
  mixins: [listMixins],
  data() {
    return {
      firstLoad: true,
      queryModels: [
        {
          id: 'ownerOrgId',
          prop: 'ownerOrgId',
          label: '所属组织',
          component: 'tr-select',
          bind: {
            clearable: true,
            labelKey: 'orgName',
            valueKey: 'orgId',
            optionsFunc: async () => {
              const res = await trRequestPost(`/gateway/user/mainUserOrg/getListBySysCodeExt`, { ext1SplitList: ['office_supplies'] })
              return res?.result ?? []
            }
          }
        },
        {
          id: 'operatorUserName',
          prop: 'operatorUserName',
          label: '申请人',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 32,
            minlength: 0
          }
        },
        {
          id: 'operatorDeptName',
          prop: 'operatorDeptName',
          label: '申请部门',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 32,
            minlength: 0
          }
        },
        {
          id: 'createTime',
          prop: 'createTime',
          label: '统计时间',
          component: 'tr-date-picker',
          bind: {
            placeholder: '请选择',
            clearable: true,
            rangeSeparator: '-',
            type: 'daterange',
            format: 'yyyy-MM-dd',
            valueFormat: 'yyyy-MM-dd'
          }
        }
      ],
      columns: [
        {
          title: '排名',
          field: 'rankNo',

          minWidth: 100
        },
        {
          title: '所属组织',
          field: 'ownerOrgName',
          minWidth: 100
        },
        {
          title: '申请人',
          field: 'operatorUserName',
          minWidth: 100
        },

        {
          title: '申请部门',
          field: 'operatorDeptName',

          minWidth: 100
        },
        {
          title: '申请次数',
          field: 'applyTimes',

          minWidth: 100
        },
        {
          title: '申请总金额',
          field: 'applyTotalPrice',

          minWidth: 100,
          cellRender: {
            name: 'tr-number-input',
            props: {
              max: 999999999,
              min: 0,
              precision: 2,
              thousandsSep: '',
              decimalSep: '.',
              stripZeros: false
            }
          }
        }
      ],
      topButtons: [
        {
          name: '按次数排名',
          title: '导出',
          func: () => {
            this.query.orderByType = 0
            this._doSearch()
          }
        },
        {
          name: '按金额排名',
          title: '导出',
          func: () => {
            this.query.orderByType = 1
            this._doSearch()
          }
        },
        {
          name: '导出',
          title: '导出',
          func: () => exportPersonalStore(this.query)
        }
      ],
      rowButtons: [
        {
          name: '详情',
          title: '详情',
          func: ({ row }) => {
            this.$router.push({
              path: '/officeSupplies/statistic/personal/detail',
              query: { operatorUserId: row.operatorUserId }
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
    async getOrganId(params) {
      // 过滤掉 null 值

      return pageQuery(params)
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10
      }
    },
    _load(params) {
      if (this.firstLoad) {
        this.firstLoad = false
        return this.getOrganId(params)
      }
      return pageQuery(params)
    }
  }
}
</script>
