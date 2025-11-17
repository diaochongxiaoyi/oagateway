<template>
  <div ref="content">
    <div class="top-title">
      <span class="span-title">流程发起</span>
    </div>
    <div class="container">
      <div class="left-form">
        <header class="header__wrapper">
          <div clas="icon__wrapper">
            <i class="el-icon-arrow-left my-icon" @click="handleBack"></i>
          </div>
          <div class="title">
            流程标题：<process-instance-title v-model="saveModel.processInstanceTitle" @set-ignore="setIgnore"></process-instance-title>
          </div>
        </header>
        <el-tabs class="process-viewer-tab">
          <el-tab-pane>
            <template #label>
              <span style="font-size: 16px">表单信息</span>
            </template>
            <tr-form-builder
              v-if="pageSchema"
              ref="trFormBuilderRef"
              :builder-extend-data="formBuildExtendData"
              builder-mode="add"
              :page-schema="pageSchema"
              @form-event="handleFormEvent"
              @formData-change="formDataChange"
            />
            <template v-else>
              <el-empty description="当前流程未引用表单"></el-empty>
            </template>
          </el-tab-pane>
          <el-tab-pane>
            <template #label>
              <span style="font-size: 16px">流程图</span>
            </template>
            <div class="process-viewer-container" style="height: 600px">
              <process-viewer ref="processViewer" :xml="xml" @init-finished="initFinished" />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <div class="right-form start-workflow">
        <div style="padding: 20px 0">
          <img src="../../../icons/threePoint.png" style="width: auto; height: 12px; margin-right: 18px" alt="" />
          <span>备注</span>
        </div>
        <el-form label-position="left" :model="saveModel">
          <el-form-item label-width="0">
            <el-input v-model="saveModel.remark" type="textarea" :rows="10" maxlength="500"></el-input>
          </el-form-item>
          <el-form-item v-if="needFile" label="附件:" label-width="60px" :required="fileRequired">
            <el-upload
              class="upload-demo"
              :http-request="handleFileUpload"
              :on-preview="handlePreview"
              :before-remove="beforeRemove"
              action=""
              drag
              :show-file-list="false"
              :on-success="handleSuccess"
              :before-upload="beforeUpload"
              multiple
              :file-list="fileList"
            >
              <div class="file-area">
                <el-button icon="el-icon-upload drag-icon" style="display: flex; align-items: center">文件上传</el-button>
                <div class="el-upload__text" style="margin-left: 20px">拖拽或点击上传</div>
              </div>

              <!--              <el-button size="small" type="primary" style="margin-right: 20px">上传文件</el-button>-->
              <!--              <span slot="tip" class="el-upload__tip">文件大小不超过50M</span>-->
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
                  <i class="el-icon-delete" style="float: right; padding-right: 5px; cursor: pointer" @click.stop="handleRemove(index)"></i>
                </span>
              </li>
            </ul>
          </el-form-item>
        </el-form>
        <div class="operate">
          <el-button @click="cancle">取消</el-button>
          <el-button type="primary" :loading="saveLoading" @click="handleSave">保存</el-button>
          <el-button type="primary" :loading="submitLoading" @click="handleSubmit">提交</el-button>
        </div>
      </div>
    </div>

    <!-- TODO 发起后的后续处理 -->
    <el-dialog
      title="人员选择"
      :visible.sync="diaVisible"
      :show-close="false"
      :close-on-press-escape="false"
      :close-on-click-modal="false"
      append-to-body
    >
      <div class="dialog">
        <approve-form
          ref="approveForm"
          :radio-array="workflowInfo.btnList"
          :workflow-info="workflowInfo"
          :is-start-node="true"
          :hide-choose-path-slot="true"
          :approve-form-file-list="fileList"
          :org-list="orgList"
          @handleSubmitAudit="submit"
        >
        </approve-form>
        <div class="footer">
          <el-button @click="selectCancle">取消</el-button>
          <el-button :loading="submitUserLoading" type="primary" @click="submityAudit">提交</el-button>
        </div>
      </div>
    </el-dialog>
    <file-preview-dialog ref="filePreviewDialog" />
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
    <personal-sign ref="personalSign" @confirm="savePersonalSign" />
  </div>
</template>
<script>
// import { TrFormBuilder } from '@jxcc/tr-form-design-core'
// import { ProcessViewer } from '@jxcc/tr-workflow'
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import indexMixins from '@/mixins/index'
import ProcessInstanceTitle from './components/ProcessInstanceTitle.vue'
import ApproveForm from './components/ApproveForm.vue'
import { deepClone } from '@/utils'
import attachcolumnsMixins from '@/mixins/attachcolumns-mixins.js'
import codeRuleWorkflowMixins from './mixins/codeRule-workflow-mixins'
import { treeFind } from '@/utils/tree-utils'
import FilePreviewDialog from '@/components/FilePreviewDialog'
import CardTitleNew from '@/components/CardTitleNew.vue'
import { getTranslatedFormData } from './utils/print-template-utils.js'
import filePreviewMixins from './mixins/filePreview'
import { uploadeFile } from './components/api.js'
import mainTextOffice from './mixins/main-text-office.js'
import WpsOfficeDialog from './components/WpsOfficeDialog.vue'
import SignFile from '@/components/SignFile/SignFile.vue'
import PersonalSign from '@/components/SignFile/PersonalSign.vue'
import { trRequestPost } from '@jxcc/tr-plugin-request'
import sealFile from './apis/seal-file'
import wpsFile from './apis/wps-file'
export default {
  name: 'start-workflow',
  components: { ProcessInstanceTitle, ApproveForm, FilePreviewDialog, CardTitleNew, WpsOfficeDialog, SignFile, PersonalSign },
  mixins: [indexMixins, attachcolumnsMixins, codeRuleWorkflowMixins, filePreviewMixins, mainTextOffice],
  data() {
    return {
      submitLoading: false,
      saveLoading: false,
      submitUserLoading: false,
      ignoreTitleConfig: false, // 是否无视标题生成规则
      needFile: false,
      fileRequired: false,
      diaVisible: false,
      btnList: [],
      fileList: [],
      saveModel: {
        // businessKey和业务有关，不好定，比如在立项里，是项目编号，
        // 在计划里，是计划编号，这个就是保证你这比流程业务唯一的一个值
        // 你就先随便传个时间戳吧，但是实际肯定是去表单里某个业务唯一编号的
        businessKey: '',
        // processKey就是流程编号，就是processId,  注意他不是主键那个id，是流程唯一编码
        processKey: '', // ok
        fileIdList: [],
        formCode: '',
        enableFormFlag: true,
        // formData: null,
        // formDataId: 0,
        formVersion: '',
        params: {},
        processInstanceTitle: '',
        // 当前发起人的信息
        processStartUserDeptId: '',
        processStartUserDeptName: '',
        processStartUserName: '',
        remark: '',
        sysId: '',
        userId: '',
        sendTodoFlag: true,
        businessDoneUrl: '/workflow-instance/detail',
        businessTodoUrl: '/single-approveFlow/approv-taps'
      },
      processInfo: {},
      xml: '',
      // 表单配置
      pageSchema: null,
      workflowInfo: {},
      // 节点信息
      formBuildExtendData: {
        nodeInfo: {
          businessId: '',
          flowNodeId: '',
          flowNodeName: '',
          // 工作流是否发起了
          isStarted: !!this.$route.query.exampleId,
          isStartedNode: true // 发起节点
        },
        btns: [],
        formInfo: {
          formCode: 'xxxx',
          formVersion: 'xxx'
        }
      },
      flowDocInfo: {},
      emailInfo: {
        emailId: '',
        emailTitle: '',
        emailApi: '',
        fileIndex: ''
      },
      // 发起流程类型：流程转换:process_conversion
      type: '',
      // 字段权限
      fieldList: [],
      formColumns: [],
      orgList: [],
      titleConfigList: []
    }
  },
  created() {
    const { id = '', exampleId, emailId, emailTitle, emailApi, fileIndex, type, comeFrom } = this.$route.query
    console.log('emailId = ', emailId, this.$route.query)
    // 莫名奇妙emailId变成数组了
    let realEmailId = ''
    if (Array.isArray(emailId)) {
      realEmailId = emailId[0]
    } else {
      realEmailId = emailId
    }
    if (realEmailId) {
      this.emailInfo = {
        emailId: realEmailId,
        emailTitle,
        emailApi,
        fileIndex
      }
    }
    // 草稿则先无视表单生成规则
    if (comeFrom === 'myDraft') {
      this.ignoreTitleConfig = true
    }
    if (id) {
      this.fetchProcessTemplateById(id)
    }

    if (exampleId) {
      this.fetchFlowInstanceByExampleId(exampleId)
    }

    if (type) {
      this.type = type
    }
    this.getUserInfo()
    this.getOrganList()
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
    setIgnore(ignoreTitleConfig) {
      this.ignoreTitleConfig = ignoreTitleConfig
    },
    selectCancle() {
      const params = {
        id: this.delId,
        operateRemark: '发起人删除'
      }
      this.$commonPost('workflow', 'delWorkflowInstance', params).then(async res => {
        if (res.code === 200) {
          this.diaVisible = false
          this.submitLoading = false
          if (this.$route.query.comeFrom === 'myDraft') {
            this.handleSave('cancel')
          }
          this.$router.replace({
            path: '/collaborative-approval/start-workflow',
            query: {
              id: this.$route.query.id,
              comeFrom: this.$route.query.comeFrom
            }
          })
        }
      })
    },
    cancle() {
      this.$confirm('取消后填写内容不会保存，请再次确认！', '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '关闭',
        type: 'warning'
      })
        .then(async () => {
          setTimeout(() => {
            this._back()
          }, 500)
        })
        .catch(() => {})
    },
    beforeUpload(file) {
      const isLt50M = file.size / (1024 * 1024) <= 200
      if (!isLt50M) {
        this.$message.error('文件大小不能超过200MB!')
        return false
      }
      return true
    },
    getCurrentFormatDate(format) {
      const date = new Date()
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return format === 'YYYY-MM' ? `${year}-${month}` : `${year}-${month}-${day}`
    },
    // -----------------------------流程标题生成-----------------------------------------------------------
    async formDataChange(formData) {
      if (!this.ignoreTitleConfig) {
        const processInstanceTitle = await this.getTitleByTitleConfig(formData)
        this.saveModel.processInstanceTitle = processInstanceTitle
      }
    },
    async getTitleByTitleConfig(formData) {
      const fileds = this.titleConfigList.filter(i => i.type === 'formFields').map(k => k.value)
      const translatedFormData = await getTranslatedFormData(this.pageSchema?.schemas, formData, fileds, this)
      const processInstanceTitle = this.generateProcessTitleFromConfig(this.titleConfigList, translatedFormData, this.processInfo)
      return processInstanceTitle
    },
    /**
     * 从自定义标题中生成流程标题
     * @param {Array} titleConfig 标题配置数组
     * @param {Object} formData 表单数据对象
     * @param {Object} processInfo 流程信息，包含提交人等系统数据
     * @returns {String} 拼接后的标题
     */
    generateProcessTitleFromConfig(titleConfig = [], formData = {}, processInfo = {}) {
      const userName = this.$store.state.user.sysuser.name
      const defaultProcessInstanceTitle = `${userName}发起的${processInfo?.processName}`
      if (!Array.isArray(titleConfig) || !titleConfig.length) {
        //  发起人可自定义名称
        return defaultProcessInstanceTitle
      }

      const processInstanceTitle = titleConfig
        .map(config => {
          const { type, value } = config
          // 处理系统字段
          if (type === 'systemFields') {
            switch (value) {
              case 'processStartUserName':
                // 从流程信息中获取提交人
                return userName
              case 'createTimeYM':
                return this.getCurrentFormatDate('YYYY-MM')
              case 'createTimeYMD':
                return this.getCurrentFormatDate('YYYY-MM-DD')
              default:
                return ''
            }
          }

          // 处理表单字段
          if (type === 'formFields') {
            const fieldValue = formData[value]
            if (fieldValue === 0) {
              return fieldValue
            }
            return fieldValue || ''
          }

          // 处理固定字符串
          if (type === 'fixedString') {
            return value || ''
          }

          return ''
        })
        .join('-')
      return processInstanceTitle || ''
    },
    // 表单抛出事件
    handleFormEvent(e) {
      if (e.name === 'file-uploader') {
        debugger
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
        } else if (e.type === 'transToPdf') {
          const data = deepClone(e.data)
          const originFile = data[e.index]
          const fieldCode = e.schema.fieldCode
          const params = {
            fileName: originFile.fileName,
            fileUri: originFile.fileUri,
            targetType: 'pdf'
          }
          trRequestPost(wpsFile.convertFile, params).then(res => {
            if (res.code === 200) {
              res.result.name = res.result.fileName
              data[e.index] = res.result
              this.$nextTick(() => {
                this.$refs.trFormBuilderRef.setFieldValue(fieldCode, data)
              })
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
    /**
     * @description 从store中获取数据
     * @param {string} ky
     * */
    getWorkflowInfoFromStoreByKey(ky) {
      const workflowInfo = this.$store?.state?.workflow ?? {}
      return workflowInfo[ky]
    },
    /**
     * @desription：更新正文的内容
     * **/
    handleUpdateFlowDoc(flowDocInfo) {
      this.flowDocInfo = flowDocInfo
    },
    /**
     *@description [编辑]流程实例的时候，复制formDataId以及processInstanceTitle
     */
    async fetchFlowInstanceByExampleId(exampleId) {
      const resp = await this.$commonGet('workflow', 'getFlowInstanceById', { id: exampleId }).catch(console.log)
      if (resp && resp.result) {
        const { formDataId, processInstanceTitle, status } = resp.result
        this.workflowInfo.formDataId = formDataId
        this.saveModel.processInstanceTitle = processInstanceTitle
        if (resp.result.fileIdList && resp.result.fileIdList.length > 0) {
          this.$commonGet('workflow', 'getFiles', { filesId: resp.result.fileIdList.join(',') }).then(resp => {
            if (resp.code === 200) {
              resp.result.map(item => {
                item.name = item.fileName
              })
              this.fileList = resp.result
            }
          })
        }
      }
    },
    handleRemove(index) {
      this.fileList.splice(index, 1)
    },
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
    handlePreview(file) {
      if (this.isPreviewAble(file)) {
        this.previewFile(file)
      } else {
        this.$message.warning('暂不支持该类型文件预览')
      }
    },
    handleExceed(files, fileList) {
      this.$message.warning(`当前限制选择 5 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + fileList.length} 个文件`)
    },
    beforeRemove(file, fileList) {},
    handleSuccess(response, file, fileList) {
      this.fileList = [...fileList]
    },
    getFile(data) {
      this.saveModel.fileIdList = data.map(item => item.id)
    },
    // 初始化发起人信息相关参数
    getUserInfo() {
      const userInfo = this.$store.state.user.sysuser
      try {
        this.saveModel.processStartUserDeptId = userInfo.deptId
        this.saveModel.processStartUserDeptName = userInfo.allDeptId[0]?.orgParentNames
        this.saveModel.processStartUserName = userInfo.name
        this.saveModel.userId = userInfo.id
      } catch (err) {
        this.$message.error('加载用户信息出错，请刷新后重试！')
        console.log('getUserInfo = ', err)
      }
    },
    // 暂存
    async handleSave(str) {
      this.saveLoading = true
      await this.doRequest('postSaveOrUpdate', str)
    },
    //发起
    async handleSubmit() {
      if (this.fileRequired && this.fileList.length === 0) {
        this.$message.warning('请先上传附件！')
        return
      }
      this.doRequest('postSubmit')
    },
    //获取表单字段可编写状态
    getNodeFormConfig(nodeId) {
      const params = {
        processRecordId: this.$route.query.id,
        nodeId
      }
      this.$commonGet('workflow', 'getNodeFormConfig', params)
        .then(async res => {
          this.fieldList = res.result?.formConfig?.fieldList ?? []
          await this.setFormField(this.fieldList)
          // 重新发起的逻辑需要再获取节点可编辑字段之后
          this.$nextTick(() => {
            if (this.$route.query.type === 'reStart') {
              const originFormData = JSON.parse(window.sessionStorage.getItem('originFormData'))
              const ref = this.$refs['trFormBuilderRef']
              this.$refs['trFormBuilderRef'].setFormDataSpecial(originFormData.formData)
              this.fileList = originFormData.fileList || []
            }
          })
        })
        .catch(console.log)
    },
    /**
     * @description 设置表单字段权限
     * @param {Array} appendList 后面手动加入的权限字段
     */
    setFormField(appendList = []) {
      if (appendList && appendList.length) {
        this.fieldList.push(...appendList)
      }
      const fieldList = this.fieldList
      if (fieldList && fieldList.length) {
        this.$refs.trFormBuilderRef.workflowFieldControl(fieldList)
      }
    },
    async doRequest(apiName, str) {
      // 获取表单数据
      let formData = null
      if (this.pageSchema) {
        formData =
          apiName === 'postSaveOrUpdate'
            ? await this.$refs['trFormBuilderRef'].getPlainFormData()
            : await this.$refs['trFormBuilderRef'].getFormData()
        const attachColumsMap = await this._getOptionsAttchColumnsData(formData, this.formColumns, this.pageSchema.schemas)
        if (formData !== null) {
          this.submitLoading = true
        }

        const userPositionOrgAttachColumsMap = await this._getUserPositionOrgAttachColumnsData(formData, this.formColumns)
        console.log('attachColumsMap = ', attachColumsMap, userPositionOrgAttachColumsMap)
        this.saveLoading = true
        if (formData !== null) {
          this.submitLoading = true
        }
        formData = {
          ...formData,
          ...attachColumsMap,
          ...userPositionOrgAttachColumsMap
        }

        if (!formData) {
          return
        }
      }
      if (this.saveModel.processInstanceTitle === '') {
        this.$message.warning('流程标题长度需要在1和120之间')
        this.submitLoading = false
        this.saveLoading = false
        return
      }
      const filesId = (this.fileList.length > 0 && this.fileList.map(item => item.id || item.response?.result?.id)) || []
      this.saveModel['formData'] = formData
      //编辑的时候传入formDataId
      if (this.workflowInfo && this.workflowInfo.formDataId) {
        this.saveModel.formDataId = this.workflowInfo.formDataId
      }
      this.saveModel.id = this.$route.query.exampleId
      this.saveModel.businessKey = this.$route.query.businessKey
      this.saveModel.filesId = filesId.join()
      // 发起人节点不收待办参数
      this.saveModel.startSendTodoFlag = false
      if (this.$route.query.comeFrom && str === 'cancel') {
        this.saveModel.id = ''
        this.saveModel.businessKey = ''
      }

      this.$commonPost('workflow-instance', apiName, this.saveModel)
        .then(async resp => {
          if (resp && resp.code === 200) {
            this.$emit('saveSuccess')
            this.saveLoading = false
            let operateParams = {}
            //获取流程实例信息
            if (resp.result && typeof resp.result === 'object') {
              operateParams = {
                businessKey: resp.result.businessKey,
                processKey: resp.result.processKey,
                userId: this.$store.getters.userId,
                mode: 'view'
              }
              this.delId = resp.result.businessKey
            }

            const exampleId = this.$route.query.exampleId
            const businessId = exampleId ? exampleId : apiName === 'postSaveOrUpdate' ? resp.result : resp.result.businessKey
            businessId && (await this.updateFlowDocInfo(businessId, formData))
            this.$nextTick(() => {
              if (resp.result && resp.result.init) {
                operateParams.formData = formData
                this.getxml(operateParams)
              } else {
                this.$message.success('操作成功！')
                // if (apiName === 'postSaveOrUpdate') {
                //   this.$router.replace({
                //     path: '/collaborative-approval/flow-start'
                //   })
                // } else {
                //   this._saveBack()
                // }
                this.$router.replace({ path: '/collaborative-approval/flow-start' })
              }
            })
          }
        })
        .catch(err => {
          this.saveLoading = false
          this.submitLoading = false
          console.log('err = ', err)
        })
    },
    /**
     *@description: 发起流程的时候调用这个接口来去绑定正文和流程实例
     *@param {string} businessId 流程实例的id
     * @return {boolean}
     * */
    async updateFlowDocInfo(businessId, formData) {
      const processViwerInstance = this.$refs.processViewer
      const firstNode = processViwerInstance.getFirstNode()
      const flowNodeId = firstNode.id
      // 先找到正文组件
      let docInfo = null
      if (this.mainTextSchema.type === 'main-text-office') {
        docInfo = formData[this.mainTextSchema.fieldCode]
      }
      if (!docInfo || !Object.keys(docInfo).length) {
        return
      }
      const params = {
        ...this.tempDocInfo,
        businessId,
        flowNodeId
      }
      const resp = await this.$commonPost('oa-file', 'updateFile', params).catch(console.log)
      if (resp && resp.code === 200 && docInfo[0].fileType.includes('pdf')) {
        const param = {
          ...docInfo[0],
          businessId,
          flowNodeId
        }
        trRequestPost(sealFile.saveSealOaFile, param).catch(console.log)
      }
      return
    },
    getxml(prams) {
      if (prams.formData) {
        delete prams.formData
      }
      this.$commonGet('workflow-instance', 'initTaskAndXml', prams).then(res => {
        if (res && res.result) {
          // this.submitLoading = false
          this.workflowInfo = res.result.init || {}
          if (!this.workflowInfo.btnList.length && this.workflowInfo?.expressInfoVo?.expressHasVariable) {
            // 如果没有按钮，前端补一个假的
            this.workflowInfo.btnList.push({
              name: '通过',
              nextNodeName: '未匹配到下一节点',
              choosePath: 'fake_pass'
            })
          }
          this.diaVisible = true
        }
      })
    },
    /**
     * @description 获取流程实例的id作为businessId更新给正文组件
     * */
    async fetchBusinessId({ businessKey, processKey }) {
      const resp = await this.$commonGet('workflow-instance', 'getByKey', { businessKey, processKey }).catch(console.log)
      if (resp && resp.result) {
        return resp.result.id
      } else {
        return null
      }
    },
    /***
     * @description: 获取发起节点的flowNodeId,和flowNodeName,btns
     *
     * */
    async initFormBuilderDataAtFirstNode() {
      const processViwerInstance = this.$refs.processViewer
      const firstNode = processViwerInstance.getFirstNode()
      // const btns = processViwerInstance.getButtonList(firstNode.id)
      this.formBuildExtendData.nodeInfo.flowNodeId = firstNode.id
      this.formBuildExtendData.nodeInfo.flowNodeName = firstNode.name
      this.formBuildExtendData.btns = this.xmlButtonList
    },
    initFinished() {
      this.$nextTick(() => {
        this.fetchFormDetail(this.processInfo)
      })
    },
    //获取xml里面的按钮
    getXmlButtn() {
      const firstNode = this.$refs.processViewer.getFirstNode()
      const nodeId = firstNode.id
      this.xmlButtonList = this.getStartNodeButtonList(nodeId)
      this.getNodeFormConfig(firstNode.id)
      this.needFile = this.xmlButtonList && this.xmlButtonList.some(item => item.code === 'enclosure')
      this.initFormBuilderDataAtFirstNode()
      if (this.needFile) {
        this.fileRequired = this.xmlButtonList.find(item => item.code === 'enclosure').required
      }
    },
    /**
     * @description 获取发起节点操作按钮：当前从initXML接口中的processNodeConfig中获取,并兼容老数据
     *
     */
    getStartNodeButtonList(nodeId) {
      const { processNodeConfig } = this.processInfo
      const nodeList = processNodeConfig?.nodeList || []
      const targetNode = nodeList.find(node => node.id === nodeId)
      let curBtns = []
      if (targetNode && Object.hasOwnProperty.call(targetNode, 'operationList')) {
        curBtns = targetNode.operationList || []
      } else {
        // 兼容老数据
        curBtns = this.$refs.processViewer.getButtonList(nodeId)
      }
      return curBtns
    },
    /**
     * @description 获取流程模板的ID，复制给data
     */
    fetchProcessTemplateById(id) {
      this.$commonGet('workflow', 'getDetailById', { id }).then(async res => {
        if (res && res.result) {
          const processInfo = res.result
          this.processInfo = res.result
          this.saveModel.formCode = processInfo.formCode
          this.saveModel.formVersion = processInfo.formVersion
          this.formBuildExtendData.formInfo.formCode = processInfo.formCode
          this.formBuildExtendData.formInfo.formVersion = processInfo.formVersion
          this.saveModel.sysId = processInfo.sysId
          this.saveModel.processKey = processInfo.processId
          this.saveModel.ext5 = processInfo.processName
          this.xml = processInfo.xmlStr
          // 流程名称规则
          this.titleConfigList = JSON.parse(res?.result?.processNameCustomRule ?? '[]')
        }
      })
    },
    fetchFormDetail({ formCode, formVersion, sysId }) {
      this.$commonGet('form-design', 'getFormColumnsInfo', { sysId, formCode, formVersion, fullConfig: true })
        .then(async resp => {
          if (resp && resp.result) {
            const { formConfig = '{}', columns } = resp.result
            this.pageSchema = JSON.parse(formConfig)
            this.formColumns = columns
            this.getXmlButtn()

            if (this.$route.query.businessKey) {
              await this.getFormData()
            }

            // ---start特殊逻辑处理：流程转换
            if (this.type === 'process_conversion') {
              // 处理流程转换的时候带入的数据
              this.handleProcessConversion()
            } else {
              // 邮件转流程
              // 处理邮件带入的附件
              this.handleEmailFileFlow()
              this.handleEmailToFlow()
            }
            // ---end
          }
        })
        .catch(err => {
          console.log('fetchFormDetail = ', err)
        })
    },
    /**
     * @description 根据filedCode定位目标schema:this.pageSchema.schemas
     */
    getSchemasByType(type) {
      const targetSchemas = []
      const schemas = this.pageSchema.schemas
      const schema = treeFind(schemas, (node, index, arr, parent) => {
        if (node.type == type) {
          targetSchemas.push(node)
        }
      })
      return targetSchemas
    },
    /**
     * @description 处理流程转换:去。
     */
    handleProcessConversion() {
      this.$nextTick(() => {
        const currentFormData = this.$refs.trFormBuilderRef.getPlainFormData()

        // 读取出源流程表单字段的值
        const srcFormData = this.getWorkflowInfoFromStoreByKey('srcFormData') ?? {}

        // 赋值第一个附件
        const fileUploaders = this.getSchemasByType('file-uploader')
        // 原流程的附件都带入新流程的附件组件; 最后用前面设置好的字段映射规则去覆盖
        // const firstUploader = this.pageSchema.schemas[0].children.find(i => i.type === 'file-uploader') || {}
        const firstUploader = fileUploaders[0] ?? {}
        const { fieldCode: firstUploaderFieldCode } = firstUploader

        // 从store中读取出传入的附件
        const srcFileList = this.getWorkflowInfoFromStoreByKey('processsConversionInfo').fileList ?? []
        const realFileList = srcFileList.filter(i => i.fileType !== 'tr-form')

        // 原流程表单展示的逻辑，默认展示到关联表单组件上面去
        const srcFormSchema = this.getWorkflowInfoFromStoreByKey('srcFormSchema')

        // 处理关联信息组件,如果表单没有数据就隐藏关联信息组件
        if (!srcFormSchema || !srcFormData) {
          const asoociatedInfo = this.getSchemasByType('associated-info')[0]
          // const asoociatedInfo = this.pageSchema?.schemas[0]?.children.find(i => i.type === 'associated-info')
          const { fieldCode, fieldName } = asoociatedInfo
          // 没有找到的就返回
          if (!fieldCode || !fieldName) {
            console.log('handleProcessConversion 未找到关联信息组件！')
            return
          }
          this.setFormField([
            {
              fieldLabel: fieldName,
              fieldName: fieldCode,
              props: {
                display: false
              }
            }
          ])
        } else {
          const associatedInfoVal = {
            type: 'tr-form',
            title: (this.getWorkflowInfoFromStoreByKey('processsConversionInfo') ?? {}).srcProcessName, // 取原流程名称作为表单名称
            data: srcFormSchema,
            formData: srcFormData
          }
          const associatedInfoValStr = JSON.stringify(associatedInfoVal)
          // 找到当前流程表单的关联信息组件的字段
          const associatedInfoFieldCode = this.pageSchema?.schemas[0]?.children.find(i => i.type === 'associated-info')?.fieldCode ?? ''
          if (associatedInfoFieldCode) {
            currentFormData[associatedInfoFieldCode] = associatedInfoValStr
          }
        }

        // 记录已经放入的文件id
        const uidList = []
        // 读取出字段映射关系
        const fieldsMappingList = this.getWorkflowInfoFromStoreByKey('fieldsMapping') ?? []
        // 将原流程表单的值根据字段映射赋值给当前流程表单
        fieldsMappingList.forEach(item => {
          const curSrcVal = srcFormData[item.srcField]
          if (curSrcVal) {
            if (Array.isArray(curSrcVal) && curSrcVal.length) {
              const clonedArray = deepClone(curSrcVal)
              currentFormData[item.targetField] = clonedArray

              if (item.type === 'file-uploader') {
                uidList.push(...curSrcVal.map(ci => ci.uid))
              }
            } else {
              currentFormData[item.targetField] = curSrcVal
            }
          }
        })

        // 不在uidList中的附件，放在第一个附件组件中！排除刚好是第一个的情况！！！
        if (firstUploaderFieldCode) {
          const firstUploaderData = currentFormData[firstUploaderFieldCode] ?? []
          const filesToAppend = realFileList.filter(item => !uidList.includes(item.uid))
          firstUploaderData.push(...filesToAppend) // 兼容设置了第一个的情况，以及当前需要设置的值为空！！
          currentFormData[firstUploaderFieldCode] = firstUploaderData
        }

        // 最后将数据设置回去
        this.$refs.trFormBuilderRef.setFormData(currentFormData)
      })
    },
    //点击提交
    submityAudit() {
      this.$refs.approveForm.submit()
    },
    /**
     * @description 获取表单实例的数据,暂存的需要获取
     */
    async getFormData() {
      this.saveModel.id = this.$route.query.exampleId
      this.saveModel.businessKey = this.$route.query.businessKey
      const json = {
        entityId: this.workflowInfo.formDataId,
        formCode: this.saveModel.formCode,
        formVersion: this.saveModel.formVersion,
        sysId: this.saveModel.sysId
      }
      this.$commonGet('form-design', 'getFormData', json)
        .then(async res => {
          if (res && res.result) {
            // 判断数据是否是数组，是否需要处理
            const formData = res.result
            this.handleAssociateInfo(formData)
            this.autoGenCodeForTypeTwo(this.componentNumberschemas, formData) // 拟稿的时候自动生成
            // 计算按当前标题规则生成的标题
            const title = await this.getTitleByTitleConfig(formData)
            if (title === this.saveModel.processInstanceTitle) {
              // 如果按生成规则生成的标题和当前标题一致，则按规则生成
              this.ignoreTitleConfig = false
            }
            this.$nextTick(() => {
              this.$refs.trFormBuilderRef.setFormData(formData)
            })
          }
        })
        .catch(err => {
          console.log('getFormData = ', err)
        })
    },
    /**
     * @description 处理关联信息组件,没有数据就隐藏掉
     */
    handleAssociateInfo(formData) {
      const associateComp = this.formColumns.find(i => i.compCode === 'associated-info') ?? null
      if (associateComp) {
        const fieldCode = associateComp.fieldCode
        const fieldName = associateComp.fieldName
        // 存在数据就不需要隐藏
        if (formData[fieldCode]) {
          return
        }
        // 隐藏改组件
        this.setFormField([
          {
            fieldLabel: fieldName,
            fieldName: fieldCode,
            props: {
              display: false
            }
          }
        ])
      }
    },
    /**
     * @description 处理从邮件那边带过来的文件，存到第一个附件组件钟去
     * */
    async handleEmailFileFlow() {
      const emailFileComp = this.pageSchema.schemas[0].children.find(i => i.type === 'file-uploader') || {}
      const { fieldCode, fieldName } = emailFileComp
      if (this.emailInfo.emailId && this.emailInfo.fileIndex) {
        const resp = await this.$commonGet('email', this.emailInfo.emailApi, {
          docexFileDetailId: this.emailInfo.emailId
        })
        if (resp && resp.result) {
          const emailFiles = []
          const ids = this.emailInfo.fileIndex.split(',')
          const fileAttachList = resp.result.fileAttachList

          ids.forEach(i => {
            if (fileAttachList[i]) {
              const file = {
                ...fileAttachList[i],
                name: fileAttachList[i].fileName
              }
              emailFiles.push(file)
            }
          })

          this.$nextTick(() => {
            const currentFormData = this.$refs.trFormBuilderRef.getPlainFormData()
            currentFormData[fieldCode] = emailFiles
            this.$refs.trFormBuilderRef.setFormData(currentFormData)
          })
        }
      }
    },
    /**
     * @description 处理邮件转流程的情况
     */
    async handleEmailToFlow() {
      const emailComp = this.pageSchema.schemas[0].children.find(i => i.type === 'associated-info') || {}
      const { fieldCode, fieldName } = emailComp
      // 未找到关联信息组件
      if (!fieldCode || !fieldName) {
        console.log('handleEmailToFlow 未找到关联信息组件')
        return
      }
      if (this.emailInfo.emailId) {
        const emailResp = await this.$commonGet('email', 'getItemDetail', {
          docexFileDetailId: this.emailInfo.emailId
        })
        const emailData = {
          type: 'email',
          title: emailResp.result.title,
          data: {
            ...emailResp.result
          }
        }
        if (fieldCode) {
          this.$nextTick(() => {
            const currentFormData = this.$refs.trFormBuilderRef.getPlainFormData()
            currentFormData[fieldCode] = JSON.stringify(emailData)
            this.$refs.trFormBuilderRef.setFormData(currentFormData)
          })
        }
      } else {
        this.$nextTick(() => {
          const currentFormData = this.$refs.trFormBuilderRef.getPlainFormData()
          // 处理草稿转发起页面，就不要直接停了
          if (this.$route.query.businessKey && currentFormData[fieldCode]) {
            return
          }
          this.setFormField([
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
    //通过不通过处理
    async submit(data) {
      const params = {
        ...data,
        businessKey: this.workflowInfo.businessKey,
        processKey: this.workflowInfo.processKey,
        btnList: this.workflowInfo.btnList,
        userId: this.$store.getters.userId,
        taskId: this.workflowInfo.taskId,
        subProcessKey: this.workflowInfo.subProcessKey,
        sendTodoFlag: true // 发送待办
      }
      this.submitUserLoading = true
      //
      if (params.btnList[0].nextNodeName === '未匹配到下一节点') {
        this.$message.error('未匹配到下一节点')
        this.submitUserLoading = false
        return
      }
      // 下个节点是会签的处理
      if (data.assigneeList && params.btnList && params.btnList.length > 0) {
        const assigneeList = (Array.isArray(data.assigneeList) ? data.assigneeList : data.assigneeList.split(',')).map(String)
        params.btnList[0].params = {
          assigneeList
        }
      }
      if (!params.toUserId || (Array.isArray(params?.toUserId) && params.toUserId.length === 0)) {
        params.toUserId = null
      }

      const formData = this.$refs.trFormBuilderRef?.getPlainFormData()
      if (formData) {
        params.formData = formData
      }

      if (this.workflowInfo.formDataId) {
        const formInfo = {
          entityId: this.workflowInfo.formDataId,
          formCode: this.saveModel.formCode,
          formVersion: this.saveModel.formVersion,
          sysId: this.saveModel.sysId
        }
        const resp = await this.$commonGet('form-design', 'getFormData', formInfo)
        if (resp?.result) {
          params.formData = resp?.result
        }
      }
      this.$commonPut('workflow-instance', 'complete', params)
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$message.success('流程发起成功！')
            this.diaVisible = false
            this._saveBack()
            this.submitUserLoading = false
          }
        })
        .catch(err => {
          this.submitUserLoading = false
          console.log('err = ', err)
        })
    },
    back() {
      this.diaVisible = false
      this._saveBack()
    },
    handleBack() {
      this._saveBack()
    }
  }
}
</script>

<style lang="scss" scoped>
.fail-tip {
  color: red;
  cursor: pointer;
}
.container {
  position: relative;
  height: 100%;
  width: 100%;
  display: inline-flex;
  .process-viewer-tab {
    padding: 27px;
  }
  .print-btn {
    font-weight: bold;
    padding: 0;
    position: absolute;
    top: 10px;
    right: 10px;
  }
  .left-form {
    width: calc(100vw - 630px);
    flex: 1;
    border-right: solid 10px #eee;
    padding-right: 10px;
  }
  .right-form {
    padding: 0 20px;
    width: 400px;
    ::v-deep .el-form-item {
      display: flex;
      .el-form-item__content {
        flex: 1;
        margin: 0 !important;
      }
    }
  }
}

.footer {
  display: flex;
  justify-content: center;
  align-items: center;
}

.tr-form-build {
  height: 100%;
  overflow: auto;
}
.operate {
  text-align: right;
  padding-bottom: 20px;
}
.footer {
  padding-bottom: 20px;
}

.header__wrapper {
  padding: 10px 27px;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  border-bottom: 1px solid #f1f1f1;
  .title {
    width: 100%;
    font-weight: normal;
    padding: 0.5em;
    padding-left: 0;
    text-align: center;
  }
}
.start-workflow {
  .el-upload-list {
    width: 305px;
  }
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
</style>
