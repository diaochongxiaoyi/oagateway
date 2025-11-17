<template>
  <tr-page-layout>
    <div class="top-title">
      <span class="span-title">物品管理>库存调整</span>
    </div>
    <tr-form
      ref="supplies-form"
      v-model="supplies"
      class="padding30"
      :columns="2"
      label-position="right"
      layout="horizontal"
      :models="suppliesModels"
      :text-mode="false"
    >
    </tr-form>
    <template #operate>
      <el-button @click="_back">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </tr-page-layout>
</template>
<config>
{
    "title": "调整库存",
    "activeMenu": "/supplies/supplies/fixCount"
}
</config>
<script>
import { sync } from '@jxcc/tr-utils'
import { trRequestGet } from '@jxcc/tr-plugin-request'
import { updateStore, suppliesGetOneById } from './apis'
export default {
  name: 'add',
  data() {
    return {
      title: '',
      isEdit: false,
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
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 100,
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
          column: 1,
          component: 'tr-select',
          required: true,
          disabled: true,
          bind: {
            clearable: true,
            labelKey: 'categoryName',
            valueKey: 'id',
            optionsFunc: async () => {
              const res = await trRequestGet(`/oaportal/oaBgyp/category/list`, { ownerOrgId: this.$route.query.ownerOrgId })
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
          column: 1,
          component: 'tr-input',
          required: false,
          disabled: true,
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
          column: 1,
          component: 'tr-input',
          required: false,
          disabled: true,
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
          column: 1,
          component: 'tr-input',
          required: false,
          disabled: true,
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
          column: 1,
          component: 'tr-number-input',
          required: false,
          disabled: true,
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
            precision: 0,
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
          bind: {
            placeholder: '自动带出',
            clearable: true,
            max: 999999999,
            min: 0,
            precision: 0,
            thousandsSep: '',
            decimalSep: '.',
            stripZeros: false
          }
        },
        {
          id: 'storeType',
          prop: 'storeType',
          label: '调整类型',
          column: 1,
          component: 'tr-select',
          required: true,
          bind: {
            clearable: true,
            labelKey: 'label',
            valueKey: 'code',
            options: [
              {
                code: 'INPUT',
                label: '入库'
              },
              {
                code: 'OUTPUT',
                label: '出库'
              }
            ]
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
          id: 'count',
          prop: 'count',
          label: '数量',
          column: 1,
          component: 'tr-number-input',
          required: true,
          disabled: false,
          bind: {
            clearable: true,
            max: 999999999,
            min: 0,
            precision: 0,
            thousandsSep: '',
            decimalSep: '.',
            stripZeros: false
          }
        },
        {
          id: 'remark',
          prop: 'remark',
          label: '调整说明',
          column: 4,
          component: 'tr-textarea',
          required: true,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            showWordLimit: false,
            maxlength: 500,
            minlength: 0,
            rows: 2
          }
        }
      ],
      supplies: {}
    }
  },

  computed: {},
  created() {
    const id = this.$route.query.id
    if (id) {
      this.getDetail(id)
      this.title = '编辑物品'
      this.isEdit = true
    } else {
      this.title = '新建物品'
      this.isEdit = false
    }
    this._updateTabName(this.title)
  },
  methods: {
    getDetail(id) {
      suppliesGetOneById({ id }).then(res => {
        res.result.categoryId = String(res.result.categoryId)
        this.supplies = res.result
      })
    },
    async handleSave(status) {
      const suppliesValid = await this.$refs['supplies-form'].validate()
      if (!suppliesValid) return
      const params = {}
      params.suppliesId = this.supplies.id
      params.storeType = this.supplies.storeType
      params.remark = this.supplies.remark
      params.count = this.supplies.count
      // 更新
      const [err, res] = await sync(updateStore(params))
      if (!err) {
        this.$message.success('更新成功')
        this._saveToList('/officeSupplies/supplies/supplies/list')
      }
    }
  }
}
</script>
