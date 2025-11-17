<template>
  <tr-page-layout>
    <div class="top-title">
      <span class="span-title">出入库统计</span>
    </div>
    <div class="padding30">
      <tr-search-form-next v-model="query" :models="queryModels" @reset="_reset" @search="_doSearch"> </tr-search-form-next>
      <tr-table-pro
        ref="tr-table-pro"
        :columns="columns"
        align="center"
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
      >
      </tr-table-pro>
    </div>
    <tr-import-dialog ref="tr-import-dialog" />
  </tr-page-layout>
</template>
<config>
{
  "title": "库存"
}
</config>
<script>
import { trRequestPost } from '@jxcc/tr-plugin-request'
import listMixins from '@/mixins/supplies-list'
import { trRequestGet } from '@jxcc/tr-plugin-request'
import { getOrganId } from '@/utils/index.js'
import { dictDataList } from '@/views/modules/dict/apis'
import { storePageQuery, storeExport } from './apis'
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
              // const ownerOrgId = await getOrganId('Button', '/officeSupplies')
              const res = await trRequestGet(`/oaportal/oaBgyp/category/list`)
              return res?.result ?? []
            }
          }
        },
        {
          id: 'operateType',
          prop: 'operateType',
          label: '操作类型',
          component: 'tr-select',
          bind: {
            labelKey: 'name',
            valueKey: 'code',
            optionsFunc: async () => {
              const res = await dictDataList({ type: 'office_supplies_store_operate_type' })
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
        { type: 'checkbox', width: 40 },
        {
          title: '物品编号',

          minWidth: 120,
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
          title: '所属组织',
          field: 'ownerOrgName',
          minWidth: 100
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
          title: '操作人',
          field: 'operatorUserName',

          minWidth: 100
        },
        {
          title: '操作部门',
          field: 'operatorDeptName',

          minWidth: 100
        },
        {
          title: '操作类型',
          field: 'operateType',

          minWidth: 100,
          cellRender: {
            name: 'tr-select',
            props: {
              labelKey: 'name',
              valueKey: 'code',
              optionsFunc: async () => {
                const res = await dictDataList({ type: 'office_supplies_store_operate_type' })
                return res?.result ?? []
              }
            }
          }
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
          title: '出入库类型',
          field: 'storeType',

          minWidth: 100,
          cellRender: {
            name: 'tr-select',
            props: {
              labelKey: 'name',
              valueKey: 'code',
              optionsFunc: async () => {
                const res = await dictDataList({ type: 'office_supplies_store_type' })
                return res?.result ?? []
              }
            }
          }
        },
        {
          title: '入库数量',
          field: 'inputCount',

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
        },
        {
          title: '剩余库存',
          field: 'restCount',

          minWidth: 100
        },
        {
          title: '备注说明',
          field: 'remark',

          minWidth: 100
        }
      ],
      topButtons: [
        {
          name: '导出',
          title: '导出',
          func: () => storeExport(this.query)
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
      return storePageQuery(params)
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
      return storePageQuery(params)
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
