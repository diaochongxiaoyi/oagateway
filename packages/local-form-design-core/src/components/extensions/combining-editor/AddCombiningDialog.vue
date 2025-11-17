<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-12 10:09:05
-->
<template>
  <el-dialog title="组合规则配置" :visible.sync="visible" width="50%" :before-close="cancel">
    <tr-table ref="tr-table" :columns="columns" :data="list" :row-buttons="rowButtons" :top-buttons="topButtons" :list-types="listTypes">
      <template #fieldCode="{ scope }">
        <el-select
          v-if="scope.row.type == 'FORM'"
          v-model="scope.row.fieldCode"
          placeholder="请选择表单字段"
          style="width: 100%"
          @change="handleChange($event, scope)"
        >
          <el-option v-for="(item, index) in fieldList" :key="index" :label="item.fieldName" :value="item.fieldCode"></el-option>
        </el-select>
        <el-input v-else v-model="scope.row.fieldCode" placeholder="请输入字符串"> </el-input>
      </template>
    </tr-table>
    <span slot="footer">
      <el-button @click="cancel">取 消</el-button>
      <el-button type="primary" @click="confirm">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { treeEach, cloneDeep } from '../../../../../tr-utils'
export default {
  name: 'AddCombiningDialog',
  inject: ['pageSchema'],
  props: {
    schema: {
      type: Object,
      default: null,
      require: true
    }
  },
  data() {
    return {
      visible: false,
      listTypes: {
        combiningType: [
          {
            label: '表单字段',
            value: 'FORM'
          },
          {
            label: '字符串',
            value: 'STRING'
          }
        ]
      },

      fieldList: [],
      columns: [
        {
          label: '类型',
          minWidth: 80,
          prop: 'type',
          canEdit: true,
          configEdit: {
            label: '类型',
            type: 'select',
            listTypeName: 'combiningType'
          }
        },
        {
          label: '字段/字符串',
          minWidth: 120,
          prop: 'fieldCode',
          slotName: 'fieldCode'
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
            this.list.push({ fieldCode: '', fieldName: '', type: 'FORM' })
          }
        }
      ],
      list: []
    }
  },
  methods: {
    show() {
      // 不存在组合规则默认生成三个
      if (!this.schema.componentProps.combining.length) {
        this.list.push({ fieldCode: '', fieldName: '', type: 'FORM' })
        this.list.push({ fieldCode: '', fieldName: '', type: 'STRING' })
        this.list.push({ fieldCode: '', fieldName: '', type: 'FORM' })
      } else {
        this.list = cloneDeep(this.schema.componentProps.combining)
      }
      this.getFields()
      this.visible = true
    },
    cancel() {
      this.list = []
      this.visible = false
    },
    confirm() {
      this.schema.componentProps.combining = this.list.map(it => {
        return { fieldCode: it.fieldCode, fieldName: it.fieldName, type: it.type }
      })
      this.list = []
      this.visible = false
      this.$emit('confirm')
      //   console.log('confirm', this.list)
    },
    handleChange(e, scope) {
      const select = this.fieldList.filter(it => it.fieldCode == e)[0]
      scope.row.fieldName = select.fieldName
      // console.log(event, scope)
    },
    getFields() {
      const list = []
      treeEach(this.pageSchema.schemas[0].children, (node, index, arr, parent) => {
        if (node.type.includes('layout')) {
          return
        }
        if (['tr', 'td', 'col'].includes(node.type)) {
          return
        }
        // 组合文本支持 单行输入 多行输入 数字输入 日期选择 进行组合
        // 日期选择 去除
        if (!['input', 'textarea', 'input-number'].includes(node.type)) {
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
