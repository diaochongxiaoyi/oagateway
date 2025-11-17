<!--
 * @Descripttion: 字段联动规则配置 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-12 13:21:10
-->
<template>
  <el-dialog v-if="visible" title="字段联动配置" :visible.sync="visible" width="50%">
    <tr-table ref="tr-table" :columns="columns" :data="list" :row-buttons="rowButtons" :top-buttons="topButtons" :list-types="listTypes">
      <template #fields="{ scope }">
        <el-select
          v-model="scope.row.fields"
          placeholder="请选择联动字段"
          style="width: 100%"
          multiple
          @change="handleChange($event, scope)"
        >
          <el-option v-for="(item, index) in fieldList" :key="index" :label="item.fieldName" :value="item.fieldCode"></el-option>
        </el-select>
      </template>
    </tr-table>
    <span slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" @click="confirm">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { treeEach, cloneDeep } from '../../../../../tr-utils'
export default {
  name: 'AddFieldRelationDialog',
  inject: ['pageSchema'],
  props: {
    schema: {
      type: Object,
      default: null,
      require: true
    },
    options: {
      type: Array,
      require: true,
      default: () => []
    }
  },
  data() {
    return {
      visible: false,
      columns: [
        {
          label: '选项',
          minWidth: 80,
          prop: 'option',
          canEdit: true,
          configEdit: {
            label: '选项',
            type: 'select',
            listTypeName: 'optionStatus'
          }
        },
        {
          label: '联动字段',
          minWidth: 120,
          prop: 'fields',
          slotName: 'fields'
        },
        {
          label: '联动字段状态',
          minWidth: 80,
          prop: 'status',
          canEdit: true,
          configEdit: {
            label: '联动字段状态',
            type: 'select',
            listTypeName: 'relationStatus'
          }
        }
      ],
      rowButtons: [
        {
          name: '删除',
          title: '删除',
          type: 'primary',
          func: (row, index, tableData) => {
            this.list.splice(index, 1)
          }
        }
      ],
      topButtons: [
        {
          name: '添加',
          title: '添加',
          type: 'primary',
          func: () => {
            this.list.push({
              // 选项
              option: null,
              // 联动字段集
              fields: [],
              // 联动状态
              status: ''
            })
          }
        }
      ],
      list: [],
      // 字段即
      fieldList: [],

      listTypes: {
        optionStatus: [],
        relationStatus: [
          {
            label: '隐藏',
            value: 'hide'
          },
          {
            label: '不可编辑',
            value: 'readonly'
          },
          {
            label: '可编辑',
            value: 'editable'
          },
          {
            label: '必填',
            value: 'require'
          }
        ]
      }
    }
  },
  watch: {
    options: {
      handler(nVal, oVal) {
        this.$set(this.listTypes, 'optionStatus', nVal)
      },
      immediate: true
    }
  },
  methods: {
    show() {
      this.getFields()
      this.list = cloneDeep(this.schema.componentProps.relation)
      this.visible = true
    },
    confirm() {
      this.schema.componentProps.relation = this.list
      this.visible = false
    },
    handleChange(e, scope) {
      console.log(e, scope)
    },
    getFields() {
      const list = []
      treeEach(this.pageSchema.schemas[0].children, (node, index, arr, parent) => {
        // 排除自己
        if (node.fieldCode == this.schema.fieldCode) {
          return
        }
        // 字段联动设置应不可对系统组件进行联动
        if (node.category == 'SYSTEM') {
          return
        }
        // 去除明细表
        if (node.type == 'detail-table-layout') {
          return false
        }
        if (node.type.includes('layout')) {
          return
        }
        if (['tr', 'td', 'col'].includes(node.type)) {
          return
        }
        const item = {
          // 编码
          fieldCode: node.fieldCode,
          // 名称
          fieldName: node.fieldName
        }
        list.push(item)
      })
      this.fieldList = list
    }
  }
}
</script>

<style></style>
