<template>
  <div>
    <el-button v-if="isStartNode" type="text" @click="approveDelete">删除<i class="el-icon-delete"></i></el-button>
    <el-button v-for="item in btnList" :key="item.code" type="text" size="large" @click="flowOperate(item)"
      >{{ item.name }}<i v-if="iconList[item.code]" :class="iconList[item.code]"></i
    ></el-button>
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" :width="dialogWidth" top="1vh" append-to-body>
      <tr-block-form ref="baseInfoForm" :rules="rules" label-width="80px" :span-size="1" :form-items="formItems" :data="formPropsInfo">
        <template #checkbox>
          <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="handleCheckAllChange">全选</el-checkbox>
          <div style="margin: 15px 0"></div>
          <el-checkbox-group v-model="formPropsInfo.userIdList">
            <el-checkbox v-for="item in removePeoList" :key="item.id" border :label="item.id">{{ item.name }}</el-checkbox>
          </el-checkbox-group>
        </template>
        <template #print>
          <div class="print__wrapper">
            <el-button type="primary" class="print__btn" @click="handlePrint">打印</el-button>
            <el-tabs v-model="printType" @tab-click="printChange">
              <el-tab-pane label="页面打印" name="pagePrint">
                <div class="printContent">
                  <el-checkbox-group v-model="checkPrint" size="mini" @change="changeCheckbox">
                    <el-checkbox v-for="item in printItem" :key="item" :label="item">{{ item }}</el-checkbox>
                  </el-checkbox-group>
                  <div id="printPreview" class="print_preview" />
                  <!-- <img v-for="item in formImgList" :key="item" class="printImg" :src="item" /> -->
                </div>
              </el-tab-pane>
              <el-tab-pane label="通用模板打印" name="commonPrint">
                <div>
                  <iframe :src="iframeSrc" style="width: 100%; height: 600px"></iframe>
                </div>
              </el-tab-pane>
              <el-tab-pane label="自定义模板打印" name="tempPrint">
                <el-table :show-header="false" :data="printTemplates">
                  <el-table-column label="选择">
                    <template scope="scope">
                      <el-radio v-model="curTempIndex" :label="scope.$index" @change.native="handleCurrentChange(scope.row)">{{
                        scope.row.fileName
                      }}</el-radio>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </div>
        </template>
      </tr-block-form>
      <span v-if="code !== 'print'" slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 催办和督办 -->
    <el-dialog :title="urgeSuperDialogTitle" :visible.sync="urgeSuperDialogVisible" width="50%" append-to-body>
      <tr-block-form
        ref="urgeSuperFormRef"
        :rules="rules"
        label-width="120px"
        :span-size="1"
        :form-items="urgeSuperFormItems"
        :data="urgeSuperviseSaveModel"
      >
        <template #infoMethodSlot>
          <div class="checkbox-wrapper">
            <el-checkbox v-model="urgeSuperviseSaveModel.sendMessageFlag" style="display: block" label="消息通知"></el-checkbox>
            <el-checkbox v-model="urgeSuperviseSaveModel.sendSmsFlag" style="display: block" label="短信"></el-checkbox>
          </div>
        </template>
      </tr-block-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click.native="urgeSuperDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click.native="handleUrgeSuperConfirm">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 流程转换弹窗 -->
    <process-conversion-dialog ref="processConversionDialogRef"> </process-conversion-dialog>
  </div>
</template>
<script>
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'
import { URL } from '../constant'
import ProcessConversionDialog from './ProcessConversionDialog.vue'
import { treeFind } from '@/utils/tree-utils'
import { base64toBlob } from '@/utils'
import { systemId } from '@/settings.js'

export default {
  name: 'FlowOperateTopBtnArray',
  components: { ProcessConversionDialog },
  props: {
    // 表单的配置
    pageSchema: {
      type: Object,
      default: () => {}
    },
    operateBtnList: {
      // 头部的按钮列表
      type: Array,
      default: () => [],
      require: true
    },
    operateParams: {
      // 父组件掉接口用的参数 包括businessKey等 用于子组件调接口
      type: Object,
      default: () => {},
      require: true
    },

    isAdmin: {
      //判断是不是管理员 管理员操作按钮写死
      type: Boolean,
      default: false
    },
    onlyPrint: {
      //判断是不是作废或者结束 操作按钮写死
      type: Boolean,
      default: false
    },
    printDivF: {
      // 打印功能的id 表单信息 也可以自己穿id
      type: String,
      default: '#pageSchema'
    },
    printDivS: {
      // 打印功能的id 审批记录 也可以自己穿id
      type: String,
      default: '#approveRecord'
    },
    isDone: {
      //判断是不是已办页面  字典ext3控制已办页面按钮显示
      type: Boolean,
      default: false
    },
    // 催办 督办 信息
    urgeSuperInfo: {
      type: Object,
      default: () => {}
    },
    // 打印模板
    printTemplates: {
      type: Array,
      default: () => []
    },
    // 模板打印的配置参数
    // formCode,formVersion,sysId,formParam:{xxi:'dd'}
    tempParams: {
      type: Object,
      default: null
    },
    //当前流程实例信息
    processInstanceInfo: {
      type: Object,
      default: null
    },
    isStartNode: {
      type: Boolean,
      default: false
    },
    workflowInfo: {
      type: Object,
      default: () => {}
    },
    approveFileList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      iframeSrc: '',
      allSys: [],
      // 打印类型：页面打印 pagePrint, 模板打印 tempPrint
      printType: 'pagePrint', // tempPrint
      curTemp: null, // 打印模板
      curTempIndex: null,
      adminBtns: [
        { $type: 'flowable:formOperation', code: 'urge', expression: 'urge', name: '催办', value: '催办' },
        { $type: 'flowable:formOperation', code: 'supervise', expression: 'supervise', name: '督办', value: '督办' },
        { $type: 'flowable:formOperation', code: 'cancel', expression: 'cancel', name: '作废', value: '作废' },
        { $type: 'flowable:formOperation', code: 'print', expression: 'print', name: '打印', value: '打印' },
        { $type: 'flowable:formOperation', code: 'down_form', expression: 'down_form', name: '下载表单', value: '下载表单' }
      ],
      printBtns: [
        { $type: 'flowable:formOperation', code: 'again', expression: 'again', name: '重新发起', value: '重新发起' },
        { $type: 'flowable:formOperation', code: 'print', expression: 'print', name: '打印', value: '打印' },
        { $type: 'flowable:formOperation', code: 'down_form', expression: 'down_form', name: '下载表单', value: '下载表单' }
      ],

      // 催办和督办
      urgeSuperviseBtns: [
        { $type: 'flowable:formOperation', code: 'urge', expression: 'urge', name: '催办', value: '催办' },
        { $type: 'flowable:formOperation', code: 'supervise', expression: 'supervise', name: '督办', value: '督办' }
      ],
      // 催办和督办的数据存放
      urgeSuperviseSaveModel: {
        infoMethod: [],
        message: '',
        sendMessageFlag: true,
        sendSmsFlag: false
      },
      urgeSuperDialogVisible: false,
      urgeSuperDialogTitle: '催办', // 督办
      urgeSuperFormItems: [],
      // ---------------------------
      checkPrint: ['表单信息'],
      dialogVisible: false,
      printItem: ['表单信息', '审批记录'],
      formImgList: [],
      removePeoList: [],
      isIndeterminate: true,
      dialogWidth: '40%',
      dialogTitle: '',
      code: '',
      checkAll: false,
      rules: {
        message: [{ required: true, message: '请输入必填信息', trigger: 'change' }]
      },
      formPropsInfo: {
        userIdList: []
      },
      formItems: [],
      iconList: {
        remove_sign: 'el-icon-remove-outline',
        add_sign: 'el-icon-circle-plus-outline',
        stop: 'el-icon-video-pause',
        print: 'el-icon-printer',
        reject: 'el-icon-refresh-left',
        urge: 'el-icon-phone-outline', // 催办
        supervise: 'el-icon-user', // 督办
        cancel: 'el-icon-circle-close',
        process_conversion: 'el-icon-connection',
        workflow_circulation: 'el-icon-message',
        down_form: 'el-icon-download',
        again: 'el-icon-refresh'
      }
    }
  },
  computed: {
    btnList() {
      // 作废结束流程固定显示 管理员固定显示  待办页面 隐藏ext3 为1的按钮  已办页面显示全部
      let returnedBtns
      if (this.onlyPrint) {
        // 动态处理 printBtns
        if (this.$route.query.type === 'start') {
          returnedBtns = [
            { $type: 'flowable:formOperation', code: 'again', expression: 'again', name: '重新发起', value: '重新发起' },
            { $type: 'flowable:formOperation', code: 'print', expression: 'print', name: '打印', value: '打印' },
            { $type: 'flowable:formOperation', code: 'down_form', expression: 'down_form', name: '下载表单', value: '下载表单' }
          ]
        } else {
          returnedBtns = [
            { $type: 'flowable:formOperation', code: 'print', expression: 'print', name: '打印', value: '打印' },
            { $type: 'flowable:formOperation', code: 'down_form', expression: 'down_form', name: '下载表单', value: '下载表单' }
          ]
        }
      } else if (this.isAdmin) {
        returnedBtns = this.adminBtns
      } else if (this.isDone) {
        returnedBtns = this.operateBtnList
      } else {
        returnedBtns = this.operateBtnList.filter(item => !item.ext3)
      }
      // TODO:2024-02-23 数字化办公新增加的功能 => 套红按钮和清稿按钮不在这里显示，在正文组件中显示
      const filteredBtns = returnedBtns.filter(i => {
        if (i.code === 'clear_draft' || i.code === 'set_red' || i.code === 'signature') {
          return false
        }
        return true
      })
      return filteredBtns
    }
  },
  created() {
    this.getAllSys()
  },
  methods: {
    printChange(val) {
      if (val.name === 'commonPrint') {
        const params = {
          id: this.workflowInfo.formDataId,
          code: this.tempParams.formCode,
          version: this.tempParams.formVersion
        }
        this.$commonGet('workflow-instance', 'commonPrint', params, { responseType: 'blob' }).then(res => {
          if (res) {
            const blob = new Blob([res.data], { type: 'application/pdf' })
            const url = window.URL.createObjectURL(blob)
            this.iframeSrc = url + '#toolbar=0'
          }
        })
      }
    },
    approveDelete() {
      this.$confirm('流程数据删除后不可恢复，请谨慎操作！', '提示').then(res => {
        console.log(this.processInstanceInfo)
        if (res) {
          const params = {
            id: this.processInstanceInfo.id || this.processInstanceInfo.businessKey,
            operateRemark: '发起人删除'
          }
          this.$commonPost('workflow', 'delWorkflowInstance', params).then(res => {
            if (res.code === 200) {
              this.$message.success('删除成功')
              this.$router.go(-1)
              this.$store.commit('REFRESH', true)
            }
          })
        }
      })
    },
    /**
     * @description 根据filedCode定位目标schema:this.pageSchema.schemas
     */
    getSchemasByType(type) {
      const targetSchemas = []
      const schemas = this.pageSchema?.schemas
      const schema = treeFind(schemas, (node, index, arr, parent) => {
        if (node.type == type) {
          targetSchemas.push(node)
        }
      })
      return targetSchemas
    },
    // 选择打印模板
    handleCurrentChange(val) {
      this.curTemp = val
    },
    //全选功能
    handleCheckAllChange(val) {
      this.formPropsInfo.userIdList = val
        ? this.removePeoList.map(item => {
            return item.id
          })
        : []
      this.isIndeterminate = false
    },
    /**
     * @description 顶部按钮响应
     * **/
    flowOperate(val) {
      this.code = val.code
      this.dialogWidth = '50%'
      // 将message设置为必填
      this.rules.message[0].required = true
      switch (val.code) {
        case 'cancel':
          this.operateCancel()
          break
        case 'again':
          this.operateAgain()
          break
        case 'reject':
          this.operateReject()
          break
        case 'print':
          this.operatePrint()
          break
        case 'remove_sign':
          this.operateRemoveSign()
          break
        case 'urge':
          this.operateUrge()
          break
        case 'supervise':
          this.operateSupervise()
          break
        case 'process_conversion':
          this.operateProcessConversion()
          break
        case 'workflow_circulation':
          this.operateWorkflowCirculation()
          break
        case 'down_form':
          this.downForm()
          break
        default:
          break
      }
    },
    // -------start of operates---------
    operateCancel() {
      //作废
      this.dialogTitle = '作废'
      this.dialogVisible = true
      this.formItems = [
        {
          label: '作废原因',
          prop: 'message',
          type: 'textarea'
        }
      ]
    },
    operateReject() {
      this.dialogTitle = '取回'
      this.dialogVisible = true
      // 将message设置为非必填
      this.rules.message[0].required = false
      this.formItems = [
        {
          label: '取回原因',
          prop: 'message',
          type: 'textarea'
        }
      ]
    },
    operateAgain() {
      const { processId, processVersion } = this.tempParams
      this.$emit('start-again')
      this.$commonGet('workflow-instance', 'getByProcessIdAndVersion', { processId: processId, processVersion: processVersion }).then(
        res => {
          if (res.code === 200 && res.result) {
            this.$router.push({
              path: '/collaborative-approval/start-workflow',
              query: { id: res.result.id, type: 'reStart' }
            })
          } else {
            this.$message.warning('未获取到流程ID，无法重新发起')
          }
        }
      )
      // 重新发起，跳转到 start-workflow 页面并带上 id
    },
    operatePrint() {
      this.dialogTitle = '打印'
      this.dialogVisible = true
      // 获取表单的宽度
      const myBox = document.querySelector(this.printDivF)
      let dialogWidth = myBox.clientWidth + 78
      if (dialogWidth === 78) {
        dialogWidth = document.querySelector('.left-form').clientWidth + 68
      }
      this.dialogWidth = dialogWidth + 'px'
      this.formItems = [
        {
          slotName: 'print'
        }
      ]
      ;(this.checkPrint = ['表单信息']), (this.formImgList = [])
      this.$nextTick(() => {
        this.changeCheckbox('表单信息')
      })
    },
    operateRemoveSign() {
      this.dialogTitle = '删除审批人员'
      this.formItems = [
        {
          slotName: 'checkbox'
        }
      ]
      this.operateParams.message = '减签'
      this.$commonGet('workflow-instance', 'querySubTask', this.operateParams).then(res => {
        if (res.code === 200 && res.result && res.result.length) {
          this.removePeoList = res.result
          this.dialogVisible = true
          this.formPropsInfo.userIdList = res.result.map(item => {
            return item.id
          })
        } else {
          this.$message.warning('加签人已处理完成，无法减签!')
        }
      })
    },
    downForm() {
      const params = {
        id: this.workflowInfo.formDataId,
        code: this.tempParams.formCode,
        version: this.tempParams.formVersion,
        fileName: this.tempParams ? this.tempParams.processInstanceTitle : this.urgeSuperInfo ? this.urgeSuperInfo.processTitle : ''
      }
      this.$commonGet('workflow-instance', 'commonPrintNew', params, { responseType: 'blob' }).then(res => {
        if (res) {
          const blob = new Blob([res.data], { type: 'application/pdf' })
          const url = window.URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = this.tempParams ? this.tempParams.processInstanceTitle : this.urgeSuperInfo ? this.urgeSuperInfo.processTitle : '' // 设置下载的文件名
          if (!link.download.toLowerCase().endsWith('.pdf')) {
            link.download = link.download + '.pdf'
          }
          link.click()
          window.URL.revokeObjectURL(url) // 释放URL对象
        }
      })
    },
    operateUrge() {
      this.urgeSuperDialogTitle = '催办'
      this.urgeSuperDialogVisible = true
      this.urgeSuperviseSaveModel = this.getUrgeSuperSaveMode()
      this.urgeSuperFormItems = [
        {
          label: '当前处理节点：',
          prop: 'nodeName',
          disabled: true
        },
        {
          label: '催办接收人：',
          prop: 'userName',
          disabled: true
        },
        {
          label: '催办内容：',
          prop: 'message',
          type: 'textarea',
          bind: {
            autosize: {
              minRows: 6,
              maxRows: 6
            },
            maxlength: 200,
            'show-word-limit': true
          }
        },
        {
          label: '催办方式：',
          prop: 'infoMethod',
          slotName: 'infoMethodSlot'
        }
      ]
    },
    operateSupervise() {
      this.urgeSuperDialogTitle = '督办'
      this.urgeSuperDialogVisible = true
      this.urgeSuperviseSaveModel = this.getUrgeSuperSaveMode()
      this.urgeSuperFormItems = [
        {
          label: '当前处理节点：',
          prop: 'nodeName',
          disabled: true
        },
        {
          label: '督办接收人：',
          prop: 'userName',
          disabled: true
        },
        {
          label: '督办内容：',
          prop: 'message',
          type: 'textarea',
          bind: {
            autosize: {
              minRows: 6,
              maxRows: 6
            },
            maxlength: 200,
            'show-word-limit': true
          }
        },
        {
          label: '督办方式：',
          prop: 'infoMethod',
          slotName: 'infoMethodSlot'
        }
      ]
    },
    /**
     * @description 流程转换
     */
    operateProcessConversion() {
      // 获取fileUploader类型组件的fieldCode
      const fileUploaderSchemas = this.getSchemasByType('file-uploader')
      const fileUploaderFiedls = fileUploaderSchemas.map(i => i.fieldCode)
      const formParam = this.tempParams.formParam
      const fileList = []
      this.approveFileList.map(item => {
        item.name = item.fileName
        item.uid = item.id
        fileList.push(item)
      })
      fileUploaderFiedls.forEach(k => {
        formParam[k]?.forEach(obj => {
          if (obj.fileType) {
            fileList.push({
              ...obj
            })
          }
        })
      })
      const { processInstanceTitle, formCode, formVersion, sysId } = this.tempParams
      debugger
      // 填入表单信息
      fileList.push({
        name: `（表单）${processInstanceTitle}`,
        fileType: 'tr-form',
        formCode,
        formVersion,
        sysId,
        // 构建一个假的文件uid
        uid: `${formCode}${formVersion}${sysId}`
      })
      const { processId, processVersion, formDataId } = this.processInstanceInfo
      this.$refs.processConversionDialogRef.show({
        srcFormSchema: this.pageSchema,
        srcProcessId: processId,
        srcProcessVersion: processVersion,
        processInstanceTitle,
        fileList,
        formDataId,
        formCode,
        sysId,
        formVersion: this.processInstanceInfo.formVersion
      })
    },
    /**
     * @description 流程传阅
     */
    operateWorkflowCirculation() {
      this.$confirm('点击确定将跳转至内部邮件-新建事项页面', '流程传阅提示').then(() => {
        this.getFormFile()
      })
    },
    // 获取表单pdf并上传至文件服务器
    getFormFile() {
      const params = {
        id: this.workflowInfo.formDataId,
        code: this.tempParams.formCode,
        version: this.tempParams.formVersion,
        fileName: this.tempParams ? this.tempParams.processInstanceTitle : this.urgeSuperInfo ? this.urgeSuperInfo.processTitle : ''
      }
      this.$commonGet('workflow-instance', 'commonPrintNew', params, { responseType: 'blob' }).then(res => {
        if (res) {
          const blob = new Blob([res.data], { type: 'application/pdf' })
          const formData = new FormData()
          formData.append('file', blob, params.fileName + '.pdf')
          this.$commonPost('common', 'uploadFiles', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(resp => {
            if (resp && resp.code === 200) {
              const fileInfo = resp.result
              const query = this.$route.query
              window.sessionStorage.setItem('workflowFile', JSON.stringify(this.approveFileList))
              this.$router.push({
                path: '/innerEmail/newMatters',
                query: {
                  ...query,
                  formFileId: fileInfo.id,
                  fileName: fileInfo.fileName,
                  filePath: fileInfo.filePath,
                  fileSize: fileInfo.fileSize,
                  fileType: fileInfo.fileType,
                  fileUri: fileInfo.fileUri
                }
              })
            }
          })
        }
      })
    },
    /**
     * @description 将表单转成图片
     * */
    async getFormContentPage() {
      const formEle = document.querySelector(this.printDivF)
      const canvas = await html2canvas(formEle)
      const fileInfo = await this.generatePDF(canvas)
      return fileInfo
    },
    /**
     * @description 将图片插入pdf并上传到文件服务器
     */
    async generatePDF(canvas) {
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const imageWidth = canvas.width
      const imageHeight = canvas.height

      // 计算图片在PDF中的缩放比例和位置
      let ratio = 1
      if (imageWidth > pageWidth) {
        ratio = pageWidth / imageWidth
      } else if (imageHeight > pageHeight) {
        ratio = pageHeight / imageHeight
      }
      const scaledWidth = imageWidth * ratio
      const scaledHeight = imageHeight * ratio
      const marginX = (pageWidth - scaledWidth) / 2
      const marginY = (pageHeight - scaledHeight) / 2

      // 将图片添加到PDF中
      pdf.addImage(canvas, 'PNG', marginX, marginY, scaledWidth, scaledHeight)

      // 如果图片高度超过了PDF页面高度,则分多页添加
      let remainingHeight = imageHeight - pageHeight / ratio
      let position = marginY + scaledHeight
      while (remainingHeight > 0) {
        pdf.addPage()
        const newPageHeight = Math.min(remainingHeight, pageHeight / ratio)
        pdf.addImage(canvas, 'PNG', marginX, 0, scaledWidth, newPageHeight, null, null, 0, position)
        remainingHeight -= newPageHeight
        position += newPageHeight
      }

      const pdfData = pdf.output('blob')
      const formData = new FormData()
      formData.append('file', pdfData, 'webpage.pdf')
      const res = await this.$commonPost('common', 'uploadFiles', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      if (res && res.code === 200) {
        console.log('res = ', res)
        return res.result
      } else {
        return null
      }
    },
    // 获取系统的mobileEntry
    getAllSys() {
      this.$commonGet('base', 'getAllSys').then(res => {
        this.allSys = res.result || []
      })
    },
    // 获取当前系统的mobileEntry
    getSysMobileEntry(systemId) {
      const sysInfo = this.allSys.filter(o => {
        return Number(o.id) === Number(systemId)
      })
      if (sysInfo.length) return sysInfo[0].mobileEntry
      else return ''
    },
    //----------end of operates--------
    // 点击发布催办和督办
    handleUrgeSuperConfirm() {
      const saveModel = this.urgeSuperviseSaveModel
      const mobileEntry = this.getSysMobileEntry(systemId)
      saveModel.businessAppUrlPrefix = mobileEntry
      if (!saveModel.sendMessageFlag && !saveModel.sendSmsFlag) {
        this.$message.warning('请选择一种方式！')
        return
      }
      if (!saveModel.message.length) {
        this.$message.warning('请填写内容！')
        return
      }
      this.$commonPost('workflow-instance', 'taskOperation', saveModel)
        .then(resp => {
          if (resp.code === 200) {
            this.$message.success('发送成功！')
            this.urgeSuperDialogVisible = false
          }
        })
        .catch(console.log)
    },
    getUrgeSuperSaveMode() {
      const message = this.getUrgeSuperMessage()
      const urgeSuperInfo = this.urgeSuperInfo
      const urgeSuperviseSaveModel = {
        ...this.urgeSuperviseSaveModel,
        // sendMessageFlag: true, // 当前只支持消息
        ...urgeSuperInfo,
        message,
        type: this.code,
        infoMethod: []
      }
      return urgeSuperviseSaveModel
    },
    // 拼接默认的发送内容
    getUrgeSuperMessage() {
      const { processTitle = '' } = this.urgeSuperInfo
      const title = this.code === 'urge' ? '催办' : '督办'
      return `你有一条待办任务：${processTitle}，请尽快处理。【来自协同审批${title}】`
    },
    // 打印多选框改动
    changeCheckbox(val) {
      this.formImgList = []
      // 取缔原有的生成图片再打印的方式
      const printPreview = document.querySelector('#printPreview')
      printPreview.innerHTML = ''
      if (val.toString() == '表单信息') {
        this.generateImg(this.printDivF)
      } else if (val.toString() == '审批记录') {
        this.generateImg(this.printDivS)
      } else if (val.toString() == '表单信息,审批记录' || val.toString() == '审批记录,表单信息') {
        this.generateImg(this.printDivF)
        this.generateImg(this.printDivS)
      }
    },
    //关闭弹框
    cancel() {
      this.formPropsInfo.userIdList = []
      this.dialogVisible = false
    },
    //表单内容生成图片
    generateImg(val) {
      this.$nextTick(() => {
        const printPreview = document.querySelector('#printPreview')
        const myBox = document.querySelector(val) // 获取ref里面的内容
        if (!myBox) {
          return
        }
        const clonedNode = myBox.cloneNode(true) // 复制一个
        // 获取所有富文本
        const edits = myBox.querySelectorAll('.tox-edit-area__iframe')
        // 处理打印页的富文本
        edits.forEach(item => {
          const body = item.contentWindow.document.body
          const editText = clonedNode.querySelector('#' + body.dataset.id + '_ifr')
          editText.parentNode.innerHTML = body.innerHTML
        })
        clonedNode.setAttribute('style', `width:100%;height: ${myBox.height}px;`)
        // input去掉placeholder
        const allInput = clonedNode.querySelectorAll('input')
        allInput.forEach(item => {
          item.placeholder = ''
          item.style.backgroundColor = 'white'
        })
        // textarea分行处理
        const allTextarea = clonedNode.querySelectorAll('textarea')
        allTextarea.forEach(item => {
          // 存在id有值的文本框都是富文本的文本框
          if (item.id === '') {
            item.placeholder = ''
            const temp = item.value.replaceAll('\n', '<br />')
            item.outerHTML =
              '<div class="el-textarea__inner" disabled="disabled" style="min-height: 83.8182px;height: ' +
              item.style.height +
              ';background-color: white;">' +
              temp +
              '</div>'
          }
        })
        // 处理el-radio不可选颜色偏浅
        const allRadio = clonedNode.querySelectorAll('.el-radio__input')
        allRadio.forEach(item => {
          item.classList = item.classList.value.includes('is-checked') ? 'el-radio__input is-checked' : 'el-radio__input'
        })
        // 处理el-checkbox不可选颜色偏浅
        const allCheckbox = clonedNode.querySelectorAll('.el-checkbox__input')
        allCheckbox.forEach(item => {
          item.classList = item.classList.value.includes('is-checked') ? 'el-checkbox__input is-checked' : 'el-checkbox__input'
        })
        printPreview.appendChild(clonedNode) // 放到printPreview后面
        // 处理富文本i
      })
    },
    //打印
    printNewWindow() {
      const _this = this
      // 先生成图片
      const node = document.querySelector('#printPreview')
      html2canvas(node, {
        useCORS: true, // 是否尝试使用CORS从服务器加载图像
        allowTaint: true,
        dpi: 600, // 解决生产图片模糊
        scale: 2 // 清晰度--放大倍数d
      }).then(canvas => {
        const pageData = canvas.toDataURL('image/jpeg', 1.0)
        _this.printNewWindowDialog(pageData)
      })
    },
    async printNewWindowDialog(imgSrc) {
      const win = window
      // image存入localStorage
      const blob = base64toBlob(imgSrc)
      const src = window.URL.createObjectURL(blob)
      win.open('/printImage.html?src=' + src, '_blank')
    },
    commonPrint() {
      const win = window
      win.open('/printpdf.html?src=' + this.iframeSrc, '_blank')
    },
    handlePrint() {
      if (this.printType === 'pagePrint') {
        this.printPage()
      } else if (this.printType === 'commonPrint') {
        this.commonPrint()
      } else {
        this.printTemplate()
      }
    },
    printPage() {
      //打印情况下不调接口
      if (!this.checkPrint.length) {
        this.$message.warning('请最少选择一个打印内容')
      } else {
        this.printNewWindow()
      }
    },
    async printTemplate() {
      const curTemp = this.curTemp
      if (!curTemp) {
        this.$message.warning('请先选择打印模板！')
        return
      }
      this.$emit('printTemplate', curTemp)
    },
    submit() {
      if (this.code === 'print') {
        if (this.printType === 'pagePrint') {
          this.printPage()
        } else {
          this.printTemplate()
        }
      } else {
        const params = {
          message: this.formPropsInfo.message || this.dialogTitle || '操作默认信息',
          type: this.code,
          businessKey: this.operateParams && this.operateParams.businessKey,
          processKey: this.operateParams && this.operateParams.processKey,
          userId: this.operateParams && this.operateParams.userId,
          toUserId: this.operateParams && this.operateParams.userId,
          userIdList: this.formPropsInfo.userIdList || []
        }
        if (this.code === 'remove_sign' && !this.formPropsInfo.userIdList.length) {
          // 减签必须选择一个人员
          this.$message.warning('请最少选择一个人员')
          return
        }
        this.$refs['baseInfoForm'].$refs['tr-block-form'].validate(valid => {
          if (valid) {
            this.$commonPost('workflow-instance', 'taskOperation', params).then(res => {
              if (res.code === 200) {
                this.dialogVisible = false
                this.$message.success('流程操作成功')
                const url = null
                if (this.dialogTitle === '作废') {
                  const { formCode, formVersion, formParam } = this.tempParams
                  this.$commonPost('workflow-instance', 'unlockCodeRule', {
                    formCode,
                    formDataId: formParam.id,
                    formVersion
                  }).then(res => {
                    if (res.code === 200) {
                      this.$store.commit('REFRESH', true)
                      this.$router.go(-1)
                    }
                  })
                } else if (this.dialogTitle === '取回') {
                  this.$store.commit('REFRESH', true)
                  this.$router.go(-1)
                }
              }
            })
          }
        })
      }
    }
  }
}
</script>
<style scoped lang="scss">
// ::v-deep {
//   .el-checkbox {
//     width: 120px;
//     margin-left: 0 !important;
//   }
// }
.printContent {
  max-height: 800px;
  overflow: auto;
  .printImg {
    width: 100%;
  }
}

.print__wrapper {
  position: relative;
  margin-left: -80px;
  .print__btn {
    position: absolute;
    top: 10px;
    right: 0;
    z-index: 99999;
  }
}
</style>
