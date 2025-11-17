<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: leng lengwujun@jxcc.com
 * @Date: 2023-10-17 16:32:22
-->
<template>
  <div class="db-theme-wrap">
    <el-input v-model="datasetNameStr" placeholder="请选择数据集" clearable @focus="openDataSetDialog" @clear="clear">
      <el-button slot="append" icon="el-icon-search" @click="openDataSetDialog" />
    </el-input>
    <data-set-dialog
      ref="dataSetDialog"
      v-bind="$attrs"
      :multiple="multiple"
      :ds-value="dsValue"
      @getDsId="getDsId"
      @getSelectDs="getSelectDs"
    >
      <template #dataSetSelect="{ value }">
        <slot name="dataSetSelect" :value="value" />
      </template>
    </data-set-dialog>
  </div>
</template>

<script>
import dataSetDialog from './dataSetSetting.vue'
export default {
  name: 'index',
  components: { dataSetDialog },
  props: {
    config: {
      type: Object,
      default: () => {}
    },
    datasetName: {
      type: String,
      default: ''
    },
    multiple: {
      type: Boolean,
      default: false
    },
    dsValue: {
      type: [Array, Object],
      default: () => []
    }
  },
  data() {
    return {}
  },
  computed: {
    datasetNameStr() {
      return this.datasetName || this.dsValue?.map(ds => ds.apiName).join(',')
    }
  },
  methods: {
    clear() {
      this.$emit('clear')
    },
    openDataSetDialog() {
      this.$refs.dataSetDialog.dataSetVisible = true
    },
    getDsId(dsId) {
      this.$emit('getDsId', dsId)
    },
    getSelectDs(selectDs) {
      this.$emit('getSelectDs', selectDs)
      if (selectDs.datasetType === 'metrics') {
        this.$emit('getMetricsList', JSON.parse(selectDs.data))
        // 选择数据集时修改当前数据集的状态（指标域或者其他数据集）
        this.$emit('changeIsMetrics', true, selectDs.datasetType)
      } else {
        this.$emit('changeIsMetrics', false, selectDs.datasetType)
      }
    }
  }
}
</script>

<style scoped></style>
