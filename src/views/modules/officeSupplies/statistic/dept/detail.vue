<template>
  <div>
    <div class="top-title">
      <span class="span-title">部门统计详情</span>
    </div>
    <div class="padding20">
      <tr-search-form-next v-model="query" :models="queryModels" @reset="_reset" @search="_doSearch"> </tr-search-form-next>
      <tr-table-pro
        ref="tr-table-pro"
        :columns="columns"
        :data="list"
        :row-buttons="rowButtons"
        :top-buttons="topButtons"
        border
        resizable
        show-overflow
        align="center"
        pagination
        :page-size="query.pageSize"
        :page-num="query.pageNum"
        :total="total"
        @current-change="_pageChange"
        @size-change="_sizeChange"
      >
      </tr-table-pro>
      <tr-import-dialog ref="tr-import-dialog" />
    </div>
  </div>
</template>
<config>
  {
    "title": "个人统计详情"
  }
</config>
<script>
import listMixins from '@/mixins/list'
import { getOrganId } from '@/utils/index.js'
import { trRequestGet } from '@jxcc/tr-plugin-request'
import { dictDataList } from '@/views/modules/dict/apis'
import { detail, exportDeptStatisticDetail } from './apis'
export default {
  name: 'list',
  mixins: [listMixins],
  data() {
    return {
      queryModels: [
        {
          id: 'suppliesNo',
          prop: 'suppliesNo',
          label: '物品编号',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 32,
            minlength: 0
          }
        },
        {
          id: 'suppliesName',
          prop: 'suppliesName',
          label: '物品名称',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 100,
            minlength: 0
          }
        },
        {
          id: 'categoryId',
          prop: 'categoryId',
          label: '物品类别',
          component: 'tr-select',
          bind: {
            clearable: true,
            labelKey: 'categoryName',
            valueKey: 'id',
            optionsFunc: async () => {
              const ownerOrgId = await getOrganId('Button', '/officeSupplies')
              const res = await trRequestGet(`/oaportal/oaBgyp/category/list`, { ownerOrgId: ownerOrgId[0] })
              return res?.result ?? []
            }
          }
        },
        {
          id: 'createTime',
          prop: 'createTime',
          label: '操作时间',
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
        {
          title: '物品编号',

          minWidth: 100,
          slots: {
            default: ({ row }) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({
                      path: '/officeSupplies/supplies/supplies/detail',
                      query: { id: row.suppliesId, ownerOrgId: this.query.ownerOrgId }
                    })
                  }}
                >
                  {row.suppliesNo}
                </span>
              )
            }
          }
        },
        {
          title: '物品名称',
          field: 'suppliesName',

          minWidth: 100
        },
        {
          title: '物品类别',
          field: 'categoryName',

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
          title: '操作时间',
          field: 'createTime',

          minWidth: 100
        },
        {
          title: '规格',
          field: 'specsName',

          minWidth: 100
        },
        {
          title: '品牌',
          field: 'brandName',

          minWidth: 100
        },
        {
          title: '单位',
          field: 'unitName',

          minWidth: 100
        },
        {
          title: '单价(元)',
          field: 'unitPrice',

          minWidth: 100
        },
        {
          title: '出库数量',
          field: 'outputCount',

          minWidth: 100
        },
        {
          title: '总金额(元)',
          field: 'totalPrice',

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
          name: '导出',
          title: '导出',
          func: () => exportDeptStatisticDetail(this.query)
        }
      ],
      rowButtons: [
        // {
        //   name: '详情',
        //   title: '详情',
        //   icon: 'el-icon-view',
        //   func: ({ row }) => {
        //     this.$router.push({
        //       path: '/supplies/store/detail',
        //       query: { id: row.id }
        //     })
        //   }
        // }
      ]
    }
  },
  methods: {
    _initQuery() {
      const operatorDeptId = this.$route.query.operatorDeptId
      const ownerOrgId = this.$route.query.ownerOrgId
      return {
        pageNum: 1,
        pageSize: 10,
        operatorDeptId: operatorDeptId,
        ownerOrgId: ownerOrgId
      }
    },
    _load(params) {
      const operatorDeptId = this.$route.query.operatorDeptId
      params.operatorUserId = operatorDeptId
      return detail(params)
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
