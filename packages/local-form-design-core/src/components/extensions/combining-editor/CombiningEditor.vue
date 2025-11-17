<!--
 * @Descripttion: 组合文本配置组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-07 10:55:51
-->
<template>
  <div>
    <el-form-item label="预览">
      <el-input :value="previewContent"></el-input>
    </el-form-item>
    <el-form-item label="组合规则">
      <el-button @click="handleCombiningSetting">设置规则</el-button>
    </el-form-item>
    <add-combining-dialog ref="add-combining-dialog" :schema="schema" @confirm="handleConfirm" />
  </div>
</template>

<script>
import AddCombiningDialog from './AddCombiningDialog.vue'
export default {
  name: 'CombiningEditor',
  components: { AddCombiningDialog },
  props: {
    schema: {
      type: Object,
      default: null,
      require: true
    }
  },
  data() {
    return {
      fieldList: [],
      CombiningType: [
        {
          label: '表单字段',
          value: 'FORM'
        },
        {
          label: '字符串',
          value: 'STRING'
        }
      ]
    }
  },
  computed: {
    previewContent() {
      if (this.schema.componentProps.combining.length) {
        return this.schema.componentProps.combining
          .map(it => {
            if (it.type == 'FORM') {
              return it.fieldName
            } else {
              return it.fieldCode
            }
          })
          .join('')
      } else {
        return ''
      }
    }
  },
  methods: {
    handleCombiningSetting() {
      this.$refs['add-combining-dialog'].show()
    },
    handleConfirm() {}
  }
}
</script>

<style></style>
