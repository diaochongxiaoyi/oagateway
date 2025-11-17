<template>
  <div>
    <div class="top-title">
      <span class="span-title">类别管理>类别详情</span>
    </div>
    <tr-form
      ref="category-form"
      v-model="category"
      style="margin-top: 20px"
      class="padding20"
      :columns="1"
      label-position="right"
      layout="horizontal"
      :models="categoryModels"
      :text-mode="false"
    >
    </tr-form>
    <tr-table-pro
      ref="tr-table-pro"
      :columns="columns"
      :data="list"
      class="paddinglr30"
      align="center"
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
    <div style="display: flex; justify-content: center; margin-top: 10px">
      <el-button @click="_back">返回</el-button>
    </div>
  </div>
</template>

<script>
import { categoryGetOneById, pageSuppliesOfCategory, exportCategorySupplies } from './apis'
import listMixins from '@/mixins/list'
export default {
  name: 'categorydetail',
  mixins: [listMixins],
  data() {
    return {
      categoryModels: [
        {
          id: 'categoryNo',
          prop: 'categoryNo',
          label: '类别编号',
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
          id: 'categoryName',
          prop: 'categoryName',
          label: '物品类别名称',
          column: 1,
          component: 'tr-input',
          required: true,
          disabled: true,
          readonly: false,
          bind: {
            placeholder: '',
            clearable: true,
            maxlength: 50,
            minlength: 0
          }
        },

        {
          id: 'ownerOrgName',
          prop: 'ownerOrgName',
          label: '所属组织',
          column: 1,
          component: 'tr-input',
          required: true,
          disabled: true,
          readonly: false,
          bind: {
            placeholder: '',
            clearable: true,
            maxlength: 50,
            minlength: 0
          }
        },
        {
          id: 'visibleOrgName',
          prop: 'visibleOrgName',
          label: '使用单位',
          column: 1,
          component: 'tr-input',
          required: true,
          disabled: true,
          readonly: false,
          bind: {
            placeholder: '',
            clearable: true,
            minlength: 0
          }
        },
        {
          id: 'remark',
          prop: 'remark',
          label: '说明',
          column: 1,
          component: 'tr-textarea',
          required: false,
          disabled: true,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            showWordLimit: false,
            maxlength: 500,
            minlength: 0,
            rows: 2
          }
        },
        {
          id: 'enable',
          prop: 'enable',
          label: '状态',
          column: 1,
          component: 'tr-switch',
          required: true,
          disabled: true,
          readonly: false,
          bind: {
            activeValue: 1,
            inactiveValue: 0,
            activeText: '启用',
            inactiveText: '停用'
          }
        }
      ],
      category: {
        enable: '0'
      },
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
                      query: { id: row.id, ownerOrgId: this.query.ownerOrgId }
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
          name: '导出',
          title: '导出',
          type: 'primary',
          func: () => {
            exportCategorySupplies(this.query)
          }
        }
      ]
    }
  },
  created() {
    const id = this.$route.query.id
    if (id) {
      this.getDetail(id)
    }
  },
  methods: {
    getDetail(id) {
      categoryGetOneById({ id }).then(res => {
        this.category = res.result
      })
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10,
        categoryId: this.$route.query.id
      }
    },
    _load(params) {
      return pageSuppliesOfCategory(params)
    }
  }
}
</script>

<style></style>
