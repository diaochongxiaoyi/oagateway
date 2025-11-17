<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-07 10:08:33
-->
<template>
  <el-dialog title="关联表单" :visible.sync="visible" append-to-body>
    <tr-search-form :form-items="formItems" :data="query" @reset="reset" @search="doSearch" />
    <tr-table
      ref="tr-table"
      :columns="columns"
      :data="list"
      :page-size="query.pageSize"
      :page-num="query.pageNum"
      show-pagination
      :total="total"
      :table="{
        firstColumn: {
          type: 'radio',
          width: '50'
        }
      }"
      row-click-radio
      key-field="code"
      @current-change="pageChange"
      @size-change="sizeChange"
    ></tr-table>
    <span slot="footer">
      <el-button @click="cancel">取消</el-button>
      <el-button type="primary" @click="confirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { trRequestGet } from '@jxcc/tr-plugin-request'
import formDesignApi from '../../../../apis/form-design'
export default {
  name: 'RelatedProcessDialog',
  inject: ['pageSchema'],
  data() {
    return {
      visible: false,
      formItems: [
        {
          label: '表单名称',
          prop: 'name'
        },
        {
          label: '说明',
          prop: 'remark'
        }
      ],
      columns: [
        {
          label: '表单编码',
          prop: 'code',
          minWidth: 150,
          align: 'center'
        },
        {
          label: '表单名称',
          prop: 'name',
          align: 'center',
          minWidth: 150
        },
        {
          label: '说明',
          prop: 'remark',
          align: 'center',
          minWidth: 150
        }
      ],
      list: [],
      total: 0,
      query: {
        pageSize: 10,
        pageNum: 1,
        // 状态
        state: 'enable',
        // 当前系统
        sysId: this.pageSchema.extendData.sysId,
        // 当前业务实体
        organizationId: this.pageSchema.extendData.organizationId,
        name: '',
        remark: ''
      }
    }
  },
  methods: {
    show(code) {
      this.visible = true
      this.loadData()
      this.$nextTick(() => {
        this.$refs['tr-table'].setCheckId(code)
      })
    },
    cancel() {
      this.visible = false
    },
    confirm() {
      const checkRow = this.$refs['tr-table'].getRadioRow()
      if (checkRow) {
        this.visible = false
        this.$emit('result', checkRow)
      } else {
        this.$message.warning('请选择')
      }
    },
    pageChange(e) {
      this.query.pageNum = e
      this.loadData()
    },
    sizeChange(e) {
      this.query.pageSize = e
      this.query.pageNum = 1
      this.loadData()
    },
    doSearch() {
      this.query.pageNum = 1
      this.loadData()
    },
    reset() {
      this.query = {
        pageSize: 10,
        pageNum: 1,
        // 状态
        state: 'enable',
        // 当前系统
        sysId: this.pageSchema.extendData.sysId,
        // 当前业务实体
        organizationId: this.pageSchema.extendData.organizationId,
        name: '',
        remark: ''
      }
      this.loadData()
    },

    loadData() {
      trRequestGet(formDesignApi.designPageQuery, this.query).then(res => {
        this.list = res.result?.rows ?? []
        this.total = res.result?.total ?? 0
      })
    }
  }
}
</script>

<style></style>
