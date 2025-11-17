<!--
 * @Descripttion: 选择实例表单
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-12-07 10:08:33
-->
<template>
  <el-dialog title="选择流程" :visible.sync="visible" append-to-body>
    <tr-search-form :form-items="formItems" :data="query" @reset="reset" @search="loadData" />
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
import workflowApi from '../../../../apis/workflow'
export default {
  name: 'ChooseFormInstanceDialog',
  inject: ['pageSchema'],
  data() {
    return {
      visible: false,
      formItems: [
        {
          label: '流程名称',
          prop: 'processName'
        },
        {
          label: '完成日期',
          prop: 'processUpdateTime',
          type: 'daterange',
          bind: { 'value-format': 'yyyy-MM-dd' }
        }
      ],
      columns: [
        {
          label: '流程名称',
          prop: 'processName',
          minWidth: 150,
          align: 'center'
        },
        {
          label: '完成日期',
          prop: 'updateTime',
          align: 'center',
          minWidth: 150
        }
      ],
      list: [],
      total: 0,
      formCode: '',
      sysId: '',
      query: {
        pageSize: 10,
        pageNum: 1
      }
    }
  },
  methods: {
    show(code, { formCode, sysId }) {
      this.formCode = formCode
      this.sysId = sysId
      this.visible = true
      this.loadData()
      this.$nextTick(() => {
        this.$refs['tr-table'].setCheckId(code)
      })
    },
    cancel() {
      this.visible = false
    },
    async confirm() {
      const checkRow = this.$refs['tr-table'].getRadioRow()
      if (checkRow) {
        const respData = await this.fetchFormInstanceByEntity({
          entityId: checkRow.formDataId,
          formCode: checkRow.formCode,
          formVersion: checkRow.formVersion,
          sysId: checkRow.sysId
        })
        this.visible = false
        this.$emit('result', {
          name: `${checkRow.processName} ${checkRow.updateTime}`,
          ...respData
        })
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
    reset() {
      this.query = {
        pageSize: 10,
        pageNum: 1
      }
      this.loadData()
    },
    // 根据entity查询表单实例
    async fetchFormInstanceByEntity({ entityId, formCode, formVersion, sysId }) {
      const resp = await trRequestGet(formDesignApi.getFormInstanceByEntity, {
        entityId,
        formCode,
        formVersion,
        sysId
      }).catch(console.log)
      if (resp && resp.result) {
        return resp.result
      } else {
        return {}
      }
    },
    loadData() {
      const querParams = {
        ...this.query,
        sysId: this.sysId,
        formCode: this.formCode,
        processInstanceState: 'finish',
        // 当前登入人的ID
        processStartUserId: this.$store.state?.user?.sysuser.id || ''
      }
      Object.keys(querParams).forEach(k => {
        if (Array.isArray(querParams[k])) {
          delete querParams[k]
        }
      })
      trRequestGet(workflowApi.getFormInstance, querParams).then(res => {
        this.list = res.result?.rows ?? []
        this.total = res.result?.total ?? 0
      })
    }
  }
}
</script>

<style></style>
