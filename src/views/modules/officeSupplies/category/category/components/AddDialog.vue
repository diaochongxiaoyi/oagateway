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
      <template #visibleOrgId>
        <el-form ref="form" :model="category" label-width="120px">
          <el-form-item label="使用单位" :required="true">
            <gateway-organ-choice v-model="category.visibleOrgId" multiple :disabled="$route.query.type === 'detail'" />
          </el-form-item>
        </el-form>
      </template>
    </tr-form>
    <template slot="footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSave">确认</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { sync } from '@jxcc/tr-utils'
import GatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
import { categorySave, categoryUpdateById, categoryGetOneById } from '../apis'
export default {
  name: 'AddDialog',
  components: { GatewayOrganChoice },
  data() {
    return {
      title: '新建物品类别',
      isEdit: false,
      visible: false,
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
          readonly: false,
          bind: {
            placeholder: '',
            clearable: true,
            maxlength: 50,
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
            optionsFunc: async () => {
              const res = await trRequestPost(`/gateway/user/mainUserOrg/getListBySysCodeExt`, { ext1SplitList: ['office_supplies'] })
              return res?.result ?? []
            }
          },
          on: {
            change: e => {
              if (e.data) {
                this.category.ownerOrgName = e.data?.orgName ?? ''
                this.category.ownerOrgId = e.data?.orgId ?? ''
              }
            }
          }
        },
        {
          id: 'visibleOrgId',
          prop: 'visibleOrgId',
          label: '使用组织',
          slotName: 'visibleOrgId',
          required: true
        },
        {
          id: 'remark',
          prop: 'remark',
          label: '说明',
          column: 1,
          component: 'tr-textarea',
          required: false,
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
        ownerOrgName: ''
      }
    }
  },
  computed: {},
  methods: {
    async show(data) {
      this.category = { ownerOrgName: '' }
      // 先加载所属组织 options
      const orgOptions = await this.categoryModels.find(m => m.id === 'ownerOrgId').bind.optionsFunc()
      if (orgOptions.length === 1) {
        this.category.ownerOrgId = orgOptions[0].orgId
        this.category.ownerOrgName = orgOptions[0].orgName
      }
      if (data) {
        this.title = '修改物品类别'
        this.isEdit = true
        await this.getDetail(data.id) // 建议这里也 await，保证赋值完成
      } else {
        this.title = '新建物品类别'
        this.isEdit = false
        this.category.enable = 1
      }
      // 最后再显示弹窗
      this.visible = true
    },
    getDetail(id) {
      categoryGetOneById({ id }).then(res => {
        this.category = res.result
      })
    },
    async handleSave(status) {
      if (!this.category.visibleOrgId || this.category.visibleOrgId.length === 0) {
        this.$message.warning('请选择使用单位')
        return
      }
      const categoryValid = await this.$refs['category-form'].validate()
      if (!categoryValid) return

      const params = this.category
      if (this.category.id) {
        // 更新
        const [err, res] = await sync(categoryUpdateById(params))
        if (!err) {
          this.$message.success('更新成功')
          this.visible = false
          this.$emit('success', false)
        }
      } else {
        // 保存
        const [err, res] = await sync(categorySave(params))
        if (!err) {
          this.$message.success('新建成功')
          this.visible = false
          this.$emit('success', true)
        }
      }
    }
  }
}
</script>

<style></style>
