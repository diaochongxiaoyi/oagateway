<template>
  <tr-page-layout :title="title" :close="_back">
    <tr-collapse title="物品管理>物品详情">
      <tr-form
        ref="store-form"
        v-model="store"
        :columns="3"
        label-position="right"
        layout="horizontal"
        :models="storeModels"
        :text-mode="false"
      >
      </tr-form>
    </tr-collapse>
    <template #operate>
      <el-button @click="_back">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </tr-page-layout>
</template>
<config>
{
    "title": "新建库存",
    "activeMenu": "/supplies/store/list"
}
</config>
<script>
import { sync } from '@jxcc/tr-utils'
import { storeSave, storeUpdateById, storeGetOneById } from './apis'
export default {
  name: 'add',
  data() {
    return {
      title: '',
      isEdit: false,
      storeModels: [
        {
          id: 'suppliesNo',
          prop: 'suppliesNo',
          label: '物品编号',
          column: 1,
          component: 'tr-input',
          required: true,
          readonly: false,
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
        }
      ],
      store: {}
    }
  },

  computed: {},
  created() {
    const id = this.$route.query.id
    if (id) {
      this.getDetail(id)
      this.title = '编辑库存'
      this.isEdit = true
    } else {
      this.title = '新建库存'
      this.isEdit = false
    }
    this._updateTabName(this.title)
  },
  methods: {
    getDetail(id) {
      storeGetOneById({ id }).then(res => {
        this.store = res.result
      })
    },
    async handleSave(status) {
      const storeValid = await this.$refs['store-form'].validate()
      if (!storeValid) return
      const params = this.store
      if (this.store.id) {
        // 更新
        const [err, res] = await sync(storeUpdateById(params))
        if (!err) {
          this.$message.success('更新成功')
          this._saveToList('/supplies/store/list')
        }
      } else {
        // 保存
        const [err, res] = await sync(storeSave(params))
        if (!err) {
          this.$message.success('新建成功')
          this._saveToList('/supplies/store/list')
        }
      }
    }
  }
}
</script>
