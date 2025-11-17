<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-14 10:57:34
-->
<template>
  <div>
    <el-dialog :close-on-click-modal="false" title="转入公文流程" :visible.sync="dialogVisible" width="600px" :before-close="handleClose">
      <el-form ref="formName" label-position="right" label-width="80px" :rules="rules" :model="form">
        <el-form-item v-if="fileList && fileList.length" label="选择文件" prop="name">
          <!-- <el-input v-model="form.fileList" style="width: 80%" maxlength="32"></el-input> -->
          <el-checkbox-group v-model="form.selectList" @change="checkbox">
            <el-checkbox v-for="item in fileList" :key="item.id" style="width: 100%" :label="item">{{ item.fileName }}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="公文标题" prop="title">
          <el-input v-model="form.title" style="width: 80%" maxlength="32"></el-input>
        </el-form-item>
        <el-form-item label="选择流程" prop="processSelect">
          <el-input ref="dialog2" v-model="form.processSelect" style="width: 80%" maxlength="32" @focus="openDialog2()">
            <template #suffix>
              <i class="el-icon-search" @click="openDialog2"></i>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>
    <el-dialog title="选择流程" :visible.sync="dialogVisible2" width="800px">
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <tr-table
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        row-click-radio
        @radio-change="handleRadioChange"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
      <div slot="footer" class="dialog-footer">
        <el-button @click="closeDialogVisible2">取 消</el-button>
        <el-button type="primary" @click="selectDialogVisible2">提 交</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import email from '@/apis/modules/email'

export default {
  name: 'FlowWorkDialog',
  props: {
    btnId: {
      type: [Array, Number, String],
      default: () => []
    },
    docxId: {
      type: [Number, String],
      default: 0
    },
    isDone: {
      // 因为已办和经办是不同的详情接口 默认是已办的
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      fileList: [],
      fileIndex: null,
      dialogVisible: false,
      dialogVisible2: false,
      rules: {
        title: [{ required: true, message: '请输入公文标题', trigger: 'blur' }],
        processSelect: [{ required: true, message: '请选择流程', trigger: 'change' }]
      },
      form: {
        selectList: [],
        title: '',
        processSelect: '',
        processSelectRadio: '',
        processSelectItem: null
      },
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          firstColumn: { type: 'radio', width: 80 }
        },
        rowButtons: [],
        columns: [
          {
            label: '流程id',
            minWidth: 200,
            align: 'center',
            prop: 'processId'
          },
          {
            label: '流程名称',
            align: 'center',
            minWidth: 150,
            prop: 'processName'
          },
          {
            label: '流程类型',
            align: 'center',
            minWidth: 150,
            prop: 'processTypeStr'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '流程名称',
            prop: 'processName',
            type: 'input'
          }
        ]
      }
    }
  },
  mounted() {},
  methods: {
    submitForm() {
      this.$refs['formName'].validate(valid => {
        if (valid) {
          console.log('form', this.form)
          this.$router.push({
            path: '/collaborative-approval/start-workflow',
            query: {
              id: this.form.processSelectItem.id,
              emailTitle: this.form.title,
              emailId: this.btnId,
              emailApi: this.isDone ? 'getItem' : 'getItemDetail',
              fileIndex: this.fileIndex
            }
          })
          this.dialogVisible = false
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },
    showDialog() {
      this.dialogVisible = true
      if (this.docxId && this.docxId !== 0) {
        this.$commonGet('email', 'getSenderFiles', { docexFileId: this.docxId }).then(resp => {
          if (resp.code == 200) {
            if (resp.result) {
              this.fileList = [...this.fileList, ...resp.result]
            }
          }
        })
        this.$commonGet('email', 'getOpinionFiles', { docexFileId: this.docxId }).then(resp => {
          if (resp.code == 200) {
            if (resp.result) {
              this.fileList = [...this.fileList, ...resp.result]
            }
          }
        })
      }
    },
    handleClose() {
      this.dialogVisible = false
      this.fileList = []
      this.form = { selectList: [], title: '', processSelect: '', processSelectRadio: '', processSelectItem: null }
      this.$refs['formName'].resetFields()
    },
    loadWorkFlow() {
      const param = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        ...this.formOption.formData
      }
      this.$commonGet('workflowEmail', 'pageAvailableBySysCode', param).then(resp => {
        if (resp.code == 200) {
          this.tableOption.table.data = resp?.result?.records ?? []
          this.tableOption.table.total = resp?.result?.total ?? 0
          // if (resp.result) {
          //   console.log('loadWorkFlow', resp.result)
          //   ;(this.tableOption.table.data = resp.result.rows), (this.tableOption.table.total = resp.result.total)
          // }
        }
      })
    },
    // handleSelectionChange(row, val) {
    //   console.log(row, val, 12)
    //   this.selectionList = row
    // },
    handleRadioChange(row, radioCheckId) {
      this.form.processSelectRadio = row
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadWorkFlow()
    },
    checkbox(val) {
      this.fileIndex = this.form.selectList.map(val => this.fileList.indexOf(val)).toString()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadWorkFlow(true)
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadWorkFlow()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadWorkFlow(true)
      this.countMaxHeight()
    },
    openDialog2() {
      this.dialogVisible2 = true
      this.form.processSelectRadio = null
      this.loadWorkFlow()
      this.$refs.dialog2.blur()
    },
    closeDialogVisible2() {
      ;(this.dialogVisible2 = false), (this.formOption.formData = {})
      this.tableOption.table.pageNum = 1
      this.form.processSelectRadio = null
    },
    selectDialogVisible2() {
      ;(this.dialogVisible2 = false), (this.formOption.formData = {})
      this.tableOption.table.pageNum = 1
      if (this.form.processSelectRadio) {
        this.form.processSelect = this.form.processSelectRadio.processName
        this.form.processSelectItem = this.form.processSelectRadio
      }
      this.form.processSelectRadio = null
    },
    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>
