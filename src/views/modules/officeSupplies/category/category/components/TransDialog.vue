<template>
  <el-dialog v-if="visible" :title="title" :close-on-click-modal="false" :visible.sync="visible" width="1000px" @close="visible = false">
    <tr-form
      ref="category-form"
      v-model="category"
      :columns="1"
      label-position="right"
      layout="horizontal"
      :models="categoryModels"
      :text-mode="false"
    >
    </tr-form>
    <template slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSave">确认</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { sync } from '@jxcc/tr-utils'
import { trRequestGet } from '@jxcc/tr-plugin-request'
import { setTransfer } from '../apis'
export default {
  name: 'AddDialog',
  data() {
    return {
      title: '转移物品类别',
      isEdit: false,
      visible: false,
      categoryModels: [
        {
          id: 'toCategoryId',
          prop: 'toCategoryId',
          label: '目标物品类别',
          column: 1,
          component: 'tr-select',
          required: true,
          readonly: false,
          bind: {
            clearable: true,
            labelKey: 'categoryName',
            valueKey: 'id',
            optionsFunc: async () => {
              const res = await trRequestGet(`/oaportal/oaBgyp/category/list`, { ownerOrgId: this.ownerOrgId })
              return res?.result ?? []
            }
          }
        }
      ],
      category: {}
    }
  },
  computed: {},
  methods: {
    show(data, ownerOrgId) {
      if (data) {
        this.title = '转移物品类别'
        this.category.fromCategoryId = data.id
      }
      this.ownerOrgId = ownerOrgId
      this.visible = true
    },
    async handleSave(status) {
      const categoryValid = await this.$refs['category-form'].validate()
      if (!categoryValid) return
      const params = this.category
      const [err, res] = await sync(setTransfer(params))
      if (!err) {
        this.$message.success('转移成功')
        this.visible = false
        this.$emit('success', false)
      }
    }
  }
}
</script>

<style></style>
