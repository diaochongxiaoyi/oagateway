<!--
 * @Descripttion: 表单设计有数据源  数据库表和表字段设置组件
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-18 14:03:13
-->
<template>
  <div>
    <el-form-item label="数据库表" required>
      <el-select v-model="schema.tableCode" clearable style="width: 100%" @change="handleTableChange">
        <el-option v-for="tb in dataTables" :key="tb.tableId" :value="tb.tableCode" :label="`${tb.tableCode}(${tb.tableName})`"></el-option>
      </el-select>
    </el-form-item>
    <el-form-item label="表字段" required>
      <el-select
        v-if="schema.tableCode"
        v-model="schema.fieldCode"
        clearable
        placeholder="请先选择数据库表后，再选择字段"
        style="width: 100%"
        @change="handleColumnsChange"
      >
        <el-option v-for="f in tableColumns" :key="f.value" :value="f.value" :label="`${f.value}(${f.label})`"></el-option>
      </el-select>
      <el-input v-else placeholder="请先选择数据库表后，再选择字段" />
    </el-form-item>
  </div>
</template>

<script>
import { trRequestCacheGet } from '@jxcc/tr-plugin-request'
import formDesignApi from '../../../../apis/form-design'
import { isInMianTable } from '../../../../utils/common.js'
export default {
  name: 'TableField',
  inject: ['designer', 'pageSchema'],
  props: {
    schema: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      // 表字段集合
      tableColumns: []
    }
  },
  computed: {
    // 当前组件对应的字段类型
    currentDataType() {
      const comp = this.designer.state.componentPermissions.filter(it => it.code == this.schema.type)
      if (comp.length) {
        return comp[0].dataType
      } else {
        return null
      }
    },
    // 是否在主表中
    isInMain() {
      return isInMianTable(this.pageSchema, this.schema.id)
    },
    // 数据库表集合
    dataTables() {
      const selectTables = this.designer.state.dataTables
      if (this.isInMain) {
        return selectTables.filter(k => k.tableType === 'masterTable')
      } else {
        return selectTables.filter(k => k.tableType !== 'masterTable')
      }
    }
  },
  watch: {
    'schema.tableCode': {
      handler(nVal, oVal) {
        if (nVal) {
          this.fetchAllTableColumns(nVal)
        }
      }
    }
  },
  mounted() {
    // 初始化
    const tableCode = this.schema.tableCode
    if (tableCode) {
      this.fetchAllTableColumns(tableCode)
    } else {
      // 在主表的的组件 默认选中关联表为主表
      if (this.isInMain) {
        this.$nextTick(() => {
          if (this.dataTables.length) {
            this.schema.tableCode = this.dataTables[0].tableCode
            this.schema.fieldCode = ''
          }
        })
      }
    }
  },
  methods: {
    // 获取所有关联表的表字段 并根据tableCode设置对应的表字段集合
    async fetchAllTableColumns(tableCode) {
      const selectedTableIds = this.dataTables.map(v => v.id)
      if (!selectedTableIds.length) {
        this.tableColumns = []
        return
      }
      // 获取所有关联表的表字段
      const allTablesResp = await trRequestCacheGet(formDesignApi.designTableGetAll, {
        selectedTableIds: selectedTableIds.join(',')
      })
      if (allTablesResp && allTablesResp.result) {
        const tables = allTablesResp.result.filter(it => it.tableCode == tableCode)
        if (tables.length) {
          // 设置当前关联表的表字段集合
          // 表字段根据组件类型过滤数据，只展示同数据类型的字段
          this.tableColumns = Array.from(tables[0]?.columns ?? []).filter(it => this.currentDataType == it.dataType)
        }
      }
    },
    handleTableChange(val) {
      // 关联表变化 清除关联表字段
      this.schema.tableCode = val
      this.schema.fieldCode = ''
    },
    handleColumnsChange(val) {
      const label = this.tableColumns.find(k => k.value === val)?.label
      // 设置fieldName 字段名称
      this.schema.fieldName = label
    }
  }
}
</script>
