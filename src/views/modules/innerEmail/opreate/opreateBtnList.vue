<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-03-12 10:08:42
-->
<template>
  <div>
    <el-button
      v-for="item in btnData"
      v-show="!item.btnHidden"
      :key="item.btnName"
      :type="item.btnStyle"
      @click="oprate(item.btnCode, item.isDone)"
      >{{ item.btnName }}</el-button
    >
    <!--       v-model="addToClass" -->
    <!--       @change="appendToClass" -->
    <el-select v-if="isAddToClass" :value="addToClass" placeholder="添加到分类" style="margin-left: 10px" @visible-change="getClassList">
      <el-option v-for="item in classList" :key="item.id" :label="item.name" :value="item.id" @click.native="appendToClass(item.id)">
      </el-option>
    </el-select>
    <work-flow-dialog ref="workFlowDialog" :is-done="isDone" :btn-id="btnId" :docx-id="docxId"></work-flow-dialog>
    <archiving-dialog ref="archivingDialog"></archiving-dialog>
    <add-class-dialog ref="addClassDialog" @savesuccess="$emit('savesuccess')"></add-class-dialog>
    <alert-dialog :id="docxId" ref="alertDialog" :title="itemData ? itemData.title : ''"></alert-dialog>
    <feedback-dialog :id="docxId" ref="feedbackDialog" :sender-id="senderId"></feedback-dialog>
    <!--    <base-add-user-choice ref="baseAddUserChoice" :dialog-visible="addUserDialog" @selectData="selectData"></base-add-user-choice>-->
    <gateway-user-choice ref="baseAddUserChoice" :multiple="true" :show-input="false" @selectData="selectData"></gateway-user-choice>
    <notice-dialog ref="NoticeDialog"></notice-dialog>
  </div>
</template>
<script>
import AddClassDialog from './components/addClassDialog.vue'
import BaseAddUserChoice from './baseAddUserChoice.vue'
import AlertDialog from './components/alertDialog.vue'
import FeedbackDialog from './FeedbackDialog.vue'
import ArchivingDialog from './components/savingDialog.vue'
import WorkFlowDialog from './components/workFlowDialog'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import NoticeDialog from './components/noticeDialog.vue'
export default {
  name: 'opreate-btn-list',
  components: {
    WorkFlowDialog,
    ArchivingDialog,
    AddClassDialog,
    AlertDialog,
    FeedbackDialog,
    BaseAddUserChoice,
    GatewayUserChoice,
    NoticeDialog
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
    btnDocexId: {
      type: Array,
      default: () => [],
      require: false
    },

    tabType: {
      type: String,
      default: ''
    },
    senderId: {
      type: Number,
      default: 0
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
      addUserDialog: false,
      classList: [
        // { label: '分类1', value: 'class1' },
        // { label: '分类2', value: 'class2' }
      ]
    }
  },
  methods: {
    oprate(val, isDone = null) {
      if (val === 'to-back') {
        //返回
        this.$store.dispatch('tabs/delTab', this.$route)
        this.$router.go(-1)
      }
      const multipleType = ['to-complete', 'to-delete', 'to-delclass', 'to-recovery', 'to-batchComplete']
      const noBtnType = ['to-addclass']
      if ((!this.btnId || !this.btnId.length) && !noBtnType.includes(val)) {
        this.$message.warning('请至少选择一行数据')
        return
      }
      if (this?.btnId?.length > 1 && !multipleType.includes(val)) {
        this.$message.warning('只能选择一条数据')
        return
      }
      if (val === 'to-flow') {
        // 转入流程
        this.isDone = isDone
        this.$refs.workFlowDialog.showDialog()
      } else if (val === 'to-notice') {
        //转公告
        const data = this.itemData
        this.$refs.NoticeDialog.showDialog(data)
      } else if (val === 'to-save') {
        //存档
        const data = this.itemData
        this.$refs.archivingDialog.showDialog(data)
      } else if (val === 'to-complete' || val === 'to-batchComplete') {
        //批量完成
        this.toComplete(val)
      } else if (val === 'to-change') {
        //修改
        this.$router.push({
          name: 'newMatters',
          query: {
            // id: this.btnId[0].id
            id: this.btnId[0]
          }
        })
      } else if (val === 'to-forward') {
        //转发
        if (this.$store.getters.permissionButton.includes('/innerEmail/newMatters')) {
          this.$router.push({
            name: 'newMatters',
            query: {
              id: this.btnId[0],
              ifForward: true,
              type: this.tabType ? this.tabType : 'done'
            }
          })
        } else {
          this.$message.warning('没有转发权限')
        }
      } else if (val === 'to-delete') {
        this.$confirm('数据彻底删除后将无法恢复，请确认是否进行删除操作！', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$emit('delete', this.btnId)
        })
        //删除
      } else if (val === 'to-recovery') {
        //批量恢复
        this.$confirm('数据恢复后该邮件将按原有规则排序，请确认是否进行恢复操作！', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$emit('recovery', this.btnId)
        })
      } else if (val === 'to-addclass') {
        //新增分类
        this.$refs.addClassDialog.addClass()
      } else if (val === 'to-delclass') {
        //删除分类
        this.$emit('delclass')
      } else if (val === 'to-alert') {
        //提醒
        this.$refs.alertDialog.showDialog()
      } else if (val === 'to-opinion') {
        //意见反馈
        this.$refs.feedbackDialog.showDialog()
      } else if (val === 'to-getback') {
        //取回
        this.getBack()
      } else if (val === 'to-end') {
        //结束
        this.$confirm('即将执行结束操作, 是否继续?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.finishUpdateBatch()
        })
      } else if (val === 'to-collect') {
        //收藏
        this.collect()
      } else if (val === 'to-endCollect') {
        //取消收藏
        this.endCollect()
      } else if (val === 'to-endReply') {
        //取消关注
        this.endReply()
      } else if (val === 'to-reply') {
        //关注回复
        this.reply()
      } else if (val === 'to-add') {
        //加签
        this.$refs.baseAddUserChoice.showDialogVisible()
      }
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
    toComplete(val) {
      this.$confirm(
        '完成当前步骤的处理工作，完成后事项将转入到我经办的事项中！<br>' +
          '您可以继续填写意见，但不能修改正文！<br>' +
          '是否继续完成此事项？',
        '提示',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          dangerouslyUseHTMLString: true,
          customClass: 'custom-dialog-width'
        }
      ).then(() => {
        this.$commonPost('docexFile', 'todoItemsFinish', this.btnId).then(res => {
          if (res.code === 200) {
            this.$message({
              type: 'success',
              message: '操作成功!'
            })
            this.$emit('loadData')
            if (val === 'to-complete') {
              this.$store.dispatch('tabs/delTab', this.$route)
              this.$router.go(-1)
            }
          }
        })
      })
    },
    appendToClass(val) {
      console.log('select', val, this.btnId)
      this.addToClass = val
      this.$nextTick(() => {
        this.$emit('appendToClass', val)
      })
      // this.addToClass = null
      // const params = {
      //   labelId: val,
      //   type: this.itemData.handleType == 0 ? 'start' : 'agent'
      // }
      // if (this.itemData.handleType == 1) {
      //   params.docexFileDetailIdList = [this.btnId[0]]
      // } else {
      //   params.docexFileIdList = this.btnId
      // }
      // this.$commonPost('email', 'appendMailsToLabel', params).then(res => {
      //   if (res.code == 200) {
      //     console.log(res)
      //   }
      // })
    },
    //取回
    getBack() {
      this.$commonGet('email', 'retrieve', { docexFileId: this.btnId[0] }).then(res => {
        if (res.code == 200) {
          if (res.result) {
            console.log(res.result)
          }
          this.$message.success('取回成功')
          this.$router.push({
            path: '/innerEmail/draftBox'
          })
        } else {
          this.$message.error('该事项已有人阅读或修改，无法取回')
        }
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
</style>
