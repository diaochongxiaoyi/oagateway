<template>
  <main ref="content" class="page-wrapper">
    <div class="title">
      <el-button type="primary" style="margin-right: 10px" @click="cancel()">返回</el-button>
      流程标题：{{ saveModel.processInstanceTitle }}
      <el-button type="primary" plain>{{ saveModel.processInstanceStateStr }}</el-button>
      <!-- 加签状态不显示按钮 -->
      <div class="print-btn">
        <operate-btn-array
          :page-schema="pageSchema"
          :print-templates="printTemplates"
          :urge-super-info="urgeSuperInfo"
          :only-print="onlyPrint"
          :is-done="true"
          :is-start-node="isStartNode"
          :operate-params="operateParams"
          :operate-btn-list="topBtnArray"
          :temp-params="saveModel"
          :process-instance-info="operateParams"
          :workflow-info="workflowInfo"
          :approve-file-list="approveFileList"
          @printTemplate="printTemplate"
          @start-again="startAgain"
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
          <el-tab-pane v-if="pageSchema" label="表单信息" name="first">
            <tr-form-builder
              id="pageSchema"
              ref="trFormBuilderRef"
              :builder-extend-data="formBuildExtendData"
              builder-mode="view"
              :page-schema="pageSchema"
              @form-event="handleFormEvent"
            />
          </el-tab-pane>
          <el-tab-pane label="流程图" name="second">
            <div class="process-viewer-container">
              <process-viewer
                ref="processViewer"
                :other-list="otherList"
                :current-task="currentTask"
                :history-task-list="historyTaskList"
                :xml="xml"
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
        <div class="print-btn"></div>
      </el-col>
      <file-preview-dialog ref="filePreviewDialog" />
      <wps-preview-dialog
        v-if="dialogVisible"
        :dialog-visible="dialogVisible"
        :preview-file-data="previewFileData"
        @closeDialog="dialogVisible = false"
      ></wps-preview-dialog>
    </div>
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
  </main>
</template>
<config>
{ "title": "已办详情" }
</config>
<script>
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import { deepClone } from '@/utils'
import indexMixins from '@/mixins/index'
import OperateBtnArray from './components/FlowOperateTopBtnArray.vue'
import HistoryTaskList from './components/HistoryTaskList.vue'
import ApproveForm from './components/ApproveForm.vue'
import FilePreviewDialog from '@/components/FilePreviewDialog'
import WpsPreviewDialog from './components/wpsPreviewDialog.vue'
import filePreviewMixins from './mixins/filePreview'
import WpsOfficeDialog from './components/WpsOfficeDialog.vue'
import mainTextOffice from './mixins/main-text-office.js'
export default {
  name: 'done-detail',
  components: { ApproveForm, OperateBtnArray, HistoryTaskList, FilePreviewDialog, WpsOfficeDialog, WpsPreviewDialog },
  mixins: [indexMixins, filePreviewMixins, mainTextOffice],
  data() {
    return {
      approveFileList: [],
      activeName: 'first',
      isStartNode: false,
      btnList: [],
      onlyPrint: false,
      newArr: [],
      printTemplates: [],
      subProcessInstance: null,
      mainProcessInstance: null,
      fileList: [],
      workflowInfo: {},
      otherList: [],
      operateParams: {
        businessKey: '',
        processKey: '',
        userId: '',
        mode: 'view'
      },
      needFile: false,
      topBtnArray: [],
      currentTask: {},
      historyTaskList: [],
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
        formParam: {},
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
      // 表单的扩展数据
      formBuildExtendData: {
        nodeInfo: {
          businessId: '',
          // businessType: '',
          flowNodeId: '',
          flowNodeName: ''
        },
        btns: []
      },
      // 催办信息
      urgeSuperInfo: {}
    }
  },
  computed: {},
  watch: {
    topBtnArray: {
      deep: true,
      handler(val) {
        if (val && val.length) {
          const btns = this.topBtnArray.filter(i => {
            return i.code === 'clear_draft' || i.code === 'set_red'
          })
          this.$set(this.formBuildExtendData, 'btns', btns)
        }
      }
    }
  },
  created() {
    const query = this.$route.query
    this.fetchProcessTemplateById(query)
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
    startAgain() {
      const formData = this.$refs.trFormBuilderRef.getPlainFormData()
      const startTasks = this.historyTaskList.filter(historyTask => historyTask.taskOptType === '发起')
      const fileList = startTasks[startTasks.length - 1].filesList || []
      fileList.map(item => {
        item.name = item.fileName
      })
      const originFormData = {
        formData: formData,
        fileList: fileList
      }
      window.sessionStorage.setItem('originFormData', JSON.stringify(originFormData))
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
    // 表单抛出事件
    handleFormEvent(e) {
      debugger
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
        this.mianTextSchema = e.data?.schema
        this.fieldDisabled = e.data?.schema.disabled
        if (e.type === 'downloadFile') {
          this.handleMainTextDownLoad(e.data.file)
        } else if (e.type === 'previewFile') {
          this.handleMainTextOpen(e.data.file)
        }
      }
    },
    initFinished(val) {
      this.getXmlButtn()
    },
    //获取xml里面的按钮
    // getXmlButtn() {
    //   const nodeIds = []
    //   this.topBtnArray = []
    //   this.historyTaskList.forEach(item => {
    //     if (item.userId === this.$store.getters.userId) {
    //       nodeIds.push(item.nodeId)
    //     }
    //   })
    //   if (nodeIds.length === 0) {
    //     return
    //   }
    //   let buttonList = []
    //   nodeIds.forEach(item => (buttonList = [...buttonList, ...this.$refs.processViewer.getButtonList(item)]))
    //   const codeList = []
    //   const xmlButtonList = []
    //   buttonList.forEach(item => {
    //     if (codeList.indexOf(item.code) === -1) {
    //       codeList.push(item.code)
    //       xmlButtonList.push(item)
    //     }
    //   })
    //   this.xmlButtonList = [...xmlButtonList]
    //
    //   this.xmlButtonList &&
    //     this.xmlButtonList.forEach(item => {
    //       if (!item.isButton && item.code !== 'enclosure') {
    //         //判断是否是顶部按钮
    //         if (item.code === 'remove_sign') {
    //           //判断是否是能减签
    //           if (this.workflowInfo.isSignOwner && this.workflowInfo.isSigned) {
    //             this.topBtnArray.push({
    //               ...item,
    //               name: item.nickname || item.value,
    //               expression: item.code
    //             })
    //           }
    //         } else {
    //           this.topBtnArray.push({
    //             ...item,
    //             name: item.nickname || item.value,
    //             expression: item.code
    //           })
    //         }
    //       }
    //     })
    //   if (this.workflowInfo.btnList && this.workflowInfo.btnList.length) {
    //     this.topBtnArray = this.topBtnArray.filter(item => item.code != 'reject')
    //   }
    // },
    /**
     * @description 从initXML接口中返回的processNodeConfig获取所有的节点配置的按钮，
     *  当前用户处理过的节点按钮，同时兼容老数据
     * @returns {Array}
     */
    getButtonList() {
      const { processNodeConfig, isStartNode } = this.curProcessInstance
      // 流程处于发起节点则无视node.status都返回
      const nodeIds = this.historyTaskList
        .filter(i => (i.status === '已处理' || isStartNode) && i.userId == this.$store.getters.userId)
        .map(k => k.nodeId)

      const nodeList = processNodeConfig?.nodeList || []
      const allButtons = []
      nodeIds.forEach(nodeId => {
        const targetNode = nodeList.find(node => node.id === nodeId)
        if (targetNode && Object.hasOwnProperty.call(targetNode, 'operationList')) {
          const curBtns = targetNode.operationList || []
          allButtons.push(...curBtns)
        } else {
          // 兼容老数据
          const curBtns = this.$refs.processViewer.getButtonList(nodeId)
          allButtons.push(...curBtns)
        }
      })
      return allButtons
    },
    getXmlButtn() {
      const buttonList = this.getButtonList()
      if (!buttonList?.length) {
        return
      }
      const xmlButtonList = []
      const codeList = [] // 去重
      buttonList.forEach(item => {
        if (codeList.indexOf(item.code) === -1) {
          codeList.push(item.code)
          xmlButtonList.push(item)
        }
      })

      this.topBtnArray = []
      this.xmlButtonList = [...xmlButtonList]
      this.xmlButtonList &&
        this.xmlButtonList.forEach(item => {
          if (item.code === 'enclosure') {
            //附件按钮单独处理
            this.needFile = true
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
      if (this.$route.query.type === 'start') {
        // 拼接“重新发起”按钮
        this.topBtnArray.unshift({
          $type: 'flowable:formOperation',
          code: 'again',
          expression: 'again',
          name: '重新发起',
          value: '重新发起'
        })
      }
      this.filterCurentUserRejctBtn()
    },
    // 当前用户的取回按钮
    // 已办取回：接口返回处理人lastAssignee跟当前查看人是否一个，并且上一个节点lastNodeId有取回按钮
    filterCurentUserRejctBtn() {
      const REJECT_BTN_CODE = 'reject'
      const userId = this.$store.getters.userId
      const topBtnArray = this.topBtnArray
      const { lastAssignee, lastNodeId } = this.curProcessInstance
      let shouldReject = false
      if (lastAssignee && lastNodeId && lastAssignee == userId) {
        const lastNodeBtns = this.getLastNodeBtns(lastNodeId)
        shouldReject = lastNodeBtns?.some(i => i.code === REJECT_BTN_CODE)
      }

      // 如果不能够有取回按钮，就将取回按钮过滤
      if (!shouldReject) {
        this.topBtnArray = topBtnArray.filter(i => i.code !== REJECT_BTN_CODE)
      }
    },
    // 获取节点按钮
    getLastNodeBtns(nodeId) {
      const { processNodeConfig } = this.curProcessInstance
      const nodeList = processNodeConfig?.nodeList || []
      const allButtons = []
      // 先看接口是否返回对应nodeConfig
      const nodeConfig = nodeList.find(it => it.id === nodeId)
      // 有对应的nodeConfig则获取按钮,无则从流程图中的XML中获取
      if (nodeConfig && Object.hasOwnProperty.call(nodeConfig, 'operationList')) {
        const operationList = nodeConfig.operationList
        allButtons.push(...operationList)
      } else {
        const btns = this.$refs.processViewer.getButtonList(nodeId)
        allButtons.push(...btns)
      }
      return allButtons
    },
    //TODO 获取实例表单数据
    getFormData() {
      const json = {
        entityId: this.workflowInfo.formDataId,
        formCode: this.saveModel.formCode,
        formVersion: this.saveModel.formVersion,
        sysId: this.saveModel.sysId
      }
      this.$commonGet('form-design', 'getFormData', json).then(res => {
        console.log('res = ', res)
        if (res && res.result) {
          this.handleEmailComp(res.result)
          this.saveModel.formParam = res.result
          //判断数据是否是数组，是否需要处理
          this.$nextTick(() => {
            this.$refs.trFormBuilderRef.setFormData(res.result)
            this.$refs.trFormBuilderRef.disableForm()
          })
        }
      })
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
        }
      })
    },
    //获取实例详情
    fetchProcessTemplateById(query) {
      this.$commonGet('workflow-instance', 'getByKey', query).then(async res => {
        if (res && res.result) {
          this.formBuildExtendData.nodeInfo.businessId = res.result.id
          this.saveModel = { ...res.result }
          //流程结束或作废
          this.onlyPrint = this.saveModel.processInstanceState === 'finish' || this.saveModel.processInstanceState === 'cancel'
          this.operateParams = {
            businessKey: this.saveModel.businessKey,
            processKey: this.saveModel.processId,
            userId: this.$store.getters.userId,
            mode: 'view'
          }
          this.processRecordById()
          await this.getxml()
          //获取xml
        } else {
          this.$message.warning('该流程已被删除')
        }
      })
    },
    getxml() {
      this.$commonGet('workflow-instance', 'initTaskAndXml', this.operateParams).then(async res => {
        if (res && res.result) {
          const processInfo = res.result
          // 赋值是否开始节点
          this.isStartNode = res.result.isStartNode
          this.curProcessInstance = processInfo
          this.xml = processInfo.flowXml
          this.workflowInfo = res.result.init || {}
          const historyTaskList = res.result.historyTaskList
          if (historyTaskList && historyTaskList.length) {
            const lastTask = historyTaskList[historyTaskList.length - 1]
            this.formBuildExtendData.nodeInfo.flowNodeId = lastTask.nodeId
            this.formBuildExtendData.nodeInfo.flowNodeName = lastTask.nodeName
          }
          //后端给的数据是多条的 相同的id拼接成一条 显示多个人名
          // this.newArr = [] //存新数组
          // const arr = []
          // const nodeIdList = []
          // processInfo.historyTaskList.forEach(item => {
          //   const index = arr.indexOf(item.nodeId)
          //   if (index > -1 && index === arr.length - 1) {
          //     nodeIdList[index].userName = nodeIdList[index].userName + ',' + item.userName
          //   } else {
          //     arr.push(item.nodeId)
          //     nodeIdList.push(item)
          //   }
          // })
          // this.newArr = [...nodeIdList]
          this.currentTask = processInfo.historyTaskList
            ? processInfo.historyTaskList.findLast(item => item.nodeId === processInfo.currentTask?.nodeId)
            : {}

          this.historyTaskList = processInfo.historyTaskList
          this.getFileDetail()
          this.otherList = processInfo.otherList
          this.btnList = processInfo?.init?.btnList ? [...processInfo?.init.btnList] || [] : []
          if (this.currentTask && this.currentTask.nodeId) {
            await this.getNodeFormConfig()
          }

          // 获取表单内容
          if (this.saveModel.formCode) {
            this.fetchFormDetail(this.saveModel)
          }
          // 获取催办信息
          this.getUrgeSuperInfo()
        }
      })
    },
    getUrgeSuperInfo() {
      const { businessKey, processKey } = this.workflowInfo
      const { nodeName } = this.currentTask
      // 收集当前节点待处理的人员的userId
      const curTasks = this.historyTaskList.filter(h => h.status === '处理中' || h.status === '待处理')
      const userIdList = curTasks.map(c => c.userId)
      const userName = curTasks.map(c => c.userName).join(',')
      if (businessKey && processKey && nodeName && userName && userIdList?.length) {
        this.urgeSuperInfo = {
          processTitle: this.saveModel.processInstanceTitle,
          userId: this.$store.getters.userId,
          sysName: '',
          nodeName,
          userName,
          businessKey,
          processKey,
          userIdList // 接收人列表
        }
      }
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
    fetchFormDetail({ formCode, formVersion, sysId }) {
      this.$commonGet('form-design', 'getFormColumnsInfo', { sysId, formCode, formVersion, fullConfig: true })
        .then(resp => {
          if (resp && resp.result) {
            const { formConfig = '{}', printTemplates = [] } = resp.result

            this.pageSchema = JSON.parse(formConfig)
            this.printTemplates = printTemplates
            console.log('this.pageSchema', this.pageSchema)
            this.getFormData()
          }
        })
        .catch(console.log)
    },
    /**
     *@description 处理邮件组件，该组件没有值的时候就藏起来
     */
    handleEmailComp(data) {
      const formData = data
      const emailComp = this.pageSchema.schemas[0].children.find(i => i.type === 'associated-info') || {}
      const { fieldCode, fieldName } = emailComp
      // 有邮件组件，但是没有值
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
    //获取表单字段可编写状态
    getNodeFormConfig(data) {
      const params = {
        processKey: this.workflowInfo.processKey,
        businessKey: this.workflowInfo.businessKey,
        nodeId: this.currentTask && this.currentTask.nodeId
      }
      this.$commonGet('workflow', 'getNodeFormConfig', params).then(res => {
        console.log(res)
        this.fieldData = res.result
      })
    },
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
    setFormField(data) {
      if (!data) {
        this.$refs.trFormBuilderRef.disableForm()
      } else {
        this.$refs.trFormBuilderRef.workflowFieldControl(data.formConfig.fieldList)
      }
    },
    pushProcess(val) {
      this.activeName = 'first'
      this.operateParams.processKey = val.processId
      this.operateParams.businessKey = val.businessKey

      const params = {
        processKey: val.processId,
        businessKey: val.businessKey,
        entityId: this.workflowInfo.formDataId
      }
      this.fetchProcessTemplateById(params)
    },
    //其他处理
    operation(data) {
      const json = {
        ...data,
        processKey: this.workflowInfo.processKey,
        userId: this.$store.getters.userId,
        businessKey: this.workflowInfo.businessKey
      }

      this.$commonPost('workflow-instance', 'taskOperation', json).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this._saveBack()
        } else {
          this.$message.error(res.message)
        }
      })
    },
    //通过不通过处理
    submit(data) {
      const formData = this.$refs['trFormBuilderRef'].getFormData()
      const params = {
        ...data,
        formData,
        businessKey: this.workflowInfo.businessKey,
        processKey: this.workflowInfo.processKey,
        btnList: this.workflowInfo.btnList,
        userId: this.$store.getters.userId,
        taskId: this.workflowInfo.taskId,
        sendTodoFlag: true // 发送待办
      }
      // 下个节点是会签的处理
      if (data.assigneeList && params.btnList && params.btnList.length > 0) {
        params.btnList[0].params = {
          assigneeList: data.assigneeList
        }
      }

      this.$commonPut('workflow-instance', 'complete', params)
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
    cancel() {
      if (this.$route.query.enterFrom === 'pcim') {
        this.$router.push('/collaborative-approval/flow-start')
      } else {
        this.$router.go(-1)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.page-wrapper {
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

.container {
  position: relative;
  padding: 5px;
  overflow-x: hidden;
  height: 100%;
  display: flex;
  .print-btn {
    font-weight: bold;
    padding: 0;
    position: absolute;
    top: 0px;
    right: 0;
  }
  .left-form {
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
    height: calc(100% - 55px);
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
}
.line {
  height: 10px;
  background-color: #f1f1f1;
}
</style>
