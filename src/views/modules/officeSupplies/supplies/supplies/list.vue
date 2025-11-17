<template>
  <tr-page-layout>
    <div class="top-title">
      <span class="span-title">物品管理</span>
    </div>
    <div class="padding30">
      <tr-search-form-next v-model="query" :models="queryModels" @reset="_reset" @search="_doSearch"> </tr-search-form-next>
      <tr-table-pro
        ref="tr-table-pro"
        :columns="columns"
        :data="list"
        :row-buttons="rowButtons"
        :top-buttons="topButtons"
        border
        resizable
        align="center"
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
  "title": "物品"
}
</config>
<script>
import listMixins from '@/mixins/supplies-list'
import { getOrganId } from '@/utils/index.js'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { suppliesDelFlagById, suppliesPageQuery, suppliesEnable } from './apis'
export default {
  name: 'list',
  mixins: [listMixins],
  data() {
    return {
      firstLoad: true,
      queryModels: [
        {
          id: 'suppliesNo',
          prop: 'suppliesNo',
          label: '物品编号',
          component: 'tr-input',
          bind: {
            placeholder: '自动生成',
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
              const res = await trRequestGet(`/oaportal/oaBgyp/category/list`)
              return res?.result ?? []
            }
          }
        },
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
          id: 'brandName',
          prop: 'brandName',
          label: '品牌',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 100,
            minlength: 0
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
        },
        {
          id: 'updateTime',
          prop: 'updateTime',
          label: '更新时间',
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
                      query: { id: row.id }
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
          title: '所属组织',
          field: 'ownerOrgName',

          minWidth: 100
        },
        {
          title: '物品类别',
          field: 'categoryName',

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
          title: '单价',
          field: 'unitPrice',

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
          title: '总库存',
          field: 'totalCount',

          minWidth: 100,
          cellRender: {
            name: 'tr-number-input',
            props: {
              max: 999999999,
              min: 0,
              precision: 0,
              thousandsSep: '',
              decimalSep: '.',
              stripZeros: false
            }
          }
        },
        {
          title: '剩余库存',
          field: 'restCount',

          minWidth: 100,
          cellRender: {
            name: 'tr-number-input',
            props: {
              max: 999999999,
              min: 0,
              precision: 0,
              thousandsSep: '',
              decimalSep: '.',
              stripZeros: false
            }
          }
        },
        {
          title: '状态',
          field: 'enable',

          minWidth: 100,
          cellRender: {
            name: 'tr-select',
            props: {
              options: [
                {
                  label: '启用',
                  value: 1
                },
                {
                  label: '停用',
                  value: 0
                }
              ]
            }
          }
        },
        {
          title: '创建时间',
          field: 'createTime',

          minWidth: 100
        },
        {
          title: '更新时间',
          field: 'updateTime',

          minWidth: 100
        }
      ],
      topButtons: [
        {
          name: '新增',
          title: '新增',
          type: 'primary',
          func: () => {
            this.$router.push({
              path: '/officeSupplies/supplies/supplies/add',
              query: {}
            })
          }
        }
      ],
      rowButtons: [
        {
          name: '库存调整',
          title: '库存调整',
          func: ({ row }) => {
            this.$router.push({
              path: '/officeSupplies/supplies/supplies/fixCount',
              query: { id: row.id }
            })
          }
        },
        {
          name: '删除',
          title: '删除',
          disabled: ({ row }) => {
            return !row.allowedDeleteFlag
          },
          func: ({ row }) => {
            this._handleMessage(
              () => {
                suppliesDelFlagById({ id: row.id }).then(res => {
                  this.$message.success('删除成功')
                  this._reload()
                })
              },
              { type: 'error', msg: '是否确认删除?' }
            )
          }
        },
        {
          name: '启用',
          title: '启用',
          show: ({ row }) => row.enable !== 1,
          func: ({ row }) => {
            this._handleMessage(
              () => {
                suppliesEnable({ ids: row.id, enable: 1 }).then(res => {
                  this.$message.success('启用成功')
                  this._reload()
                })
              },
              { type: 'error', msg: '是否确认启用?' }
            )
          }
        },
        {
          name: '禁用',
          title: '禁用',
          show: ({ row }) => row.enable !== 0,
          func: ({ row }) => {
            this._handleMessage(
              () => {
                suppliesEnable({ ids: row.id, enable: 0 }).then(res => {
                  this.$message.success('禁用成功')
                  this._reload()
                })
              },
              { type: 'error', msg: '是否确认禁用?' }
            )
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
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10
      }
    },
    async _load(params) {
      return suppliesPageQuery(params)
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
