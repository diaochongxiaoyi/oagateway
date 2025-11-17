<!--
 * @Descripttion: 字段联动配置 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-12 13:19:25
-->
<template>
  <div>
    <el-form-item label="字段联动">
      <el-button @click="handleRelationSetting">设置联动</el-button>
    </el-form-item>
    <add-field-relation-dialog ref="add-field-relation-dialog" :schema="schema" :options="options" />
  </div>
</template>

<script>
import AddFieldRelationDialog from './AddFieldRelationDialog.vue'
import { trRequestPost } from '@jxcc/tr-plugin-request'
export default {
  name: 'FieldRelation',
  components: { AddFieldRelationDialog },
  props: {
    schema: {
      type: Object,
      default: null,
      require: true
    },
    //字段联动选项集合
    customOptions: {
      type: Array,
      default: null
    }
  },
  data() {
    return {
      options: []
    }
  },
  methods: {
    async handleRelationSetting() {
      if (this.customOptions) {
        this.options = this.customOptions
      } else {
        if (this.schema.componentProps.dataSource == 'CUSTOME') {
          this.options = this.schema.componentProps.options
        } else {
          this.options = await this.getInterfaceData()
        }
      }
      if (!this.options.length) {
        this.$message.warning('字段联动选项不能未空')
        return
      }

      this.$refs['add-field-relation-dialog'].show()
    },
    async getInterfaceData() {
      const id = this.schema.componentProps.apiId
      const apiLabelKey = this.schema.componentProps.apiLabelKey
      const apiValueKey = this.schema.componentProps.apiValueKey
      if (id && apiLabelKey && apiValueKey) {
        const resp = await trRequestPost('/gateway/interface/internal/post', { id, sysCode: 'workFlowSystem' })
        const list = resp.result?.content ?? []
        return list.map(it => {
          return {
            label: it[apiLabelKey],
            value: it[apiValueKey]
          }
        })
      } else {
        return []
      }
    }
  }
}
</script>

<style></style>
