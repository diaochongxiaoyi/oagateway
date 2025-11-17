<template>
  <tr-page-layout>
    <div class="top-title">
      <span class="span-title">物品管理>新建入库</span>
    </div>
    <tr-form
      ref="supplies-form"
      v-model="supplies"
      class="padding20"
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
    "title": "新建物品",
    "activeMenu": "/supplies/supplies/list"
}
</config>
<script>
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { sync } from '@jxcc/tr-utils'
import { suppliesSave, suppliesUpdateById, suppliesGetOneById } from './apis'
export default {
  name: 'add',
  data() {
    return {
      title: '',
      orgOptions: [],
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
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 100,
            minlength: 0
          }
        },
        {
          id: 'ownerOrgId',
          prop: 'ownerOrgId',
          label: '所属组织',
          column: 1,
          component: 'tr-select',
          required: true,
          readonly: false,
          bind: {
            clearable: true,
            labelKey: 'orgName',
            valueKey: 'orgId',
            options: []
          },
          on: {
            change: e => {
              if (e.data) {
                this.loadCategoryOptions()
                this.supplies.ownerOrgName = e.data?.orgName ?? ''
              }
            }
          }
        },
        {
          id: 'categoryId',
          prop: 'categoryId',
          label: '物品类别',
          column: 1,
          component: 'tr-select',
          required: true,
          readonly: false,
          bind: {
            clearable: true,
            labelKey: 'categoryName',
            valueKey: 'id',
            options: []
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
          id: 'inputCount',
          prop: 'inputCount',
          label: '入库数量',
          column: 1,
          component: 'tr-number-input',
          required: true,
          disabled: false,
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
        }
      ],
      supplies: {
        enable: 1,
        ownerOrgId: null,
        ownerOrgName: ''
      }
    }
  },
  computed: {},
  watch: {
    orgOptions(newVal) {
      if (newVal && newVal.length === 1) {
        this.supplies.ownerOrgId = newVal[0].orgId
        this.supplies.ownerOrgName = newVal[0].orgName
      }
    }
  },
  created() {
    this.initOrgOptions()
    const id = this.$route.query.id
    // 自动选中唯一所属组织
    if (id) {
      this.getDetail(id)
      this.isEdit = true
    }
    this._updateTabName(this.title)
  },
  methods: {
    async initOrgOptions() {
      const res = await trRequestPost(`/gateway/user/mainUserOrg/getListBySysCodeExt`, { ext1SplitList: ['office_supplies'] })
      const orgOptions = res?.result ?? []
      this.suppliesModels.find(item => item.id === 'ownerOrgId').bind.options = res?.result ?? []
      if (orgOptions.length === 1) {
        this.supplies.ownerOrgId = orgOptions[0].orgId
        this.supplies.ownerOrgName = orgOptions[0].orgName
        // 自动加载物品类别
      }
      this.loadCategoryOptions()
    },
    async loadCategoryOptions() {
      if (!this.supplies.ownerOrgId) {
        this.categoryOptions = []
        return
      }
      const res = await trRequestGet(`/oaportal/oaBgyp/category/adminList`, { enable: 1, ownerOrgId: this.supplies.ownerOrgId })
      this.suppliesModels.find(item => item.id === 'categoryId').bind.options = res?.result ?? []
    },
    getDetail(id) {
      suppliesGetOneById({ id }).then(res => {
        this.supplies = res.result
      })
    },
    async handleSave(status) {
      const suppliesValid = await this.$refs['supplies-form'].validate()
      if (!suppliesValid) return
      const params = this.supplies
      if (params.unitPrice === '') {
        params.unitPrice = 0
      }
      if (this.supplies.id) {
        // 更新
        const [err, res] = await sync(suppliesUpdateById(params))
        if (!err) {
          this.$message.success('更新成功')
          this._saveToList('/officeSupplies/supplies/supplies/list')
        }
      } else {
        // 保存
        const [err, res] = await sync(suppliesSave(params))
        if (!err) {
          this.$message.success('新建成功')
          this._saveToList('/officeSupplies/supplies/supplies/list')
        }
      }
    }
  }
}
</script>
