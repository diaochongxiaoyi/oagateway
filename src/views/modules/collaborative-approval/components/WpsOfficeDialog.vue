<template>
  <el-dialog
    v-if="visible"
    class="abow_dialog"
    :title="dialogTitle"
    :visible.sync="visible"
    :fullscreen="isFullScreen"
    :append-to-body="true"
    top="0"
    @close="close"
  >
    <div class="container">
      <div class="title">
        <tr-block-form :disabled="mode === 'view' || fieldDisabled" :data="formData" :form-items="formItems"></tr-block-form>
      </div>
      <div class="btn_wrapper">
        <div class="left__btns">
          <el-button v-if="!isDisabled()" type="primary" class="import_btn" @click.native="handleImport">导入</el-button>
          <el-dropdown v-if="!isDisabled()" @command="handleMainTextTemplateSelect">
            <el-button type="primary">模板</el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="(t, i) in mainTextTemplates" :key="t.fileUri" :command="i"> {{ t.fileName }}</el-dropdown-item>
              <el-dropdown-item v-if="!mainTextTemplates.length" disabled>暂无模板</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
        <div class="right_btns">
          <!-- 套红功能设置 -->
          <el-dropdown v-if="hasSetRed && !isViewMode()" @command="handleSetRed">
            <span class="el-dropdown-link"> 套红<i class="el-icon-arrow-down el-icon--right"></i> </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="(t, i) in setOfRedTemplates" :key="t.fileUri" :command="i"
                ><div class="set-red-item">
                  {{ t.fileName }}
                </div></el-dropdown-item
              >
              <el-dropdown-item v-if="!setOfRedTemplates.length" disabled>暂无套红模板</el-dropdown-item>
              <!-- 必须要有套红模板才展示 -->
              <el-dropdown-item v-if="setOfRedTemplates.length" command="clear_red">
                <div class="set-red-item center-btn">
                  <el-button type="primary" @click.native.stop="handleClearRed">取消套红</el-button>
                </div>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <!-- 清稿功能设置 -->
          <el-button v-if="hasClearDraft && !isViewMode()" type="text" @click.native="handleClearDraft">清稿</el-button>
          <el-dropdown @command="handleSwitchVersion">
            <span class="el-dropdown-link"> 版本<i class="el-icon-arrow-down el-icon--right"></i> </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="(t, i) in fileHistoryList" :key="t.fileUri" :command="i">
                <ul class="file__history__list">
                  <li>
                    版本号：{{ t.fileVersion }} <span v-if="i === curFileVersionIndex" style="color: green; padding: 0.2em">(当前)</span>
                  </li>
                  <li>{{ t.updateTime }}</li>
                  <li>操作人：{{ t.updateName || '暂无' }}</li>
                </ul>
              </el-dropdown-item>
              <el-dropdown-item v-if="!fileHistoryList.length" disabled>暂无版本</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <span class="user" @click="toggleFullScreen">
            <el-tooltip class="item" effect="dark" :content="isFullScreen ? '退出全屏' : '全屏'" placement="bottom">
              <i
                :class="isFullScreen ? 'el-icon-aim' : 'el-icon-full-screen'"
                style="width: 1.6rem; height: 1.6rem; vertical-align: middle; margin-right: 0.6rem; font-size: 1.5rem"
              ></i>
            </el-tooltip>
          </span>
        </div>
      </div>
    </div>
    <div class="doc_wrapper">
      <wps-office v-if="url" ref="wpsOffice" :url="url" :track-revisions="trackRevisions"></wps-office>
    </div>
    <span slot="footer" class="footer_wrapper">
      <template v-if="mode === 'edit'">
        <el-button @click.native="handleCancel">取消</el-button>
        <el-button type="primary" @click.native="handleSave">保存</el-button>
      </template>
      <template v-else>
        <el-button type="primary" @click.native="visible = false">关闭</el-button>
      </template>
    </span>
  </el-dialog>
</template>

<script>
import { trRequestPost, trRequestGet } from '@jxcc/tr-plugin-request'
import oaFileAPI from '../apis/oa-file'
import wpsFileAPI from '../apis/wps-file'
import WpsOffice from '@/components/wps/WpsOffice'
export default {
  // eslint-disable-next-line vue/match-component-file-name
  name: 'WpsOfficeDialog',
  components: {
    WpsOffice
  },
  props: {
    // 是否有套红权限
    hasSetRed: {
      type: Boolean,
      default: false
    },
    // 是否有清稿权限
    hasClearDraft: {
      type: Boolean,
      default: false
    },
    // 文件类型：word,excel
    fileType: {
      type: String,
      default: 'word'
    },
    // 文件类型限制
    accept: {
      type: String,
      default: '.doc,.docx'
    },
    // 文档扩展数据：流程节点信息，nodeInfo,fileInfo
    docExtendData: {
      type: Object,
      default: () => {}
    },
    // 正文模板
    mainTextTemplates: {
      type: Array,
      default: () => []
    },
    // 套红模板
    setOfRedTemplates: {
      type: Array,
      default: () => []
    },
    //fieldDisabled
    fieldDisabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      url: null,
      dialogTitle: '编辑正文',
      visible: false,
      mode: '', // view edit
      data: null,
      office: null,
      fileName: '',
      // 当前展示的文件版本序号
      curFileVersionIndex: 0,
      // 文件名称
      formData: {
        fileName: ''
      },
      formItems: [
        {
          label: '文件名称',
          prop: 'fileName',
          placeholder: '请输入文件名称',
          rules: [
            {
              required: true,
              message: '请输入文件名称'
            }
          ]
        }
      ],
      fileHistoryList: [],
      // 是否全屏
      isFullScreen: true,
      // 最新的文件ID
      lastedFileId: ''
    }
  },
  created() {
    this.fetchOaFileHistory()
  },
  methods: {
    show({ url, lastedFileId = '', curFileVersionIndex = 0, trackRevisions = true }, fullFileName, mode = 'edit') {
      this.fetchOaFileHistory()
      this.mode = mode
      this.url = url
      this.trackRevisions = trackRevisions
      this.formData.fileName = fullFileName.split('.')[0]
      this.dialogTitle = mode === 'view' ? '查看正文' : '编辑正文'
      this.visible = true
      this.lastedFileId = lastedFileId
      this.curFileVersionIndex = curFileVersionIndex
    },
    isViewMode() {
      return this.mode === 'view'
    },
    /**
     * @description 切换版本
     */
    async handleSwitchVersion(index) {
      this.curFileVersionIndex = index
      const curFile = this.fileHistoryList[index]
      // 不能够对历史版本进行编辑,只能对最新版本进行编辑
      const mode = index === 0 ? this.mode : 'view'
      const url = await this.fetchDocConfig(curFile.id, mode)
      this.fileName = curFile.fileName
      this.url = url
      const msg = index === 0 ? '切换最新版本!' : '切换历史版本!'
      this.$message.info(msg)
    },
    async fetchOaFileHistory() {
      const businessId = this.docExtendData?.nodeInfo?.businessId ?? 0
      if (!businessId) {
        return
      }
      const resp = await trRequestGet(oaFileAPI.getOAFileHistory, { businessId }).catch(console.log)
      if (resp && resp.result) {
        this.fileHistoryList = resp.result || []
      }
    },
    close() {
      this.visible = false
    },
    // 套红
    async handleSetRed(index) {
      const confirmFlag = await this.$confirm('请先按【Ctrl+S】才能保存文档内容，确定执行套红操作么？').catch(() => {
        this.$message.info('已取消操作！')
      })
      const existRedHeaderFlag = await this.$refs['wpsOffice'].existRedHeaderFlag
      if (existRedHeaderFlag) {
        this.$message.error('当前文档已有套红！')
        return
      }
      if (confirmFlag === 'confirm') {
        const curFile = this.setOfRedTemplates[index]
        const fileId = this.lastedFileId
        const params = {
          id: fileId,
          redTemplateUrl: curFile.fileUri,
          redTemplateName: curFile.fileName
        }
        params.textBookmarkReplaceMap = this.docExtendData.fixedFormData
        const redFileInfoResp = await trRequestPost(wpsFileAPI.postSetRed, params).catch(console.log)
        if (redFileInfoResp.code !== 200) {
          this.$message.warning('接口错误！')
          return
        }
        // 此处后台强制刷新,不需要对结果进行处理
        const { fileName, editLink } = redFileInfoResp && redFileInfoResp.result
        const data = {
          url: editLink,
          signatureImageData: 'data:image/jpeg;base64,' + this.docExtendData.personalSignInfo.signatureImageData,
          signatureBookmarkName: this.docExtendData.personalSignInfo.signatureBookmarkName
        }
        this.$refs.wpsOffice.setRed(data)
        this.fileName = fileName
      }
    },
    // 取消套红
    async handleClearRed() {
      const confirmFlag = await this.$confirm('请先按【Ctrl+S】才能保存文档内容，确定执行套红操作么？').catch(() => {
        this.$message.info('已取消操作！')
      })

      if (confirmFlag === 'confirm') {
        const clearRedResp = await this.$refs['wpsOffice'].clearRed()
        if (!clearRedResp) {
          this.$message.warning('取消套红失败!')
          return
        }
      }
    },
    // 清稿
    async handleClearDraft() {
      const confirmFlag = await this.$confirm('请先按【Ctrl+S】才能保存文档内容，确定执行清稿操作么？').catch(() => {
        this.$message.info('已取消操作！')
      })

      if (confirmFlag === 'confirm') {
        const fileId = this.lastedFileId
        const resp = await trRequestPost(wpsFileAPI.postClearDraft, { id: fileId }).catch(console.log)
        if (resp && resp.code !== 200) {
          this.$message.warning('接口错误！')
          return
        }
        // const { fileName, editLink } = resp && resp.result
        // this.url = editLink
        // this.fileName = fileName
      }
    },
    // 切换版本
    handleCommand(command) {
      this.$message.success('handleCommand! = ' + command)
    },
    // 保存文件
    async handleSave() {
      const result = await this.$refs.wpsOffice.saveThenClose()
      if (result === 'ok' || result === 'nochange') {
        if (this.formData.fileName === '') {
          this.$message.error('请输入文件名称！')
          return
        }
        const fullFileName = this.formData.fileName + this.docExtendData.fileInfo.fileType
        const curFileInfo = await this.fetchFileById(this.docExtendData.fileInfo.id)

        // 打个补丁，后端接口存在问题，需要补上文件类型的点
        if (curFileInfo.fileType && !curFileInfo.fileType.includes('.')) {
          curFileInfo.fileType = '.' + curFileInfo.fileType
        }

        this.$emit('update-doc', {
          ...curFileInfo,
          fileName: fullFileName,
          name: fullFileName
        })
        this.syncFileInfo({
          ...curFileInfo,
          fileName: fullFileName,
          name: fullFileName
        })
        // 发射到程发起页面
        this.visible = false
        this.$message.success('保存成功！')
      } else {
        this.$message.error(result)
      }
    },
    /**
     * @description 获取文件的最新信息
     * */
    async fetchFileById(id) {
      const resp = await trRequestGet(oaFileAPI.getFileById, { id }).catch(console.log)
      if (resp && resp.code === 200) {
        const fileInfo = resp && resp.result
        return {
          ...fileInfo
        }
      } else {
        return null
      }
    },
    // 取消
    handleCancel() {
      this.$confirm('仅在文档编辑器中操作【Ctrl+S】，才能保留修改的文档内容，确定退出么？')
        .then(() => {
          this.visible = false
        })
        .catch(() => {
          this.$message.info('用户取消操作！')
        })
    },
    /**
     * @description 是否被禁用
     * */
    isDisabled() {
      const flag = this.mode === 'view' || this.fieldDisabled
      return flag
    },
    /**
     * @description 同步文件信息给后台
     * "businessId": 0,
     * "businessType": "",
     * "fileName": "",
     * "filePath": "",
     * "fileSize": "",
     * "fileType": "",
     * "fileUri": "",
     * "flowNodeId": "",
     * "flowNodeName": "",
     * "id": 0, init之后的id
     * */
    async syncFileInfo(params) {
      const resp = await trRequestPost(oaFileAPI.updateFile, params).catch(console.log)
    },
    /**
     * @description 导入模板的时候传入 templateUrl,和初始化之后的文件id
     * @param {string} templateUrl
     * @param {string} fileId
     */
    async initFileFromTemplateURL(templateUrl, fileId, fileName, fileType) {
      const fileInfoResp = await trRequestPost(wpsFileAPI.getInitFileByTempFileURL, {
        ...this.docExtendData.nodeInfo,
        id: fileId,
        fileId,
        fileUrl: templateUrl,
        mode: 'edit',
        fileName,
        fileType
      }).catch(console.log)
      if (fileInfoResp && fileInfoResp.result) {
        return fileInfoResp.result
      }
    },
    // 上传文件
    async handleImport() {
      if (this.isDisabled()) {
        this.$message.warning('当前用户无导入操作权限')
        return
      }

      // Create input element
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = this.fileType === 'word' ? '.doc,.docx' : '.xlsx,.xls'
      input.style.display = 'none'

      const removeInputElement = () => document.body.removeChild(input)

      input.addEventListener('change', async event => {
        const file = event.target.files[0]
        if (!file) {
          removeInputElement()
          return
        }

        const extensionMap = {
          word: /\.(docx?)$/,
          excel: /\.(xlsx?)$/
        }
        const validExtension = extensionMap[this.fileType]?.test(file.name)

        if (!validExtension) {
          this.$message.warning(`请上传${this.fileType}类型的文件！`)
          removeInputElement()
          return
        }

        const formData = new FormData()
        formData.append('file', file)

        try {
          const resp = await trRequestPost(wpsFileAPI.postUploadFile, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })

          if (resp.code !== 200) {
            this.$message.warn('上传失败！')
            return
          }

          const importedFileInfo = resp.result
          const fileId = this.lastedFileId ? this.lastedFileId : this.docExtendData.fileInfo.id
          await this.initFileFromTemplateURL(importedFileInfo.filePath, fileId, importedFileInfo.fileName, importedFileInfo.fileType)
          this.formData.fileName = importedFileInfo.fileName.split('.')[0]
          this.$message.success('上传成功！')
        } catch (error) {
          console.error(error)
          this.$message.warn('上传过程中发生错误！')
        } finally {
          removeInputElement()
        }
      })

      document.body.appendChild(input)
      input.click()
    },
    async handleImport2() {
      if (this.isDisabled()) {
        this.$message.warning('当前用户无导入操作权限')
        return
      }
      // Create input element
      const input = document.createElement('input')
      input.type = 'file'
      const accept = this.fileType === 'word' ? '.doc,.docx' : '.xlsx,.xls'
      input.accept = accept
      input.style.display = 'none'
      input.addEventListener('change', event => {
        const file = event.target.files[0]
        const curFileName = file.name
        if (this.fileType === 'word') {
          if (!curFileName.endsWith('.doc') && !curFileName.endsWith('.docx')) {
            this.$message.warning(`请要求上传${this.fileType}类型的文件！`)
            return
          }
        } else if (this.fileType === 'excel') {
          if (!curFileName.endsWith('.xlsx') && !curFileName.endsWith('.xls')) {
            this.$message.warning(`请要求上传${this.fileType}类型的文件！`)
            return
          }
          return
        } else {
          this.$message.warning(`请要求上传${this.fileType}类型的文件！`)
          return
        }

        const form = new FormData()
        form.append('file', file)
        uploadFile(form)
      })
      document.body.appendChild(input)
      input.click()
      const uploadFile = async data => {
        // 上传文件
        const resp = await trRequestPost(oaFileAPI.postUploadFile, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        }).catch(console.log)
        if (resp.code !== 200) {
          document.body.removeChild(input)
          this.$message.warn('上传失败！')
          return
        }
        // 上传后的文件信息
        const importedFileInfo = resp.result
        const newFileInfo = await this.initFileFromTemplateURL(
          importedFileInfo.filePath,
          this.docExtendData.fileInfo.id,
          importedFileInfo.fileName,
          importedFileInfo.fileType
        )

        this.data = {
          api: newFileInfo.api,
          config: newFileInfo.config
        }

        const fileName = importedFileInfo.fileName
        if (fileName.includes('.doc') || fileName.includes('.docx')) {
          this.formData.fileName = fileName.split('.')[0]
        }

        this.$message.success('上传成功！')
        document.body.removeChild(input)
      }
    },
    /**
     * @description 从模板创建正文
     */
    async handleMainTextTemplateSelect(index) {
      if (this.isDisabled()) {
        this.$message.warning('当前用户无编辑权限，无法从正文模板创建文档！')
        return
      }
      const tempFile = this.mainTextTemplates[index]
      const fileId = this.lastedFileId ? this.lastedFileId : this.docExtendData.fileInfo.id
      const docConfig = await this.initFileFromTemplateURL(tempFile.filePath, fileId, tempFile.fileName, tempFile.fileType)
      // this.url = docConfig.editLink
      this.formData.fileName = tempFile.fileName.split('.')[0]
      this.fileName = tempFile.fileName
    },
    /**
     * @description 获取文档Url
     */
    async fetchDocConfig(id, mode) {
      if (mode === 'view') {
        const resp = await trRequestGet(wpsFileAPI.getPreviewLink, {
          fileId: id
        }).catch(console.log)
        return resp.result.origin
      } else {
        const resp = await trRequestGet(wpsFileAPI.getOperateFile, {
          fileId: id
        }).catch(console.log)
        return resp.result.editLink
      }
    },
    /**
     * @description 切换全屏
     */
    toggleFullScreen() {
      this.isFullScreen = !this.isFullScreen
      // 改变url以重新加载使得office自动适应
      this.url = this.url + '&fullSrenn=true'
    }
  }
}
</script>

<style lang="scss" scoped>
.btn_wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  .left__btns {
    display: inline-block;
    .import_btn {
      margin-right: 10px;
    }
  }
  .right_btns {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    min-width: 210px;
    gap: 20px;
  }
}

.el-dropdown-link {
  cursor: pointer;
  color: #409eff;
}

.set-red-item {
  overflow-x: scroll;
  min-width: 300px;
  padding: 5px;
}

.center-btn {
  display: flex;
  justify-content: center;
  align-items: center;
}

.el-icon-arrow-down {
  font-size: 12px;
}

.footer_wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.4rem;
  margin-bottom: 1rem;
}

.doc_wrapper {
  height: calc(100vh - 15rem);
}

.file__history__list {
  min-width: 300px;
  margin-top: 0.2em;
  text-align: left;
  padding: 0.2em;
  color: black;
  border-radius: 0.2em;
  li {
    list-style: inside;
    padding-top: 5px;
    padding-bottom: 5px;
    padding-left: 10px;
    padding-right: 10px;
  }
}

.abow_dialog {
  display: flex;
  justify-content: center;
  align-items: Center;
  overflow: hidden;
  .el-dialog {
    margin: 0 auto !important;
    height: 90%;
    overflow-y: auto;
    .el-dialog__body {
      position: absolute;
      left: 0;
      top: 54px;
      bottom: 0;
      right: 0;
      padding: 0;
      z-index: 1;
      overflow: hidden;
      overflow-y: auto;
    }
  }
}
</style>
