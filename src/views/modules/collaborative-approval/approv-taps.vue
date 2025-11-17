<template>
  <gateway-page-wrapper ref="content" :close-btn="false">
    <div class="title">
      流程标题：{{ saveModel.processInstanceTitle }}
      <el-button type="primary" plain>{{ saveModel.processInstanceStateStr }}</el-button>
      <!-- 加签状态不显示按钮 -->
      <div v-if="!workflowInfo.isSigned" class="print-btn">
        <operate-btn-array
          :print-templates="printTemplates"
          :operate-params="operateParams"
          :operate-btn-list="topBtnArray"
          :temp-params="tempParams"
          :workflow-info="workflowInfo"
          :process-instance-info="saveModel"
          :page-schema="pageSchema"
          :is-start-node="isStartNode"
          :approve-file-list="approveFileList"
          @printTemplate="printTemplate"
        >
        </operate-btn-array>
      </div>
    </div>
    <div class="line"></div>
    <div class="container">
      <el-col class="left-form">
        <div v-if="approveFileList.length > 0" class="fileBox">
          <div class="fileBoxTitle">
            <div>审批附件文件</div>
            <div class=""><el-button type="primary" @click="downloadBatch">一键下载</el-button></div>
          </div>
          <div>
            <div v-for="items in approveFileList" :key="items.id" class="fileItem">
              <div class="fileItemInfo">
                <i class="el-icon-paperclip"></i>
                <span
                  class="infoTitle"
                  :style="[
                    { '--previewColor': isPreviewAble(items) ? '#409eff' : '#000' },
                    { '--previewCursor': isPreviewAble(items) ? 'pointer' : 'unset' }
                  ]"
                  @click="
                    () => {
                      if (isPreviewAble(items)) previewFile(items)
                    }
                  "
                  >{{ items.fileName }}</span
                >
                <el-button size="mini" type="text" @click="() => downLoadFile(items)">下载</el-button>
              </div>
              <div class="fileItemSubInfo">
                <span style="margin-right: 10px">上传人:{{ items.createName }}</span
                >上传时间:{{ items.updateTime }}
              </div>
            </div>
          </div>
        </div>
        <el-tabs v-model="activeName" class="process-viewer-tab">
          <el-tab-pane label="表单信息" name="first">
            <tr-form-builder
              v-if="pageSchema"
              id="pageSchema"
              ref="trFormBuilderRef"
              :builder-extend-data="formBuildExtendData"
              builder-mode="edit"
              :page-schema="pageSchema"
              @form-event="handleFormEvent"
              @formData-change="handleFormDataChange"
            />
            <el-empty v-else description="未引用表单"></el-empty>
          </el-tab-pane>
          <el-tab-pane label="流程图" name="second">
            <div class="process-viewer-container" style="min-height: 70vh">
              <process-viewer
                ref="processViewer"
                :other-list="otherList"
                :current-task="currentTask"
                :history-task-list="historyTaskList"
                :xml="xml"
                style="height: 70vh"
                @init-finished="initFinished"
              />
            </div>
          </el-tab-pane>
          <el-tab-pane label="审批记录" name="third">
            <history-task-list
              :history-task-list="historyTaskList"
              :main-process-instance="mainProcessInstance"
              :sub-process-instance="subProcessInstance"
              @pushProcess="pushProcess"
            />
          </el-tab-pane>
        </el-tabs>
      </el-col>
      <div class="heightLine"></div>
      <el-col v-if="btnList && btnList.length > 0" class="right-form">
        <!-- TODO -->
        <approve-form
          ref="approveForm"
          :is-start-node="isStartNode"
          :radio-array="btnList"
          :workflow-info="workflowInfo"
          :parent-history-task-list="parentHistoryTaskList"
          :main-process-instance="mainProcessInstance"
          :is-sub-process-start-node="processInfo.currentTask.subProcessStartNode"
          :need-file="needFile"
          :file-required="fileRequired"
          :target-node="targetNode"
          :next-node="nextNode"
          :org-list="orgList"
          :approve-form-file-list="approveFormFileList"
          @operation="operation"
          @handleSubmitAudit="submit"
          @setOption="setOption"
          @setChooseFlag="setChooseFlag"
          @saveSuccess="submitLoading = false"
        ></approve-form>
        <div v-if="isStartNode" class="start-form">
          <div style="padding: 20px 0">
            <img src="../../../icons/threePoint.png" style="width: auto; height: 12px; margin-right: 18px" alt="" />
            <span>备注</span>
          </div>
          <el-form slabel-position="left" :model="startNodeForm">
            <el-form-item label-width="0">
              <el-input v-model="startNodeForm.remark" type="textarea" :rows="10" maxlength="500"></el-input>
            </el-form-item>
            <el-form-item v-if="needFile" label="附件:" label-width="60px" :required="fileRequired">
              <el-upload
                class="upload-demo"
                :http-request="handleFileUpload"
                :on-preview="handlePreview"
                :on-remove="handleRemove"
                :on-success="handleSuccess"
                :before-upload="beforeUpload"
                action=""
                :show-file-list="false"
                drag
                multiple
                :file-list="fileList"
              >
                <!--                <el-button size="small" type="primary" style="margin-right: 20px">上传文件</el-button>-->
                <!--                <span slot="tip" class="el-upload__tip">文件大小不超过50M</span>-->
                <div class="file-area">
                  <el-button icon="el-icon-upload drag-icon" style="display: flex; align-items: center">文件上传</el-button>
                  <div class="el-upload__text" style="margin-left: 20px">拖拽或点击上传</div>
                </div>
              </el-upload>
              <div v-if="showProgress" style="width: 100%">
                <div style="display: flex">
                  <div style="width: 200px">
                    <el-progress :percentage="percentage"></el-progress>
                  </div>
                  <el-button type="text" style="margin-top: -5px; color: #f56c6c" @click="handleCancelUpload">取消</el-button>
                </div>
              </div>
              <ul class="el-upload-list el-upload-list--text">
                <li v-for="(item, index) in fileList" :key="index" class="el-upload-list__item is-success">
                  <a class="el-upload-list__item-name" style="white-space: pre-wrap; word-break: break-all"
                    ><i class="el-icon-document"></i> {{ item.name }}
                  </a>
                  <label v-if="!item.failFlag" class="el-upload-list__item-status-label">
                    <i class="el-icon-upload-success el-icon-circle-check"></i>
                  </label>
                  <i v-if="!item.failFlag" class="el-icon-close" @click="handleRemove(index)"></i>
                  <i class="el-icon-close-tip">按 delete 键可删除</i>
                  <span v-if="item.failFlag" class="fail-tip" @click="handleFileReUpload(item, index)">
                    <span>上传失败, 点击重新上传</span>
                    <i
                      class="el-icon-delete"
                      style="float: right; padding-right: 5px; cursor: pointer"
                      @click.stop="handleRemove(index)"
                    ></i>
                  </span>
                </li>
              </ul>
            </el-form-item>
          </el-form>
        </div>

        <div class="operate">
          <el-button type="primary" plain @click="_back()">返回</el-button>
          <template v-if="btnList.length">
            <!-- 暂存只能暂存表单内容 -->
            <!-- <el-button v-if="pageSchema" type="primary" @click="handleSave">暂存</el-button> -->
            <el-button type="primary" :loading="submitLoading" @click="handleSubmit">提交</el-button>
          </template>
        </div>
      </el-col>
    </div>
    <file-preview-dialog ref="filePreviewDialog" />
    <wps-preview-dialog
      v-if="dialogVisible"
      :dialog-visible="dialogVisible"
      :preview-file-data="previewFileData"
      @closeDialog="dialogVisible = false"
    ></wps-preview-dialog>
    <personal-sign ref="personalSign" @confirm="savePersonalSign" />
    <wps-office-dialog
      v-if="documentType === 'wps'"
      ref="wps-office-dialog"
      :file-type="getFileType"
      :accept="getAccept"
      :doc-extend-data="docExtendData"
      :has-set-red="hasSetRed"
      :has-clear-draft="hasClearDraft"
      :main-text-templates="mainTextSchema.mainTextTemplates"
      :set-of-red-templates="mainTextSchema.setOfRedTemplates"
      :field-disabled="fieldDisabled"
      @update-doc="handleUpdateDoc"
    ></wps-office-dialog>
    <el-dialog v-if="signDialogVisible" title="签章" :visible.sync="signDialogVisible" width="80%" top="0">
      <div style="height: calc(100vh - 200px); overflow-y: auto">
        <sign-file ref="signFile" v-model="signFileObject" />
      </div>
      <span slot="footer" class="footer_wrapper">
        <div>
          <el-button @click.native="signDialogVisible = false">取消</el-button>
          <el-button type="primary" @click.native="saveSignFile()">保存</el-button>
        </div>
      </span>
    </el-dialog>
  </gateway-page-wrapper>
</template>
<config>
{ "title": "待办详情" }
</config>
<script>
import filters from '@/utils/filters'
import SignFile from '@/components/SignFile/SignFile.vue'
import * as dayjs from 'dayjs'
import ApproveForm from './components/ApproveForm.vue'
import OperateBtnArray from './components/FlowOperateTopBtnArray.vue'
import HistoryTaskList from './components/HistoryTaskList.vue'
import indexMixins from '@/mixins/index'
import { documentType } from '@/settings'
import { deepClone } from '@/utils'
import gatewayPageWrapper from '@/components/base/gatewayPageWrapper/index.vue'
import attachcolumnsMixins from '@/mixins/attachcolumns-mixins.js'
import codeRuleWorkflowMixins from './mixins/codeRule-workflow-mixins'
import FilePreviewDialog from '@/components/FilePreviewDialog'
import filePreviewMixins from './mixins/filePreview'
import WpsOfficeDialog from './components/WpsOfficeDialog.vue'
import { uploadeFile } from './components/api.js'
import PersonalSign from '@/components/SignFile/PersonalSign.vue'
import mainTextOffice from './mixins/main-text-office.js'
import WpsPreviewDialog from '@/views/modules/collaborative-approval/components/wpsPreviewDialog.vue'
function _debounce(fn, delay = 500) {
  let timer = null
  return function () {
    const _this = this
    const args = arguments
    if (timer) clearTimeout(timer)
    timer = setTimeout(function () {
      fn.apply(_this, args)
    }, delay)
  }
}
export default {
  name: 'approv-taps',
  components: {
    WpsPreviewDialog,
    ApproveForm,
    HistoryTaskList,
    OperateBtnArray,
    FilePreviewDialog,
    gatewayPageWrapper,
    WpsOfficeDialog,
    SignFile,
    PersonalSign
  },
  mixins: [indexMixins, attachcolumnsMixins, codeRuleWorkflowMixins, filePreviewMixins, mainTextOffice, WpsPreviewDialog],
  data() {
    return {
      opinionCode: null,
      submitLoading: false,
      // 开始节点备注
      startNodeForm: {
        remark: ''
      },
      // 是否开始节点
      isStartNode: false,
      // 打印参数配置
      tempParams: {
        sysId: '',
        formCode: '',
        formVersion: '',
        formParam: {},
        processInstanceTitle: '',
        formTitle: ''
      },
      printTemplates: [],
      documentType,
      formDataFirst: null,
      activeName: 'first',
      processInfo: {},
      nextNode: {},
      btnList: [],
      newArr: [],
      subProcessInstance: null,
      mainProcessInstance: null,
      fileList: [],
      workflowInfo: {},
      targetNode: {},
      parentHistoryTaskList: [],
      otherList: [],
      operateParams: {
        businessKey: '',
        processKey: '',
        userId: '',
        mode: 'view'
      },
      needFile: false,
      fileRequired: false,
      topBtnArray: [],
      currentTask: {},
      historyTaskList: [],
      approveFileList: [],
      saveModel: {
        // 在计划里，是计划编号，这个就是保证你这比流程业务唯一的一个值
        // 你就先随便传个时间戳吧，但是实际肯定是去表单里某个业务唯一编号的
        businessKey: new Date().getTime(),
        // processKey就是流程编号，就是processId,  注意他不是主键那个id，是流程唯一编码
        processKey: '', // ok
        fileIdList: [],

        formCode: '',
        formData: {},

        // formDataId: 0,
        formVersion: '',
        params: {},
        processInstanceTitle: '',
        // 当前发起人的信息
        // processStartUserDeptId: this.$store.state.user.sysuser.deptId,
        // processStartUserDeptName: this.$store.state.user.sysuser.allDeptId[0].orgParentNames,
        // processStartUserName: this.$store.state.user.sysuser.name,
        remark: '',
        sysId: '',
        userId: this.$store.state.user.sysuser.id
      },
      xml: '',
      fieldData: null,
      // 表单配置
      pageSchema: null,
      recordTableOptions: {
        columns: [
          {
            label: '当前节点',
            prop: 'nodeName'
          },
          {
            label: '审批人',
            prop: 'userName'
          },
          {
            label: '审批结果',
            width: 80,
            prop: 'status'
          },
          {
            label: '到达时间',
            prop: 'startTime',
            width: 160
          },
          {
            label: '处理时间',
            sort: true,
            prop: 'endTime',
            width: 160
          },

          {
            label: '审批意见',
            prop: 'message'
          },
          {
            label: '附件',
            prop: 'filesId'
          }
        ]
      },
      // 表单的扩展数据
      formBuildExtendData: {
        nodeInfo: {
          businessId: '',
          // businessType: '',
          flowNodeId: '',
          flowNodeName: ''
        },
        btns: [],
        formInfo: {
          formCode: '',
          formVersion: ''
        }
      },
      formColumns: [],
      orgList: [],
      approveFormFileList: []
    }
  },
  watch: {
    topBtnArray: {
      deep: true,
      handler(val) {
        if (val && val.length) {
          const btns = this.topBtnArray.filter(i => {
            return i.code === 'clear_draft' || i.code === 'set_red' || i.code === 'signature'
          })
          this.$set(this.formBuildExtendData, 'btns', btns)
        }
      }
    },
    currentTask: {
      deep: true,
      handler(val) {
        if (val) {
          const { nodeId, nodeName } = val
          this.formBuildExtendData.nodeInfo.flowNodeId = nodeId
          this.formBuildExtendData.nodeInfo.flowNodeName = nodeName
        }
      }
    }
  },
  created() {
    const query = this.$route.query
    this.fetchProcessTemplateById(query)
    this.getOrganList()
    // 构造防抖的请求函数
    this.debouncedFetchOutLineWithChange = _debounce(this.fetchOutLineWithChange)
  },
  mounted() {
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs.content, true, false)
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs.content, true, false)
  },
  methods: {
    // 重新上传
    handleFileReUpload(fileItem, index) {
      // 先删除原先存在fileList中的错误文件
      this.fileList.splice(index, 1)
      if (fileItem.file.size / (1024 * 1024) <= 200) {
        const file = fileItem.file
        const formData = new FormData()
        formData.append('file', file)
        uploadeFile(formData)
          .then(resp => {
            if (resp && resp.result) {
              this.$message.success('上传成功！')
              const fileInfo = resp.result
              this.fileList.push({ ...fileInfo, name: fileInfo.fileName })
            }
          })
          .catch(err => {
            const file = fileItem.file
            fileItem.name = file.name
            fileItem.failFlag = true
            this.fileList.push({ ...fileItem })
          })
      } else {
        this.$message.warning('文件大小不超过200M')
      }
    },
    // 根据filesId查询文件
    async fetchFilesByFilesId(filesId) {
      Array.isArray(filesId) && filesId.length ? (filesId = filesId.join(',')) : null
      if (!filesId) return
      const resp = await this.getFiles(filesId)
      const fileList = resp?.result ?? []
      if (fileList.length) {
        this.approveFormFileList = fileList.map(file => {
          return {
            ...file,
            name: file.fileName,
            url: file.fileUrl
          }
        })
        // 开始节点给fileList赋值
        if (this.isStartNode)
          this.fileList = fileList.map(file => {
            return {
              ...file,
              name: file.fileName,
              url: file.fileUrl
            }
          })
      }
    },
    getFiles(filesId) {
      return this.$commonGet('workflow', 'getFiles', { filesId: filesId })
    },
    downloadBatch() {
      this.$commonPost('common', 'downloadBatch', this.approveFileList, {
        responseType: 'blob'
      }).then(res => {
        if (res && res.type === 'application/json') {
          return
        } else {
          const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH-mm-ss')
          const downTitle = `${this.saveModel.processInstanceTitle} ${timestamp}.zip`
          filters.downloadFn(res.data, `${downTitle}`)
        }
      })
    },
    downLoadFile(item) {
      const a = document.createElement('a')
      a.style.display = 'none'
      a.download = item.fileName // 自定义下载的文件名
      a.href = '/' + item.fileUri
      a.click()
      // const param = { file: item.fileUri }
      // this.$commonGet('common', 'downloadFile', param, { responseType: 'blob', timeout: 0, isToken: true }).then(res => {
      //   // 如果是json格式的数据，不下载
      //   if (res && res.type === 'application/json') {
      //     return
      //   } else {
      //     let fileName = item.fileName || item.name
      //     const { fileType } = item
      //     const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
      //     fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
      //     filters.downloadFn(res.data, fileName)
      //   }
      // })
    },
    async getFileDetail() {
      if (this.historyTaskList && this.historyTaskList.length > 0) {
        const historyTaskList = deepClone(this.historyTaskList)
        historyTaskList.map((item, index) => {
          item.index = index
        })
        const fixedHistoryTaskList = [] // 进行按节点名称和时间
        historyTaskList.forEach((o, index) => {
          // 过滤出Id名称相同且到达时间不同的历史节点
          const sameNameTask = fixedHistoryTaskList.filter(
            k => k.nodeId === o.nodeId && k.nodeName === o.nodeName && k.startTime !== o.startTime
          )
          if (sameNameTask.length > 0) {
            sameNameTask.map(item => {
              // o不为流程干预且o处理时间大则替换fixedHistoryTaskList中的重名节点
              if (o.taskOptType !== '流程干预' && o.endTime && o.endTime > item.endTime) {
                o.sort = item.sort
                // 连续的相同节点说明是加签的情况，则将前一个节点的附件合并至上一个节点
                if (o.index === item.index + 1) {
                  const ids = item.filesId.split(',')
                  ids.map(id => {
                    o.filesId = o.filesId + ',' + id
                  })
                }
                fixedHistoryTaskList[item.sort] = o
              }
            })
          } else {
            o.sort = fixedHistoryTaskList.length
            fixedHistoryTaskList.push(o)
          }
        })
        const fileIdList = []
        fixedHistoryTaskList.forEach(async item => {
          const filesId = item.filesId
          if (filesId) {
            const ids = filesId.split(',').map(id => id.trim())
            fileIdList.push(...ids)
          }
        })
        if (fileIdList.length > 0) {
          this.$commonGet('workflow', 'getFiles', { filesId: fileIdList }).then(resp => {
            if (resp && resp.result) {
              this.approveFileList = resp.result
            }
          })
        }
      }
    },
    // 表单抛出事件
    handleFormEvent(e) {
      //  上传组件
      if (e.name === 'file-uploader') {
        if (e.type === 'previewFile') {
          this.$refs['filePreviewDialog'].show(e.data.filePath)
        } else if (e.type === 'downloadFile') {
          // 说明是多个文件，则批量下载
          if (Array.isArray(e.data)) {
            this.$commonPost('common', 'downloadBatch', e.data, {
              responseType: 'blob'
            }).then(res => {
              if (res && res.type === 'application/json') {
                return
              } else {
                const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH-mm-ss')
                const downTitle = `${this.saveModel.processInstanceTitle} ${timestamp}.zip`
                filters.downloadFn(res.data, `${downTitle}`)
              }
            })
            return
          }
          const item = e.data
          const isExt = item.isExt || false
          const apiModule = 'common'
          const param = { file: item.fileUri, ext: isExt }
          this.$commonGet(apiModule, 'downloadFile', param, { responseType: 'blob', timeout: 0, isToken: true }).then(res => {
            // 如果是json格式的数据，不下载
            if (res && res.type === 'application/json') {
              return
            } else {
              let fileName = item.fileName || item.name
              const { fileType } = item
              const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
              fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
              filters.downloadFn(res.data, fileName)
            }
          })
        }
      } else if (e.name === 'main-text-office') {
        this.mainTextSchema = e.data?.schema
        this.fieldDisabled = e.data?.schema.disabled
        if (e.type === 'createInit') {
          this.$set(this.docExtendData, 'fileInfo', {
            ...e.fileInfo
          })
          this.handleCreateInit()
        } else if (e.type === 'editFile') {
          this.$set(this.docExtendData, 'fileInfo', {
            ...e.data.file
          })
          const trFormBuilderRef = this.$refs['trFormBuilderRef']
          //获取个人签名组件信息
          const signatureFields = trFormBuilderRef.getSignatureFieldCode()

          if (signatureFields.length) {
            const jsonString = trFormBuilderRef.getFieldValue(signatureFields[0].fieldCode)
            const personalSignData = jsonString && jsonString !== '' ? JSON.parse(jsonString) : []
            if (personalSignData && personalSignData.length) {
              const personalSignInfo = {
                signatureBookmarkName: signatureFields[0].fieldName,
                signatureImageData: personalSignData[0].imageInfo.slice(22)
              }
              this.$set(this.docExtendData, 'personalSignInfo', personalSignInfo)
            }
          }
          // 获取表单数据，key值为lable，而非code
          const formData = trFormBuilderRef.getPlainFormData()
          const fixedFormData = {}
          // 过滤掉签名组件
          const keys = Object.keys(formData).map(key => {
            const signatureKeys = signatureFields.filter(field => field.fieldCode === key)
            if (!signatureKeys.length) {
              return key
            }
          })
          keys.map(key => {
            const lable = trFormBuilderRef.getFieldLableByCode(key)
            if (lable !== '' && (typeof formData[key] === 'string' || typeof formData[key] === 'number')) {
              fixedFormData[lable] = formData[key]
            }
          })
          this.$set(this.docExtendData, 'fixedFormData', { ...fixedFormData })
          this.handleEdit(e.data.file)
        } else if (e.type === 'downloadFile') {
          this.handleMainTextDownLoad(e.data.file)
        } else if (e.type === 'removeFile') {
          this.handleMainTextRemove(e.data.file)
        } else if (e.type === 'previewFile') {
          this.handleMainTextOpen(e.data.file)
        } else if (e.type === 'signature') {
          this.handleMainTextSignature(e.data.file)
        } else if (e.type === 'transToPdf') {
          this.handleTransToPdf(e.data.file)
        }
      } else if (e.name === 'signature') {
        this.personalSignSchema = e.data?.schema
        this.$refs['personalSign'].show()
      }
    },
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          if (res.code === 200) {
            this.orgList = res?.result?.organIdList ?? []
          }
        })
      }
    },
    initFinished(val) {
      // if (this.processInfo?.init?.btnList?.length === 0) {
      //   return
      // }
      this.getXmlButtn()
      this.nextNode = this.$refs.processViewer.getNextNode()
    },
    pushProcess(val) {
      this.activeName = 'first'
      this.operateParams.processKey = val.processId
      this.operateParams.businessKey = val.businessKey
      const params = {
        processKey: val.processId,
        businessKey: val.businessKey
      }
      this.fetchProcessTemplateById(params)
    },
    //模板打印
    // printTemplate(curTemp, type = 'only') {
    //   if (this.$refs.trFormBuilderRef && this.$refs.trFormBuilderRef.getPlainFormData) {
    //     const curFormParam = this.$refs.trFormBuilderRef.getPlainFormData()
    //     this.tempParams.formParam = {
    //       ...curFormParam
    //     }
    //     console.log('getPlainFormData =', curFormParam)
    //   }

    //   const params = {
    //     path: curTemp.fileUri, // 文件得uri
    //     ...this.tempParams
    //   }
    //   const api = type === 'wps' ? 'wpsmodelPrintByFormParam' : 'onlymodelPrintByFormParam'
    //   this.$commonPost('oa-file', api, params, { responseType: 'blob' })
    //     .then(resp => {
    //       const flow = resp.data
    //       if (!flow) return
    //       const blob = new Blob([flow], { type: 'application/pdf' })
    //       const blobUrl = window.URL.createObjectURL(blob)
    //       window.open(blobUrl)
    //     })
    //     .catch(console.log)
    // },
    async printTemplate(curTemp) {
      // TODO: 记得写成动态的
      const formFields = this.pageSchema?.schemas[0]?.children || []
      const printParam = {}
      if (this.$refs.trFormBuilderRef && this.$refs.trFormBuilderRef.getPlainFormData) {
        const curFormParam = this.$refs.trFormBuilderRef.getPlainFormData()
        for (const f of formFields) {
          const val = curFormParam[f.fieldCode]
          if (f.type === 'date') {
            const formatSchema = f.componentProps.format
            if (val && formatSchema) {
              const formattedTime = this.$dayjs(val).format(formatSchema.toLocaleUpperCase('en-US'))
              printParam[f.fieldName] = formattedTime
            }
          } else if (f.type === 'select') {
            const options = f.componentProps.options
            if (val && options && options.length) {
              const option = options.find(i => i.value === val)
              printParam[f.fieldName] = option.label
            }
            // TODO: 系统组件：当前职位，用户，当前组织
          } else if (f.type === 'current-user') {
            const resp = await this.$commonGet('base', 'userList', {
              id_bus: val
            }).catch(console.log)
            if (resp && resp.result) {
              const userName = resp.result.records[0].name
              printParam[f.fieldName] = userName
            }
          } else if (f.type === 'current-position') {
            const resp = await this.$commonGet('base', 'positionListByIds', {
              id_bus: val
            }).catch(console.log)
            if (resp && resp.result) {
              const positionName = resp.result[0]?.positionName
              printParam[f.fieldName] = positionName
            }
          } else if (f.type === 'current-organization') {
            const resp = await this.$commonGet('base', 'positionListByIds', {
              id_bus: val
            }).catch(console.log)
            if (resp && resp.result) {
              const orgName = resp.result.records[0]?.sdisplaynameL2
              printParam[f.fieldName] = orgName
            }
          } else {
            printParam[f.fieldName] = curFormParam[f.fieldCode]
          }
        }
      }

      const params = {
        ...this.tempParams,
        path: curTemp.fileUri // 文件得uri
      }
      const api = this.documentType === 'wps' ? 'wpsmodelPrintByFormParam' : 'onlymodelPrintByFormParam'
      params.formParam = { ...printParam }
      this.$commonPost(
        'oa-file',
        api,
        { ...params },
        {
          responseType: 'blob'
        }
      )
        .then(resp => {
          const flow = resp.data
          if (!flow) return
          const blob = new Blob([flow], { type: 'application/pdf' })
          const blobUrl = window.URL.createObjectURL(blob)
          window.open(blobUrl)
        })
        .catch(console.log)
    },
    /**
     * @description 获取操作按钮：当前从initXML接口中的processNodeConfig中获取,并兼容老数据
     *
     */
    getButtonList() {
      const { currentTask, processNodeConfig } = this.processInfo
      const curNodeId = currentTask?.nodeId
      const nodeList = processNodeConfig?.nodeList || []
      const targetNode = nodeList.find(node => node.id === curNodeId)
      this.targetNode = targetNode
      let curBtns = []
      if (targetNode && Object.hasOwnProperty.call(targetNode, 'operationList')) {
        curBtns = targetNode.operationList || []
      } else {
        // 兼容老数据
        curBtns = this.$refs.processViewer.getButtonList()
      }
      return curBtns
    },
    //获取xml里面的按钮
    getXmlButtn() {
      this.topBtnArray = []
      this.xmlButtonList = this.getButtonList()
      //this.xmlButtonList = this.$refs.processViewer.getButtonList()
      this.xmlButtonList &&
        this.xmlButtonList.forEach(item => {
          if (item.code === 'enclosure') {
            //附件按钮单独处理
            this.needFile = true
            this.fileRequired = !!item.required
          } else if (item.isButton) {
            //判断是否是操作按钮9
            // 当前流程状态是加签状态，不显示其他按钮
            if (this.workflowInfo.isSigned) {
              return
            }
            this.btnList.push({
              ...item,
              name: item.nickname || item.value,
              expression: item.code
            })
          } else {
            // 判断是否能减签
            if (item.code === 'remove_sign') {
              //当前人是加签人，并且当前流程状态为加签状态
              if (this.workflowInfo.isSignOwner && this.workflowInfo.isSigned) {
                this.topBtnArray.push({
                  ...item,
                  name: item.nickname || item.value,
                  expression: item.code
                })
              }
            } else {
              this.topBtnArray.push({
                ...item,
                name: item.nickname || item.value,
                expression: item.code
              })
            }
          }
        })
    },

    //TODO 获取实例表单数据
    async getFormData() {
      const json = {
        entityId: this.workflowInfo.formDataId,
        formCode: this.saveModel.formCode,
        formVersion: this.saveModel.formVersion,
        sysId: this.saveModel.sysId
      }
      this.$commonGet('form-design', 'getFormData', json).then(res => {
        console.log('res formData = ', res)
        if (res && res.result) {
          this.handleEmailFlow(res.result)
          // this.$set(this.tempParams, 'formParam', res.result)
          this.tempParams.formParam = res.result
          //判断数据是否是数组，是否需要处理
          this.getNodeFormConfig()
          this.formDataFirst = res.result
          this.$nextTick(() => {
            this.$refs.trFormBuilderRef.setFormData(res.result)
            this.getFileDetail()
          })
        }
      })
    },
    /**
     *@description 处理邮件组件，该组件没有值的时候就藏起来
     */
    handleEmailFlow(data) {
      const formData = data
      const emailComp = this.pageSchema.schemas[0].children.find(i => i.type === 'associated-info') || {}
      const { fieldCode, fieldName } = emailComp
      if (!formData || (fieldCode && !formData[fieldCode])) {
        this.$nextTick(() => {
          this.$refs.trFormBuilderRef.workflowFieldControl([
            {
              fieldLabel: fieldName,
              fieldName: fieldCode,
              props: {
                display: false
              }
            }
          ])
        })
      }
    },
    processRecordById() {
      const params = {
        processKey: this.operateParams.processKey,
        businessKey: this.operateParams.businessKey
      }
      this.$commonGet('workflow-instance', 'getRelevantProcessInstance', params).then(res => {
        if (res.code === 200) {
          this.mainProcessInstance = res.result.mainProcessInstance
          this.subProcessInstance = res.result.subProcessInstance
          if (this.processInfo.currentTask && this.processInfo.currentTask.subProcessStartNode) {
            this.getDoneTaskList()
          }
        }
      })
    },
    getDoneTaskList() {
      if (
        this.processInfo.currentTask &&
        this.processInfo.currentTask.subProcessStartNode &&
        this.mainProcessInstance &&
        this.mainProcessInstance.businessKey
      ) {
        const json = { processKey: this.mainProcessInstance.processId, businessKey: this.mainProcessInstance.businessKey }
        this.$commonGet('workflow-instance', 'getDoneTaskList', json).then(res => {
          console.log('res = ', res)
          if (res && res.result) {
            this.parentHistoryTaskList = res.result
          }
        })
      }
    },
    // 表单数据变化
    handleFormDataChange(newFormData) {
      this.debouncedFetchOutLineWithChange(newFormData)
    },
    //获取实例详情
    fetchProcessTemplateById(query) {
      this.$commonGet('workflow-instance', 'getByKey', query).then(async res => {
        if (res && res.result) {
          // 更新businessId
          this.formBuildExtendData.nodeInfo.businessId = res.result.id
          this.saveModel = { ...res.result }
          this.tempParams.formCode = this.saveModel.formCode
          this.tempParams.formVersion = this.saveModel.formVersion

          this.formBuildExtendData.formInfo.formCode = this.saveModel.formCode
          this.formBuildExtendData.formInfo.formVersion = this.saveModel.formVersion

          this.tempParams.sysId = this.saveModel.sysId
          this.tempParams.processInstanceTitle = this.saveModel.processInstanceTitle
          this.operateParams = {
            businessKey: this.saveModel.businessKey,
            processKey: this.saveModel.processId,
            userId: this.$store.getters.userId,
            mode: 'view'
          }
          this.processRecordById()
          await this.getxml()
          //获取xml
        }
      })
    },
    setOption(val) {
      // 审批意见由后端组装，此处只做显示作用
      if (!this.opinionCode) {
        this.opinionCode = this.$refs.trFormBuilderRef?.getCurrentOptionFieldCode()
      }
      this.$nextTick(async () => {
        if (this.$refs.trFormBuilderRef && this.$refs.trFormBuilderRef.optionData) {
          const currentFormData = this.$refs.trFormBuilderRef.getPlainFormData()
          if (this.$refs.approveForm.auditData.choosePath == 'add_sign') {
            this.$refs.trFormBuilderRef.optionData(val, currentFormData, 'pass')
          } else {
            this.$refs.trFormBuilderRef.optionData(val, currentFormData, this.$refs.approveForm.auditData.chooseFlag)
          }
        }
      })
    },
    setChooseFlag(val) {
      this.$nextTick(async () => {
        if (this.$refs.trFormBuilderRef && this.$refs.trFormBuilderRef.optionData) {
          const currentFormData = this.$refs.trFormBuilderRef.getPlainFormData()
          this.$refs.trFormBuilderRef.optionData(this.$refs.approveForm.auditData.message, currentFormData, val)
        }
      })
    },
    getxml() {
      this.$commonGet('workflow-instance', 'initTaskAndXml', this.operateParams).then(async res => {
        if (res && res.result) {
          const processInfo = res.result
          this.processInfo = res.result
          // 赋值是否开始节点
          this.isStartNode = res.result.isStartNode
          if (this.mainProcessInstance && this.mainProcessInstance.businessKey) {
            this.getDoneTaskList()
          }
          this.workflowInfo = res.result.init || {}
          this.xml = processInfo.flowXml
          this.currentTask = processInfo.currentTask
            ? processInfo.historyTaskList.findLast(item => item.nodeId === processInfo.currentTask.nodeId)
            : {}
          // 回显历史记录上的附件
          processInfo.currentTask?.filesId ? this.fetchFilesByFilesId(processInfo.currentTask.filesId) : null
          this.historyTaskList = processInfo.historyTaskList
          this.otherList = processInfo.otherList
          this.btnList = processInfo?.init?.btnList ? [...processInfo?.init.btnList] || [] : []
          // 如过没有按钮返回，且无分支则说明已处理
          if (!this.btnList.length && !this.workflowInfo?.expressInfoVo?.expressHasVariable) {
            this.goDone(processInfo)
          } else if (this.workflowInfo?.expressInfoVo?.expressHasVariable) {
            // 如果没有通过按钮，前端补一个假的
            const passBtn = this.btnList.filter(btn => btn.name === '通过')
            if (!passBtn.length) {
              this.btnList.unshift({
                name: '通过',
                nextNodeName: '未匹配到下一节点'
              })
            }
          }
          // 获取表单内容
          if (this.saveModel.formCode) {
            await this.fetchFormDetail(this.saveModel)
            if (this.workflowInfo?.expressInfoVo?.expressHasVariable) {
              this.curTaskId = this.workflowInfo.taskId
              const formData = this.formDataFirst
              await this.fetchOutLineWithChange(formData)
            }
          } else {
            this.activeName = 'second'
          }
        }
      })
    },
    fetchFormDetail({ formCode, formVersion, sysId }) {
      this.$commonGet('form-design', 'getFormColumnsInfo', { sysId, formCode, formVersion, fullConfig: true })
        .then(resp => {
          if (resp && resp.result) {
            const { formConfig = '{}', printTemplates = [], columns } = resp.result
            this.formColumns = columns
            this.tempParams.formTitle = resp.result.formName
            this.pageSchema = JSON.parse(formConfig)
            this.printTemplates = printTemplates
            this.getFormData()
          }
        })
        .catch(console.log)
    },
    // 获取外部分支条件
    async fetchOutLineWithChange(formData) {
      if (!this.curTaskId || !formData) {
        return
      }
      const params = {
        taskId: this.curTaskId,
        formData: formData,
        formCode: this.saveModel.formCode,
        formVersion: this.saveModel.formVersion,
        sysId: this.saveModel.sysId
      }
      const resp = await this.$commonPost('workflow-instance', 'getOutLineWithChange', params)
      if (resp && resp.result.length) {
        const respBtnList = resp.result || []
        // 过滤掉原来的重名审批按钮,保留操作按钮
        respBtnList.map(newBtn => {
          this.btnList = this.btnList.filter(item => item.name !== newBtn.name)
        })
        this.btnList.unshift(...respBtnList)
        // 带入到workflowInfo.btnList
        this.workflowInfo.btnList = [...respBtnList]
      }
    },
    //获取表单字段可编写状态
    getNodeFormConfig(data) {
      if (!(this.currentTask && this.currentTask.nodeId)) {
        // 不存在当前节点 禁止修改表单
        this.setFormField()
        return
      }
      const params = {
        processKey: this.workflowInfo.processKey,
        businessKey: this.workflowInfo.businessKey,
        nodeId: this.currentTask?.nodeId
      }
      this.$commonGet('workflow', 'getNodeFormConfig', params).then(res => {
        console.log(res)
        this.fieldData = res.result
        this.setFormField(this.fieldData)
      })
    },
    setFormField(data) {
      if (!data) {
        // 判断当前节点是否为起点,发起人节点允许修改表单内容
        const firstNode = this.$refs.processViewer.getFirstNode()
        if (firstNode.id !== this.currentTask?.nodeId) {
          this.$refs.trFormBuilderRef.disableForm()
        }
      } else {
        this.$refs.trFormBuilderRef.workflowFieldControl(data.formConfig.fieldList)
      }
    },
    //暂存
    async handleSave() {
      // 暂存
      // 获取表单数据
      const formData = await this.$refs['trFormBuilderRef'].getFormData()
      if (!formData) {
        return
      }
      this.saveModel['formData'] = formData
      this.$commonPost('workflow-instance', 'postSaveOrUpdate', this.saveModel)
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$message.success('操作成功！')
            this._saveBack()
          }
        })
        .catch(err => {
          console.log('err = ', err)
        })
    },
    //点击提交
    handleSubmit() {
      this.$refs.approveForm.submit()
    },
    //其他处理
    async operation(data) {
      this.submitLoading = true
      // 判断是后加签则进行表单校验
      const formData =
        data.type === 'add_sign_after'
          ? this.$refs['trFormBuilderRef'] && (await this.$refs['trFormBuilderRef'].getFormData())
          : this.$refs['trFormBuilderRef'] && (await this.$refs['trFormBuilderRef'].getPlainFormData())
      let attachColumsMap = {}
      let userPositionOrgAttachColumsMap = {}
      // 兼容没有表单的情况
      if (this?.pageSchema?.schemas && this?.formColumns) {
        attachColumsMap = await this._getOptionsAttchColumnsData(formData, this?.formColumns, this?.pageSchema?.schemas)
        userPositionOrgAttachColumsMap = await this._getUserPositionOrgAttachColumnsData(
          formData,
          this?.formColumns,
          this?.pageSchema?.schemas
        )
      }
      const realFormData = {
        ...formData,
        ...attachColumsMap,
        ...userPositionOrgAttachColumsMap
      }
      data.formData = realFormData
      if (data.type === 'subRejectToParent') {
        this.subRejectToParent(data)
        return
      }
      const json = {
        ...data,
        processKey: this.workflowInfo.processKey,
        userId: this.$store.getters.userId,
        businessKey: this.workflowInfo.businessKey
      }
      // 由于改为了后端拼装审批意见,删除formData中意见栏
      if (this.opinionCode) {
        delete json.formData[this.opinionCode]
        json.opinionFiledCode = this.opinionCode
        json.opinionMessage = `${json.message} ----${this.$store.state.user.sysuser.name}(${dayjs().format('YYYY-MM-DD HH:mm:ss')})\n`
      }
      this.$commonPost('workflow-instance', 'taskOperation', json)
        .then(res => {
          if (res.code === 200) {
            this.$message.success('操作成功')
            this._saveBack()
          } else {
            this.submitLoading = false
            this.$message.error(res.message)
          }
        })
        .catch(err => {
          this.submitLoading = false
          console.log('err = ', err)
        })
    },
    subRejectToParent(data) {
      const json = {
        businessKey: data.businessKey,
        message: data.message,
        nodeId: data.nodeId,
        processInstanceId: this.mainProcessInstance.processInstanceId,
        processKey: data.userId,
        userId: ''
      }
      this.$commonPost('workflow-instance', 'subRejectToParent', json).then(res => {
        console.log('res = ', res)
        if (res && res.code === 200) {
          this.$message.success('操作成功！')
          this._saveBack()
        }
      })
    },
    // 是否为最后一个流程节点
    isLastNode() {
      return this?.nextNode?.$type === 'bpmn:EndEvent'
    },
    //通过不通过处理
    async submit(data) {
      // 编码组件：流程结束生成编码
      // if (this.isLastNode()) {
      //  await this._autoGenCodeForType4()
      // }
      const formData =
        this.$refs['trFormBuilderRef'] &&
        (data.choosePath.includes('reject')
          ? await this.$refs['trFormBuilderRef'].getPlainFormData()
          : await this.$refs['trFormBuilderRef'].getFormData())
      let attachColumsMap = {}
      let userPositionOrgAttachColumsMap = {}
      // 兼容没有表单的情况
      if (this?.pageSchema?.schemas && this?.formColumns) {
        attachColumsMap = await this._getOptionsAttchColumnsData(formData, this?.formColumns, this?.pageSchema?.schemas)
        if (formData !== null) {
          this.submitLoading = true
        }

        userPositionOrgAttachColumsMap = await this._getUserPositionOrgAttachColumnsData(
          formData,
          this?.formColumns,
          this?.pageSchema?.schemas
        )
      }

      const realFormData = {
        ...formData,
        ...attachColumsMap,
        ...userPositionOrgAttachColumsMap
      }

      const params = {
        ...data,
        formData: realFormData,
        businessKey: this.workflowInfo.businessKey,
        processKey: this.workflowInfo.processKey,
        btnList: this.workflowInfo.btnList,
        userId: this.$store.getters.userId,
        taskId: this.workflowInfo.taskId,
        subProcessKey: this.workflowInfo.subProcessKey,
        sendTodoFlag: true // 发送待办
      }
      // 由于改为了后端拼装审批意见,将formData中意见栏去掉
      if (this.opinionCode) {
        delete params.formData[this.opinionCode]
        // 通过才附上审批意见
        if (!data.choosePath.includes('reject')) {
          params.opinionFiledCode = this.opinionCode
          params.opinionMessage = `${params.message} ----${this.$store.state.user.sysuser.name}(${dayjs().format('YYYY-MM-DD HH:mm:ss')})\n`
        }
      }
      // 开始节点的插入备注和附件
      if (this.isStartNode) {
        if (this.fileRequired && !this.fileList.length) {
          this.$message.warning('请先上传附件！')
          this.submitLoading = false
          return
        }
        params.message = this.startNodeForm.remark
        const filesIdList = this.fileList.length ? this.fileList.map(item => item.id) : []
        params.filesId = filesIdList.join(',')
      }
      // 下个节点是会签的处理
      if (data.assigneeList && params.btnList && params.btnList.length > 0) {
        const assigneeList = (Array.isArray(data.assigneeList) ? data.assigneeList : data.assigneeList.split(',')).map(String)
        params.btnList.forEach(item => {
          if (item.expression === params.choosePath) {
            item.params = {
              // 转为string类型
              assigneeList: [...params.assigneeList].map(String)
            }
          }
        })
      }

      if (!params.toUserId || (Array.isArray(params?.toUserId) && params.toUserId.length === 0)) {
        params.toUserId = null
      }

      this.$commonPut('workflow-instance', 'complete', params)
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$message.success('操作成功！')
            this.$router.replace({ path: '/collaborative-approval/todo-list' })
            this.submitLoading = false
            this.$store.commit('REFRESH', true)
          }
        })
        .catch(err => {
          this.submitLoading = false
          debugger
          if (err.message.includes('会签分支或人员已有选择，请重新提交')) {
            this.$confirm('提交异常：下一节点处理人已由其他会签人指定，请点击确认查看最新状态！', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            })
              .then(_ => {
                // 刷新页面
                window.location.reload()
              })
              .catch(res => {})
          }
        })
    },
    // 自定义文件上传
    async handleFileUpload(fileItem) {
      if (fileItem.file.size / (1024 * 1024) <= 200) {
        // 小于50M直接上传
        if (fileItem.file.size / (1024 * 1024) <= 50) {
          const file = fileItem.file
          const formData = new FormData()
          formData.append('file', file)
          const resp = await uploadeFile(formData).catch(err => {
            const file = fileItem.file
            fileItem.name = file.name
            fileItem.failFlag = true
            this.fileList.push({ ...fileItem })
          })
          if (resp && resp.result) {
            this.$message.success('上传成功！')
            const fileInfo = resp.result
            this.fileList.push({ ...fileInfo, name: fileInfo.fileName })
          }
        } else {
          // 分片上传
          // 计算文件的 MD5 值
          const { md5 } = await this.computeMD5(fileItem.file)
          // 调用分片上传的方法
          await this.uploadFileChunk(fileItem, md5, 1)
        }
      } else {
        this.$message.warning('文件大小不超过200M')
      }
    },
    // 删除文件
    handleRemove(index) {
      this.fileList.splice(index, 1)
    },
    handlePreview(file) {
      if (this.isPreviewAble(file)) {
        this.previewFile(file)
      } else {
        this.$message.warning('暂不支持该类型文件预览')
      }
    },
    handleSuccess(response, file, fileList) {
      this.fileList = [...fileList]
    },
    // 跳转已办
    goDone(processInfo) {
      this.$confirm('流程已被处理，是否跳转详情?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(_ => {
          const { processKey, businessKey } = processInfo.init

          this.$router.push({
            path: '/workflow-instance/doneDetail',
            query: {
              processKey,
              businessKey
            }
          })
        })
        .catch(res => {
          if (res === 'cancel') {
            this.$router.push({
              path: '/collaborative-approval/todo-list'
            })
          }
        })
    }
  }
}
</script>

<style lang="scss" scoped>
.fail-tip {
  color: red;
  cursor: pointer;
}
.upload-demo {
  ::v-deep .el-upload {
    display: block;
    .el-upload-dragger {
      width: 100%;
      height: 80px;
      display: flex;
      align-items: center;
      padding: 20px;
    }
    .file-area {
      display: flex;
      align-items: center;
      .drag-icon {
        font-size: 20px;
        color: #c0c4cc;
        line-height: 20px;
        margin: auto;
      }
    }
  }
}

.start-form {
  padding: 0 20px;
  width: 350px;
  ::v-deep .el-form-item {
    display: flex;
    .el-form-item__content {
      flex: 1;
      margin: 0 !important;
    }
  }
}
.tr-page-wrapper {
  height: 100%;
  ::v-deep .content {
    height: inherit;
    display: flex;
    flex-direction: column;
    height: 100%;
  }
}
.title {
  font-weight: normal;
  padding: 16px 20px;
  background: white;
  position: relative;
  .print-btn {
    font-weight: bold;
    padding: 0;
    position: absolute;
    top: 0px;
    transform: translateY(10px);
    right: 10px;
  }
}
.process-tab {
  // display: block !important;
}
.container {
  position: relative;
  height: 100%;
  display: inline-flex;
  padding-left: 16px;

  .left-form {
    width: calc(100vw - 630px);
    position: relative;
    flex: 1;
    margin-right: 5px;
    padding: 10px 5px;
    .fileBox {
      padding: 0 0 10px 0;
      border-bottom: 2px solid rgb(228 231 237);
      .fileBoxTitle {
        margin-bottom: 10px;
        display: flex;
        justify-content: space-between;
      }
      .fileItem {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 5px;
        .fileItemInfo {
          font-size: 12px;
          display: flex;
          align-items: center;
          .infoTitle {
            margin: 0 20px 0 5px;
            &:hover {
              cursor: var(--previewCursor);
              color: var(--previewColor);
            }
          }
        }
        .fileItemSubInfo {
          font-size: 12px;
          color: #bbb;
        }
      }
    }
  }
  .heightLine {
    width: 10px;
    background-color: #f1f1f1;
  }
  .right-form {
    width: 350px;
  }
}
.footer {
  display: flex;
  justify-content: center;
  align-items: center;
}
.process-viewer-tab {
  height: 100%;
  width: 100%;

  ::v-deep .el-tabs__content {
    .el-tab-pane {
      height: 100%;
      overflow: auto;
      .process-viewer-container {
        padding: 5px;
        background: white;
        height: 100%;
      }
    }
  }
}
.operate {
  text-align: right;
  padding-bottom: 20px;
  margin-right: 10px;
}
.line {
  height: 10px;
  background-color: #f1f1f1;
}
</style>
