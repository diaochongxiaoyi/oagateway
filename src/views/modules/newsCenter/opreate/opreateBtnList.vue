<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-12 10:08:42
-->
<template>
  <div>
    <el-button v-for="item in btnData" v-show="!item.btnHidden" :key="item.btnName" @click="oprate(item.btnCode, item.isDone)">{{
      item.btnName
    }}</el-button>
    <!--       v-model="addToClass" -->
    <!--       @change="appendToClass" -->
    <el-select v-if="isAddToClass" :value="addToClass" placeholder="添加到分类" style="margin-left: 10px" @visible-change="getClassList">
      <el-option v-for="item in classList" :key="item.id" :label="item.name" :value="item.id" @click.native="appendToClass(item.id)">
      </el-option>
    </el-select>
    <work-flow-dialog ref="workFlowDialog" :is-done="isDone" :btn-id="btnId" :docx-id="docxId"></work-flow-dialog>
    <archiving-dialog ref="archivingDialog"></archiving-dialog>
    <!-- <read-list-dialog ref="readListDialog"></read-list-dialog> -->
    <!--    <base-add-user-choice ref="baseAddUserChoice" :dialog-visible="addUserDialog" @selectData="selectData"></base-add-user-choice>-->
    <gateway-user-choice ref="baseAddUserChoice" :show-input="false" @selectData="selectData"></gateway-user-choice>
    <tr-table-dialog
      ref="tr-table-dialog"
      :load-func="chooseLoadFunc"
      :columns="dialogOption.columns"
      title="阅读记录"
      :table="dialogOption.table"
      :form-data="dialogOption.formData"
      :form-list-types="dialogOption.listTypes"
      :form-items="dialogOption.formItems"
      :error-msg="dialogOption.errorMsg"
      :show-confirm="false"
      @rest="dialogReset"
      @dialogCancel="dialogCancel"
    />
    <tr-table-dialog
      ref="tr-table-dialog-approve"
      :load-func="chooseLoadFuncApprove"
      :columns="dialogOptionApprove.columns"
      title="审批记录"
      :table="dialogOptionApprove.table"
      :form-data="dialogOptionApprove.formData"
      :form-list-types="dialogOptionApprove.listTypes"
      :form-items="dialogOptionApprove.formItems"
      :error-msg="dialogOptionApprove.errorMsg"
      :show-confirm="false"
      @rest="dialogReset"
      @dialogCancel="dialogCancel"
    />
  </div>
</template>
<script>
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import TrTableDialog from '@/components/TrTableDialog'
import BaseAddUserChoice from './baseAddUserChoice.vue'
import ArchivingDialog from './components/archivingDialog.vue'
import WorkFlowDialog from './components/workFlowDialog'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'

export default {
  name: 'opreate-btn-list',
  components: {
    WorkFlowDialog,
    ArchivingDialog,
    BaseAddUserChoice,
    GatewayUserChoice,
    TrTableDialog
  },
  props: {
    btnData: {
      type: Array,
      default: () => [],
      require: true
    },
    btnId: {
      type: [Array, String],
      default: () => []
    },
    textData: {
      type: [Object],
      default: () => {}
    },
    btnDocexId: {
      type: Array,
      default: () => [],
      require: false
    },

    tabType: {
      type: String,
      default: ''
    },

    docxId: {
      type: [Number, String],
      default: 0
    },
    isAddToClass: {
      type: Boolean,
      default: false,
      require: false
    },
    itemData: {
      type: Object,
      default: null,
      require: false
    }
  },
  data() {
    return {
      addToClass: '',
      isDone: true,
      dialogOption: {
        formData: {},
        formItems: [
          {
            label: '操作者',
            prop: 'userName',
            bind: { placeholder: '请输入姓名' }
          },
          {
            label: '员工号',
            prop: 'userNo',
            bind: { placeholder: '请输入员工号' }
          },
          {
            label: '新闻标题',
            prop: 'newsTitle',
            bind: { placeholder: '请输入新闻标题' }
          },
          {
            label: '阅读时间范围',
            prop: 'readTime',
            type: 'daterange',
            bind: {
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        columns: [
          {
            label: '操作者',
            align: 'center',
            prop: 'userName'
          },
          {
            label: '员工号',
            align: 'center',
            prop: 'userNo'
          },
          {
            label: '部门',
            align: 'center',
            prop: 'userDeptName'
          },
          {
            label: '新闻标题',
            align: 'center',
            prop: 'newsTitle'
          },
          {
            label: '阅读时间',
            align: 'center',
            minWidth: 180,
            prop: 'readTime'
          }
        ],
        table: {},
        width: ''
      },
      dialogOptionApprove: {
        formData: {},
        formItems: [
          {
            label: '节点名称',
            prop: 'nodeName',
            bind: { placeholder: '节点名称' }
          },
          {
            label: '审批人',
            prop: 'userName',
            bind: { placeholder: '审批人' }
          },
          {
            label: '处理时间',
            prop: 'createTime',
            type: 'daterange',
            begin: 'Start',
            bind: {
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        columns: [
          {
            label: '节点名称',
            align: 'center',
            prop: 'nodeName'
          },
          {
            label: '审批人',
            align: 'center',
            prop: 'userName'
          },
          {
            label: '审批结果',
            align: 'center',
            prop: 'nodeName'
          },

          {
            label: '处理时间',
            align: 'center',
            minWidth: 180,
            prop: 'createTime'
          },

          {
            label: '审批意见',
            align: 'center',
            prop: 'message'
          },
          {
            label: '历史版本查看',
            align: 'center',
            minWidth: 180,
            prop: 'versionNo',
            render: (number, item, index) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    window.open('/newsCenter/newsAudit/view?id=' + item.id + '&type=versionNo', '_blank')
                  }}
                >
                  {number}
                </span>
              )
            }
          }
        ],
        table: {},
        width: ''
      },
      addUserDialog: false,
      classList: [
        // { label: '分类1', value: 'class1' },
        // { label: '分类2', value: 'class2' }
      ]
    }
  },
  methods: {
    oprate(val, isDone = null) {
      switch (val) {
        case 'to-back':
          //返回
          this.$store.dispatch('tabs/delTab', this.$route)
          this.$router.go(-1)
          break
        case 'to-print':
          //打印预览
          window.print()
          break
        case 'batch-files':
          //批量下载附件
          this.downAll('files')
          break
        case 'batch-img':
          ;``
          //批量下载图片
          this.downAll('img')
          break
        case 'to-readList':
          //阅读记录
          this.$refs['tr-table-dialog'].show()
          break
        case 'approve-list':
          //审批记录
          this.$refs['tr-table-dialog-approve'].show()
          break
      }
    },
    async chooseLoadFuncApprove(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))
      delete param.createTime
      const resp = await this.doGetContractByPageApprpve({ pageNum, pageSize, ...param })
      return resp
    },

    async doGetContractByPageApprpve(params) {
      params.newsId = this.btnId
      const resp = await this.$commonGet('newsCenter', 'newProcessRecords', {
        ...params
      })
      if (resp.code === 200 && resp.result) {
        return {
          rows: resp.result?.rows ?? [],
          total: resp.result?.total ?? 0
        }
      } else {
        return {
          rows: [],
          total: 0
        }
      }
    },
    downAll(val) {
      let downList = []
      if (val === 'files') {
        downList = this.textData.files
        if (!downList) {
          this.$message.warning('此新闻没有附件')
          return
        }
      }
      if (val === 'img') {
        if (this.textData.type === 'normal') {
          downList = this.textData.images
        } else {
          downList = this.textData.imageModels
            .map(item => item.images)
            .flat()
            .filter(image => Object.keys(image).length > 0)
        }
        if (!downList.length) {
          this.$message.warning('此新闻没有图片')
          return
        }
      }
      this.$commonPost('common', 'downloadBatch', downList, {
        responseType: 'blob'
      }).then(res => {
        console.log(res)
        if (res && res.type === 'application/json') {
          return
        } else {
          const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH-mm-ss')
          const downTitle = `${this.textData.title} ${timestamp}.zip`
          console.log('downTitle', downTitle)
          filters.downloadFn(res.data, `${this.textData.title} ${timestamp}.zip`)
        }
      })
    },
    selectData(val) {
      const arr = []
      console.log(val, 12)
      val &&
        val.map(item => {
          arr.push({ userId: item.id, userName: item.name })
        })
      const param = {
        additionUserList: arr,
        docexFileId: this.docxId
      }
      this.$commonPost('docexFile', 'addition', param).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
        }
      })
    },
    getClassList(val) {
      if (val) {
        const params = {
          pageNum: 1,
          pageSize: 20
        }
        this.$commonGet('email', 'itemClassificationAll', params).then(res => {
          if (res.code == 200) {
            if (res.result) {
              if (res.result.total > 20) {
                this.$commonGet('email', 'itemClassificationAll', { pageNum: 1, pageSize: res.result.total }).then(resp => {
                  this.classList = resp.result.rows
                })
              } else this.classList = res.result.rows
            }
          }
        })
      }
    },

    appendToClass(val) {
      console.log('select', val, this.btnId)
      this.addToClass = val
      this.$nextTick(() => {
        this.$emit('appendToClass', val)
      })
    },

    //结束
    finishUpdateBatch() {
      this.$commonGet('email', 'finishUpdateBatch', { docexFileId: this.btnId[0] }).then(res => {
        if (res.code == 200) {
          this.$message.success(`事项${this?.itemData?.title ? this.itemData.title : ''}结束成功`)
          this.$store.dispatch('tabs/delTab', this.$route)
          this.$router.go(-1)
        } else {
          this.$message.error(`事项${this?.itemData?.title ? this.itemData.title : ''}结束失败`)
        }
      })
    },
    //收藏
    collect() {
      this.$commonPost('email', 'addFavor', { id: this.docxId }).then(res => {
        if (res.code == 200) {
          this.$message.success('收藏成功')
          this.$parent.loadData()
        }
      })
    },
    //取消关注
    endReply() {
      const api = this.tabType === 'done' ? 'doneCancelConcern' : 'cancelDetailConcern'
      const param1 = { docexFileId: this.docxId }
      const param2 = { docexFileId: this.docxId, docexFileDetailId: this.btnId[0] }
      const param = this.tabType === 'done' ? param1 : param2
      this.$commonGet('email', api, param).then(res => {
        if (res.code == 200) {
          this.$message.success('取消关注成功')
          this.$parent.loadData()
        }
      })
    },
    dialogReset() {
      this.dialogOption.formData = {}
      this.dialogOptionApprove.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
      setTimeout(() => {
        this.$refs['tr-table-dialog-approve'].loadData(null, null, {})
      }, 0)
    },
    dialogCancel() {
      this.dialogOption.formData = {}
      this.dialogOptionApprove.formData = {}
    },

    async chooseLoadFunc(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))
      delete param.readTime
      param.readTimeStart = param.readTimeBegin
      param.newsId = this.btnId
      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    async doGetContractByPage(params) {
      const resp = await this.$commonGet('newsCenter', 'newLogPage', {
        ...params
      })
      if (resp.code === 200 && resp.result) {
        return {
          rows: resp.result?.rows ?? [],
          total: resp.result?.total ?? 0
        }
      } else {
        return {
          rows: [],
          total: 0
        }
      }
    },
    //关注回复
    reply() {
      const api = this.tabType === 'done' ? 'doneConcern' : 'todoConcern'
      const param1 = { docexFileId: this.docxId }
      const param2 = { docexFileId: this.docxId, docexFileDetailId: this.btnId[0] }
      const param = this.tabType === 'done' ? param1 : param2
      this.$commonGet('email', api, param).then(res => {
        if (res.code == 200) {
          this.$message.success('关注回复成功')
          this.$parent.loadData()
        }
      })
    },
    //取消收藏
    endCollect() {
      this.$commonPost('email', 'cancelFavor', {
        id: this.docxId
      }).then(res => {
        if (res.code == 200) {
          this.$message.success('取消收藏成功')
          this.$parent.loadData()
        }
      })
    }
  }
}
</script>
<style>
.custom-dialog-width {
  width: 500px; /* 设置为视口宽度的一半 */
}
.click {
  color: #00afff;
  cursor: pointer;
}
</style>
