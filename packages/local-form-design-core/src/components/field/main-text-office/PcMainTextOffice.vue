<template>
  <div>
    <!-- 文件展示 -->
    <div v-if="uploadFiles.length" class="file__container">
      <span class="file--name">
        <el-link type="primary" @click.native="handleOpen(uploadFiles[0])">{{ uploadFiles[0].fileName }}</el-link>
      </span>
      <span class="file--ops">
        <i v-if="!fieldDisabled" class="el-icon-edit" @click="handleEdit(uploadFiles[0])"></i>
        <i v-if="!fieldDisabled" class="el-icon-download" @click="handleDownLoad(uploadFiles[0])"></i>
        <!-- 文档创建才能够删除-->
        <i v-if="isFileCreateBy && !fieldDisabled" class="el-icon-delete" @click="handleRemove(uploadFiles[0])"></i>
      </span>
    </div>
    <el-button v-else type="primary" :disabled="fieldDisabled" @click="handleCreateInit">在线创建</el-button>
    <!-- 文件预览 -->
    <my-office-dialog
      ref="MyOfficeDialogRef"
      :file-type="getFileType"
      :accept="getAccept"
      :doc-extend-data="docExtendData"
      :has-set-red="hasSetRed"
      :has-clear-draft="hasClearDraft"
      :main-text-templates="getMainTextTemplates"
      :set-of-red-templates="getSetOfRedTemplates"
      :field-disabled="fieldDisabled"
      @update-doc="handleUpdateDoc"
    ></my-office-dialog>
  </div>
</template>
<script>
import { trRequestPost, trRequestGet } from '@jxcc/tr-plugin-request'
import commonFileApi from '../../../apis/oa-file'
import uploaderMixins from '../uploader-mixins'
// 定义了props: schema,disabled,和 data:fieldDisabled
import globalMixins from '../field-global-mixins'
import MyOfficeDialog from './MyOfficeDialog.vue'
import oaFile from '../../../apis/oa-file'
export default {
  name: 'PcMainTextOffice',
  components: { MyOfficeDialog },
  mixins: [uploaderMixins, globalMixins],
  inject: ['designer', 'pageSchema', 'builderExtendData'],
  props: {
    value: {
      type: [Array],
      default: () => [],
      require: true
    }
  },
  data() {
    return {
      loading: false,
      docExtendData: {
        nodeInfo: '',
        fileInfo: '',
        btns: ''
      }
    }
  },
  computed: {
    // 获取文件类型，要么是word或excel文件
    getFileType() {
      return this.schema?.componentProps?.accept || 'word'
    },
    getAccept() {
      const fileType = this.schema?.componentProps?.accept || 'word'
      return fileType === 'word' ? '.doc,.docx' : '.xls,.xlsx'
    },
    // 正文模板
    getMainTextTemplates() {
      return this.schema.mainTextTemplates || []
    },
    // 套红模板
    getSetOfRedTemplates() {
      return this.schema.setOfRedTemplates || []
    },
    hasSetRed() {
      if (this.builderExtendData && this.builderExtendData.btns) {
        return this.builderExtendData.btns.findIndex(i => i.code === 'set_red') > -1
      }
      return false
    },
    hasClearDraft() {
      if (this.builderExtendData && this.builderExtendData.btns) {
        return this.builderExtendData.btns.findIndex(i => i.code === 'clear_draft') > -1
      }
      return false
    },
    // 判断当前用户是否为文档的创建人,如何确保这个是最新的文件
    isFileCreateBy() {
      if (this.uploadFiles && this.uploadFiles.length) {
        return this.uploadFiles[0].createBy === this.$store?.state?.user?.sysuser?.id
      }
      return false
    },
    uploadFiles: {
      get() {
        return this.value ?? []
      },
      set(val) {
        this.$emit('input', val)
      }
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val && val.length) {
          this.$set(this.docExtendData, 'fileInfo', {
            ...val[0]
          })
        }
      },
      immediate: true
    },
    'builderExtendData.nodeInfo': {
      handler(val) {
        if (val) {
          this.$set(this.docExtendData, 'nodeInfo', {
            ...val
          })
        }
      },
      deep: true,
      immediate: true
    },
    uploadFiles: {
      handler(val) {
        if (val) {
          this.$eventBus.$emit('update-flow-doc', val[0])
        }
      },
      deep: true
    }
  },
  methods: {
    beforeRemove(file, fileList) {
      // 防止beforeUploadc触发该方法
      if (file && file.status === 'success') {
        return this.$confirm(`确定移除 ${file.name}？`)
      }
    },
    /**
     * @description 编辑文件
     * */
    async handleEdit(file) {
      let fileId = file.id
      // // 工作流微是新建的时候直接去当前的file的Id即
      const businessId = this.docExtendData.nodeInfo.businessId
      if (businessId) {
        fileId = await this.fetchCurrenOaFileId()

        if (!fileId) {
          this.$message.info('文件尚未初始化或保存，无法操作')
          return
        }
      }
      // 获取当前节点的文件
      const docConfig = await this.fetchDocConfig(fileId, 'edit')
      if (docConfig) {
        // 非文档创建人，开启跟踪变化
        if (!this.isFileCreateBy) {
          this.openTrackChange(docConfig)
        }
        this.$refs.MyOfficeDialogRef.show({ ...docConfig, lastedFileId: fileId }, file.fileName)
      }
    },
    /**
     * @description 开启文档的跟踪变化,没有清稿权限的，增加group
     */
    openTrackChange(docConfig) {
      docConfig.config.editorConfig.customization.trackChanges = true
      // 没有清稿权限的，增加group
      if (!this.hasClearDraft) {
        docConfig.config.document.permissions.reviewGroups = ['Group1']
      }
    },
    /**
     * @description 获取当前节点操作的文件
     */
    async fetchCurrenOaFileId() {
      const resp = await trRequestPost(oaFile.postCurrentOaFile, {
        businessId: this.docExtendData.nodeInfo.businessId,
        flowNodeId: this.docExtendData.nodeInfo.flowNodeId
      }).catch(console.log)
      if (resp && resp.result) {
        return resp.result.id
      }
    },
    async removeFile(id) {
      return trRequestPost(commonFileApi.removeFile, { id }).catch(console.log)
    },
    /**
     * @description 删除文件
     * 1. 删除流程关联
     * 2. 删除表单formData内容
     * */
    async handleRemove(file) {
      this.$confirm('确认删除该文件么？删除后将无法恢复！')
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
          this.uploadFiles = []
          this.$eventBus.$emit('remove-maintext')
        })
        .catch(() => {
          this.$message.info('取消操作！')
        })
    },
    /**
     * @description 下载文件
     * */
    async handleDownLoad(file) {
      const businessId = this.docExtendData.nodeInfo.businessId
      let lastedFileInfo = null
      if (businessId) {
        lastedFileInfo = await this.fetchLastedFileInfoByBusinessId(businessId)
      } else {
        lastedFileInfo = await this.fetchLastedFileInfoById(file.id)
      }
      const filePath = lastedFileInfo.filePath ?? null
      if (!filePath) {
        this.$message.error('获取文件路径失败！')
        return
      }
      trRequestPost(
        commonFileApi.postDownloadFile,
        { file: filePath },
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, responseType: 'arraybuffer' }
      )
        .then(res => {
          if (res && res.data) {
            const blob = new Blob([res.data], { type: 'application/octet-stream' })
            const blobUrl = window.URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.style.display = 'none'
            a.download = file.name
            a.href = blobUrl
            a.click()
          }
        })
        .catch(err => {
          console.log('handleDownLoad = ', err)
        })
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
    /**
     * @description 查看文件
     */
    async handleOpen(file) {
      const businessId = this.docExtendData.nodeInfo.businessId
      let fileId = file.id
      // 工作流微是新建的时候直接去当前的file的Id即
      if (businessId) {
        fileId = await this.fetchPreViewDocId()
      }

      const docConfig = await this.fetchDocConfig(fileId, 'view')
      this.openViewChanges(docConfig)
      this.$refs.MyOfficeDialogRef.show({ ...docConfig, lastedFileId: fileId }, file.fileName, 'view')
    },
    openViewChanges(docConfig) {
      docConfig.config.editorConfig.customization.review = { reviewDisplay: 'markup' }
      docConfig.config.editorConfig.customization.showReviewChanges = true
    },
    /**
     *@description 获取当前节点的最新文件的ID
     */
    async fetchPreViewDocId() {
      const businessId = this.builderExtendData?.nodeInfo?.businessId ?? 0
      const resp = await trRequestGet(oaFile.getPreviewOaFile, {
        businessId
      }).catch(console.log)
      if (resp && resp.result) {
        return resp.result.id
      }
    },
    /**
     * @description 获取文档配置
     */
    async fetchDocConfig(id, mode) {
      const resp = await trRequestGet(oaFile.getOperateFile, {
        fileId: id,
        mode,
        type: 'desktop'
      }).catch(console.log)
      if (resp && resp.result) {
        return resp.result
      }
    },
    // 文件初始化
    async handleCreateInit() {
      const fileType = this.getFileType === 'word' ? '.docx' : '.xlsx'
      const filePreName = `正文-${new Date().toDateString()}`
      // 初始化文件
      const fileName = filePreName + fileType

      if (!this.builderExtendData || !this?.builderExtendData?.nodeInfo) {
        this.$message.warning('缺少流程信息！正文内容将无法与工作流绑定！')
      }

      let params = { fileName, fileType }
      if (this.builderExtendData && this.builderExtendData.nodeInfo) {
        params = {
          ...params,
          ...this.builderExtendData.nodeInfo
        }
      }

      const businessId = this.docExtendData.nodeInfo.businessId
      if (businessId) {
        params.businessId = businessId
      }
      const allowCoEdit = this.schema.allowCoEdit
      if (allowCoEdit) {
        params.allowCoEdit = allowCoEdit
      }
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
      this.$refs.MyOfficeDialogRef.show({ ...officeConfig, lastedFileId: fileInfo.id }, fileName)
    },
    // 处理文档更新
    handleUpdateDoc(doc) {
      this.uploadFiles = [
        {
          ...doc,
          name: doc.fileName,
          url: doc.filePath
        }
      ]
    }
  }
}
</script>

<style scoped lang="scss">
.file__container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-left: 0;
  .file--name {
    flex: 1;
  }
  .file--ops {
    flex: 2.5;
    i {
      font-weight: bold;
      padding: 0.5em;
    }
  }
}
</style>
./index.vue
