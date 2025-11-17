<!--
 * @Descripttion: 数据源配置
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-20 09:19:27
-->
<template>
  <div>
    <el-form-item label="数据源">
      <el-input readonly placeholder="请选择数据源" :value="schema.componentProps.apiName" @click.native="handleChooseDataSource">
        <el-button slot="append" icon="el-icon-search"></el-button>
      </el-input>
    </el-form-item>
    <el-form-item label="显示值">
      <el-select v-model="schema.componentProps.apiLabelKey" style="width: 100%">
        <el-option v-for="(item, index) in apiResultVoList" :key="index" :label="item.fieldNameStr" :value="item.fieldName"></el-option>
      </el-select>
    </el-form-item>
    <el-form-item label="关联值">
      <el-select v-model="schema.componentProps.apiValueKey" style="width: 100%">
        <el-option v-for="(item, index) in apiResultVoList" :key="index" :label="item.fieldNameStr" :value="item.fieldName"></el-option>
      </el-select>
    </el-form-item>
    <data-source-dialog ref="data-source-dialog" @result="handleDataSourceResult" />
  </div>
</template>

<script>
import DataSourceDialog from './components/DataSourceDialog.vue'
import { trRequestGet } from '@jxcc/tr-plugin-request'
import dataSourceApi from '../../../apis/data-source'
export default {
  name: 'DataSourceEditor',
  components: { DataSourceDialog },
  props: {
    schema: {
      type: Object,
      default: null,
      require: true
    }
  },
  data() {
    return {
      apiResultVoList: []
    }
  },
  created() {
    if (this.schema.componentProps.apiId) {
      this.getDataSourceDetail(this.schema.componentProps.apiId)
    }
  },
  methods: {
    getDataSourceDetail(id) {
      // 获取配置详情
      trRequestGet(dataSourceApi.detail, { id }).then(res => {
        this.apiResultVoList = res.result.apiResultVoList
      })
    },
    handleChooseDataSource() {
      const apiCode = this.schema.componentProps.apiCode
      this.$refs['data-source-dialog'].show(apiCode)
    },
    handleDataSourceResult(result) {
      // 重置 apiLabelKey apiValueKey 值
      this.schema.componentProps.apiLabelKey = ''
      this.schema.componentProps.apiValueKey = ''
      this.getDataSourceDetail(result.id)
      this.schema.componentProps.apiName = result.apiName
      this.schema.componentProps.apiCode = result.apiCode
      this.schema.componentProps.apiId = result.id
    }
  }
}
</script>

<style></style>
