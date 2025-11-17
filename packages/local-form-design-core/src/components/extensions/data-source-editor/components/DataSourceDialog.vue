<!--
 * @Descripttion: 数据接口选择
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-20 09:29:43
-->
<template>
  <el-dialog title="数据源列表" :visible.sync="visible" width="50%">
    <tr-search-form label-width="80px" :form-items="formItems" :data="query" @reset="_reset" @search="_doSearch" />
    <tr-table
      ref="tr-table"
      :columns="columns"
      :data="list"
      :page-size="query.pageSize"
      :page-num="query.pageNum"
      show-pagination
      :total="total"
      row-click-radio
      key-field="apiCode"
      :table="{
        firstColumn: {
          type: 'radio',
          width: '50',
          fixed: true
        }
      }"
      @current-change="_pageChange"
      @size-change="_sizeChange"
    ></tr-table>
    <span slot="footer">
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" @click="confirm">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { trRequestGet } from '@jxcc/tr-plugin-request'
import dataSourceApi from '../../../../apis/data-source'
export default {
  name: 'DataSourceDialog',
  data() {
    return {
      visible: false,
      query: {
        apiCode: '',
        apiName: '',
        sysCode: 'formSystem',
        pageNum: 1,
        pageSize: 10
      },
      total: 0,
      list: [],
      formItems: [
        {
          label: 'API编码',
          prop: 'apiCode',
          type: 'input'
        },
        {
          label: 'API名称',
          prop: 'apiName',
          type: 'input'
        }
      ],
      columns: [
        { label: 'API编码', minWidth: 80, prop: 'apiCode' },
        { label: 'API名称', minWidth: 120, prop: 'apiName' }
      ]
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    _reset() {
      this.query = { apiCode: '', apiName: '', pageNum: 1, pageSize: 10 }
      this.loadData()
    },
    _doSearch() {
      this.query.pageNum = 1
      this.loadData()
    },
    _pageChange(e) {
      this.query.pageNum = e
      this.loadData()
    },
    _sizeChange(e) {
      this.query.pageSize = e
      this.query.pageNum = 1
      this.loadData()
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
    show(apiCode) {
      this.visible = true
      this.$nextTick(() => {
        this.$refs['tr-table'].setCheckId(apiCode)
      })
    },
    loadData() {
      trRequestGet(dataSourceApi.pageQuery, this.query).then(res => {
        this.list = res.result.records
        this.total = res.result.total
      })
    }
  }
}
</script>

<style></style>
