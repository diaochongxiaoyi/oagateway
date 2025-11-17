/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2025-05-07 10:32:14
 */
/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2025-04-23 16:38:59
 */
import { trRequestPost, trRequestGet } from '@jxcc/tr-plugin-request'
import oaFile from '../apis/oa-file'
import wpsFile from '../apis/wps-file'
import sealFile from '../apis/seal-file'
export default {
  data() {
    return {
      // 电子签名组件相关属性
      personalSignSchema: {},
      // 正文组件相关属性
      mainTextSchema: {},
      docExtendData: {},
      fieldDisabled: false,
      signDialogVisible: false,
      tempDocInfo: {}
    }
  },
  computed: {
    // 获取文件类型，要么是word或excel文件
    getFileType() {
      return this.mainTextSchema?.componentProps?.accept || 'word'
    },
    getAccept() {
      const fileType = this.mainTextSchema?.componentProps?.accept || 'word'
      return fileType === 'word' ? '.doc,.docx' : '.xls,.xlsx'
    },
    hasSetRed() {
      if (this.formBuildExtendData && this.formBuildExtendData.btns) {
        return this.formBuildExtendData.btns.findIndex(i => i.code === 'set_red') > -1
      }
      return false
    },
    hasClearDraft() {
      if (this.formBuildExtendData && this.formBuildExtendData.btns) {
        return this.formBuildExtendData.btns.findIndex(i => i.code === 'clear_draft') > -1
      }
      return false
    }
  },
  watch: {
    'formBuildExtendData.nodeInfo': {
      handler(val) {
        if (val) {
          this.$set(this.docExtendData, 'nodeInfo', {
            ...val
          })
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    // 保存个人签名
    savePersonalSign(signInfo) {
      signInfo.imageInfo = 'data:image/png;base64,' + signInfo.imageData
      delete signInfo.imageData
      const jsonString = JSON.stringify([signInfo])
      this.$refs.trFormBuilderRef.setFieldValue(this.personalSignSchema.fieldCode, jsonString)
    },
    // 判断当前用户是否为文档的创建人,如何确保这个是最新的文件
    isFileCreateBy(file) {
      if (file) {
        return String(file.createBy) === String(this.$store.getters.userId)
      }
      return false
    },
    async saveSignFile() {
      // 获取签章前的文件
      const originFile = this.$refs.trFormBuilderRef?.getFieldValue(this.mainTextSchema.fieldCode)[0]
      const signedFile = this.$refs['signFile'].signedFile
      // 继承原文件一些属性
      signedFile.createBy = originFile.createBy
      this.$refs.trFormBuilderRef.setFieldValue(this.mainTextSchema.fieldCode, [signedFile])
      const businessId = this.docExtendData.nodeInfo.businessId
      // 存在businessId更新后就同步保存
      if (businessId) {
        const flowNodeId = this.docExtendData.nodeInfo.flowNodeId
        const param = {
          ...signedFile,
          businessId,
          flowNodeId
        }
        trRequestPost(sealFile.saveSealOaFile, param).catch(console.log)
      }
      this.signDialogVisible = false
    },
    async handleTransToPdf(file) {
      const originFile = this.$refs.trFormBuilderRef?.getFieldValue(this.mainTextSchema.fieldCode)[0]
      const businessId = this.docExtendData.nodeInfo.businessId
      if (businessId) {
        file.id = await this.fetchCurrenOaFileId()
      }
      const resp = await trRequestPost(wpsFile.toPdf, {
        id: file.id
      })
      if (resp.code === 200 && resp.result) {
        const pdfFile = resp.result
        // 继承原文件一些属性
        pdfFile.createBy = originFile.createBy
        this.$refs.trFormBuilderRef.setFieldValue(this.mainTextSchema.fieldCode, [pdfFile])
        this.saveFormMainTextSchema()
      }
    },
    async saveFormMainTextSchema() {
      const mainTextSchemaCode = this.mainTextSchema.fieldCode
      const data = {}
      data[mainTextSchemaCode] = this.$refs.trFormBuilderRef?.getFieldValue(this.mainTextSchema.fieldCode)
      data.id = this.formDataFirst.id
      const params = {
        data,
        entityId: this.workflowInfo.formDataId,
        formCode: this.saveModel.formCode,
        formVersion: this.saveModel.formVersion,
        sysId: this.saveModel.sysId
      }
      this.$commonPost('form-design', 'update', params)
    },
    async handleMainTextSignature(file) {
      if (['.doc', '.ofd', '.docx', '.pdf'].includes(file.fileType)) {
        // 先获取最新的签章文件
        const businessId = this.docExtendData.nodeInfo.businessId
        if (businessId) {
          file.id = await this.fetchCurrenOaFileId()
          const resp = await trRequestPost(sealFile.getSealPreviewFile, {
            fileId: file.id,
            sealResultFileType: 'pdf'
          })
          if (resp && resp.result) {
            this.signFileObject = resp.result
            this.signDialogVisible = true
          }
        } else {
          if (file.id) {
            const resp = await trRequestPost(sealFile.getSealPreviewFile, {
              fileId: file.id,
              sealResultFileType: 'pdf'
            })
            if (resp && resp.result) {
              this.signFileObject = resp.result
              this.signDialogVisible = true
            }
          } else {
            this.signFileObject = file
            this.signDialogVisible = true
          }
        }
      } else {
        this.$message.warning(file.fileType + '文件不支持签章')
      }
    },
    /**
     * @description 根据businessId获取最新的文件信息
     * @param {string}
     */
    async fetchLastedFileInfoByBusinessId(businessId) {
      const resp = await trRequestGet(oaFile.getPreviewOaFile, {
        businessId
      }).catch(console.log)
      if (resp && resp.result) {
        return resp.result
      }
    },
    /**
     * @description 根据文件id获取最新的文件信息
     */
    async fetchLastedFileInfoById(id) {
      const resp = await trRequestGet(oaFile.getLastedFileById, {
        id
      }).catch(console.log)
      if (resp && resp.result) {
        return resp.result
      }
    },
    async removeFile(id) {
      return trRequestPost(oaFile.removeFile, { id }).catch(console.log)
    },
    /**
     * @description 查看文件
     */
    async handleMainTextOpen(file) {
      const businessId = this.docExtendData.nodeInfo.businessId
      let fileId = file.id
      // 工作流是新建的时候直接去当前的file的Id即
      if (businessId && !file.fileType.includes('pdf')) {
        fileId = await this.fetchPreViewDocId()
      }
      if (this.documentType === 'wps') {
        if (file.fileType.includes('pdf')) {
          const fileId = await this.fetchCurrenOaFileId()
          const resp = await trRequestGet(wpsFile.getPreviewLink, {
            fileId: fileId
          })
          const previewLink = resp.result.origin
          this.$refs['wps-office-dialog'].show({ url: previewLink, lastedFileId: fileId }, file.fileName, 'view')
        } else {
          const resp = await trRequestGet(wpsFile.getPreviewLink, {
            fileId: fileId
          })
          const previewLink = resp.result.origin
          this.$refs['wps-office-dialog'].show({ url: previewLink, lastedFileId: fileId }, file.fileName, 'view')
        }
      } else {
        const docConfig = await this.fetchDocConfig(fileId, 'view')
        this.openViewChanges(docConfig)
        this.$refs['only-office-dialog'].show({ ...docConfig, lastedFileId: fileId }, file.fileName, 'view')
      }
    },
    /**
     *@description 获取当前节点的最新文件的ID
     */
    async fetchPreViewDocId() {
      const businessId = this.formBuildExtendData?.nodeInfo?.businessId ?? 0
      const resp = await trRequestGet(oaFile.getPreviewOaFile, {
        businessId
      }).catch(console.log)
      if (resp && resp.result) {
        return resp.result.id
      }
    },
    openViewChanges(docConfig) {
      docConfig.config.editorConfig.customization.review = { reviewDisplay: 'markup' }
      docConfig.config.editorConfig.customization.showReviewChanges = true
    },
    /**
     * @description 删除文件
     * 1. 删除流程关联
     * 2. 删除表单formData内容
     * */
    async handleMainTextRemove(file) {
      this.$confirm('确认删除该文件么？')
        .then(async () => {
          let fileId = file.id
          // // 工作流微是新建的时候直接去当前的file的Id即
          const businessId = this.docExtendData.nodeInfo.businessId
          if (businessId) {
            fileId = await this.fetchCurrenOaFileId()
          }
          if (fileId) {
            await this.removeFile(fileId)
          }
          // 删除表单中显示
          this.$refs.trFormBuilderRef.setFieldValue(this.mainTextSchema.fieldCode, [])
        })
        .catch(() => {
          this.$message.info('取消操作！')
        })
    },
    /**
     * @description 下载文件
     * */
    async handleMainTextDownLoad(file) {
      const businessId = this.docExtendData.nodeInfo.businessId
      let lastedFileInfo = null
      if (businessId) {
        lastedFileInfo = await this.fetchLastedFileInfoByBusinessId(businessId)
      } else {
        lastedFileInfo = await this.fetchLastedFileInfoById(file.id)
      }
      const filePath = lastedFileInfo.filePath ?? null
      debugger
      if (!filePath) {
        this.$message.error('获取文件路径失败！')
        return
      }
      trRequestPost(
        oaFile.postDownloadFile,
        { file: filePath },
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, responseType: 'arraybuffer' }
      )
        .then(res => {
          if (res && res.data) {
            const blob = new Blob([res.data], { type: 'application/octet-stream' })
            const blobUrl = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.style.display = 'none'
            a.download = file.fileName
            a.href = blobUrl
            a.click()
          }
        })
        .catch(err => {
          console.log('handleDownLoad = ', err)
        })
    },
    // 反写文件至表单
    handleUpdateDoc(file) {
      this.tempDocInfo = file
      this.$refs.trFormBuilderRef.setFieldValue(this.mainTextSchema.fieldCode, [file])
    },
    async fetchCurrenOaFileId() {
      const allowCoEdit = this.mainTextSchema.allowCoEdit
      const params = {
        businessId: this.docExtendData.nodeInfo.businessId,
        flowNodeId: this.docExtendData.nodeInfo.flowNodeId
      }
      if (allowCoEdit) {
        params.allowCoEdit = allowCoEdit
      }
      const resp = await trRequestPost(oaFile.postCurrentOaFile, params)
      if (resp && resp.result) {
        return resp.result.id
      } else {
        return 'err'
      }
    },
    async handleEdit(file) {
      let fileId = file.id
      // 工作流微是新建的时候直接去当前的file的Id即
      const businessId = this.docExtendData.nodeInfo.businessId
      if (businessId) {
        fileId = await this.fetchCurrenOaFileId()
        if (fileId === 'err') {
          return
        }
        if (!fileId) {
          this.$message.info('文件尚未初始化或保存，无法操作')
          return
        }
      }
      const allowCoEdit = this.mainTextSchema.allowCoEdit
      const params = {
        fileId: fileId
      }
      if (allowCoEdit) {
        params.allowCoEdit = allowCoEdit
      }
      if (this.documentType === 'wps') {
        //获取编辑链接
        const resp = await trRequestGet(wpsFile.getOperateFile, params)
        const editLink = resp.result.editLink
        const isCreateBy = this.isFileCreateBy(file)
        debugger
        // 非文档创建人，开启修订模式
        if (!isCreateBy && file.wpsFileVersion !== 1) {
          this.$refs['wps-office-dialog'].show({ url: editLink, lastedFileId: fileId }, file.fileName)
        } else {
          this.$refs['wps-office-dialog'].show({ url: editLink, lastedFileId: fileId, trackRevisions: false }, file.fileName)
        }
      } else {
        // 获取当前节点的文件
        const docConfig = await this.fetchDocConfig(fileId, 'edit')
        if (docConfig) {
          // 非文档创建人，开启跟踪变化
          if (!this.isFileCreateBy(file)) {
            this.openTrackChange(docConfig)
          }
          this.$refs['only-office-dialog'].show({ ...docConfig, lastedFileId: fileId }, file.fileName)
        }
      }
    },
    // 文件初始化
    async handleCreateInit() {
      const fileType = this.getFileType === 'word' ? '.docx' : '.xlsx'
      const filePreName = this.getFileType === 'word' ? '新建文档' : '新建表格'
      // 初始化文件
      const fileName = filePreName + fileType

      if (!this.formBuildExtendData || !this?.formBuildExtendData?.nodeInfo) {
        this.$message.warning('提示：文件初始化失败，请在流程中使用！')
        return
      }

      let params = { fileName, fileType }
      if (this.formBuildExtendData && this.formBuildExtendData.nodeInfo) {
        params = {
          ...params,
          ...this.formBuildExtendData.nodeInfo
        }
      }

      const businessId = this.docExtendData.nodeInfo.businessId
      if (businessId) {
        params.businessId = businessId
      }
      const allowCoEdit = this.mainTextSchema.allowCoEdit
      if (allowCoEdit) {
        params.allowCoEdit = allowCoEdit
      }
      // 初始化文件,判断全局文件类型
      if (this.documentType === 'wps') {
        const fileInfoResp = await trRequestPost(wpsFile.initFile, params).catch(console.log)
        const fileInfo = fileInfoResp && fileInfoResp.result
        this.$set(this.docExtendData, 'fileInfo', {
          ...fileInfo
        })
        this.tempDocInfo = fileInfo
        this.$refs['wps-office-dialog'].show({ url: fileInfo.editLink, lastedFileId: fileInfo.id, trackRevisions: false }, fileName)
      } else {
        // 初始化文件
        const fileInfoResp = await trRequestPost(oaFile.initFile, params).catch(console.log)
        const fileInfo = fileInfoResp && fileInfoResp.result
        // 获取当前最新操作文件
        const officeConfigResp = await trRequestGet(oaFile.getOperateFile, {
          fileId: fileInfo.id,
          mode: 'edit',
          type: 'desktop'
        }).catch(console.log)
        const officeConfig = officeConfigResp && officeConfigResp.result
        this.$set(this.docExtendData, 'fileInfo', {
          ...fileInfo
        })
        this.tempDocInfo = fileInfo
        this.$refs['only-office-dialog'].show({ ...officeConfig, lastedFileId: fileInfo.id }, fileName)
      }
    }
  }
}
