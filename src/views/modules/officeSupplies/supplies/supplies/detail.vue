<template>
  <div>
    <div class="top-title">
      <span class="span-title">出入库统计详情</span>
    </div>
    <!-- <tr-collapse title="物品管理>新建入库"> -->

    <tr-form
      ref="supplies-form"
      v-model="supplies"
      style="margin-top: 20px"
      :columns="2"
      label-position="right"
      layout="horizontal"
      :models="suppliesModels"
      :text-mode="false"
    >
    </tr-form>
    <tr-table-pro
      ref="tr-table-pro"
      :columns="columns"
      :data="list"
      class="paddinglr30"
      align="center"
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
    <!-- <template #operate>
      <el-button @click="_back">返回</el-button>
    </template> -->
    <fix-count ref="fixCount" @success="submitFix"></fix-count>
    <div style="display: flex; justify-content: center; margin-top: 10px">
      <el-button @click="_back">返回</el-button>
    </div>
  </div>
</template>
<config>
    {
    "title": "物品详情",
    "activeMenu": "/supplies/supplies/detail"
    }
</config>
<script>
import { trRequestGet, trRequestPost, trRequestCacheGet } from '@jxcc/tr-plugin-request'
import { dictDataList } from '@/views/modules/dict/apis'
import listMixins from '@/mixins/list'
import { suppliesGetOneById, pageStoreOfSupplies } from './apis'
import FixCount from './dialog/fix-count.vue'
export default {
  name: 'suppliesdetail',
  components: { FixCount },
  mixins: [listMixins],
  data() {
    return {
      suppliesModels: [
        {
          id: 'suppliesNo',
          prop: 'suppliesNo',
          label: '物品编号',
          column: 1,
          component: 'tr-input',
          required: false,
          disabled: true,
          readonly: false,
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
          column: 1,
          component: 'tr-input',
          required: true,
          disabled: true,
          readonly: false,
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
          disabled: true,
          column: 1,
          component: 'tr-select',
          required: true,
          readonly: false,
          bind: {
            clearable: true,
            labelKey: 'categoryName',
            valueKey: 'id',
            optionsFunc: async () => {
              const res = await trRequestGet(`/oaportal/oaBgyp/category/list`)
              return res?.result ?? []
            }
          },
          on: {
            change: e => {
              if (e.data) {
                this.supplies.categoryNo = e.data?.categoryNo ?? ''
              }
            }
          }
        },
        {
          id: 'specsName',
          prop: 'specsName',
          label: '规格',
          disabled: true,
          column: 1,
          component: 'tr-input',
          required: false,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 100,
            minlength: 0
          }
        },
        {
          id: 'brandName',
          prop: 'brandName',
          label: '品牌',
          disabled: true,
          column: 1,
          component: 'tr-input',
          required: false,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 100,
            minlength: 0
          }
        },
        {
          id: 'unitName',
          prop: 'unitName',
          label: '单位',
          disabled: true,
          column: 1,
          component: 'tr-input',
          required: false,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 100,
            minlength: 0
          }
        },
        {
          id: 'unitPrice',
          prop: 'unitPrice',
          label: '单价',
          disabled: true,
          column: 1,
          component: 'tr-number-input',
          required: false,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            max: 999999999,
            min: 0,
            precision: 2,
            thousandsSep: '',
            decimalSep: '.',
            stripZeros: false
          }
        },
        {
          id: 'totalCount',
          prop: 'totalCount',
          label: '总库存',
          column: 1,
          component: 'tr-number-input',
          required: true,
          disabled: true,
          readonly: false,
          bind: {
            placeholder: '自动带出',
            clearable: true,
            max: 999999999,
            min: 0,
            precision: 2,
            thousandsSep: '',
            decimalSep: '.',
            stripZeros: false
          }
        },
        {
          id: 'restCount',
          prop: 'restCount',
          label: '剩余库存',
          column: 1,
          component: 'tr-number-input',
          required: true,
          disabled: true,
          readonly: false,
          bind: {
            placeholder: '自动带出',
            clearable: true,
            max: 999999999,
            min: 0,
            precision: 2,
            thousandsSep: '',
            decimalSep: '.',
            stripZeros: false
          }
        },
        {
          id: 'ownerOrgName',
          prop: 'ownerOrgName',
          label: '所属单位',
          column: 1,
          component: 'tr-input',
          required: true,
          disabled: true,
          readonly: false
        }
      ],
      supplies: {},
      columns: [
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
          title: '备注说明',
          field: 'remark',

          minWidth: 100
        }
      ],
      rowButtons: [
        {
          name: '数据更正',
          title: '数据更正',
          disabled: ({ row }) => {
            return !(row.operateType === 'CREATE_SUPPLIES' || row.operateType === 'ADJUST_STORE')
          },
          func: ({ row }) => {
            this.$refs.fixCount.show(row)
          }
        }
      ],
      list: []
    }
  },
  created() {
    const id = this.$route.query.id
    if (id) {
      this.getDetail(id)
    }
  },
  methods: {
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10,
        suppliesId: this.$route.query.id
      }
    },
    _load(params) {
      return pageStoreOfSupplies(params)
    },
    getDetail(id) {
      suppliesGetOneById({ id }).then(res => {
        res.result.categoryId = String(res.result.categoryId)
        this.supplies = res.result
      })
    },
    submitFix() {
      this.loadData()
    }
  }
}
</script>
