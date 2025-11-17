<template>
  <tr-page-layout :close="_back">
    <tr-collapse title="物品管理>物品详情">
      <tr-form
        ref="store-form"
        v-model="store"
        :columns="3"
        label-position="right"
        layout="horizontal"
        :models="storeModels"
        :text-mode="true"
      >
      </tr-form>
    </tr-collapse>
    <template #operate>
      <el-button @click="_back">返回</el-button>
    </template>
  </tr-page-layout>
</template>
<config>
    {
    "title": "库存查看",
    "activeMenu": "/supplies/store/list"
    }
</config>
<script>
import { storeGetOneById } from './apis'
export default {
  name: 'detail',
  data() {
    return {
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
  created() {
    const id = this.$route.query.id
    if (id) {
      this.getDetail(id)
    }
  },
  methods: {
    getDetail(id) {
      storeGetOneById({ id }).then(res => {
        this.store = res.result
      })
    }
  }
}
</script>
