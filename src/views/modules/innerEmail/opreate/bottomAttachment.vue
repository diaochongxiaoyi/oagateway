<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-18 09:34:49
-->
<!-- 底部附件组件 -->
<template>
  <div class="attachment-container">
    <el-tabs v-model="attachmentActiveName" :before-leave="beforeLeave" style="position: relative">
      <el-tab-pane :label="label1" name="first">
        <div v-for="(item, index) in initiatorAndImDisplayAttachment" :key="index" class="fileList">
          <span class="file"
            ><i class="el-icon-paperclip"></i><span>{{ item.fileName }}</span></span
          >
          <el-button type="text" @click="downloadFile(item)">下载</el-button>
          <el-button v-if="isPreviewAble(item)" autofocus type="text" @click="previewFile(item)">打开</el-button>
        </div>
      </el-tab-pane>
      <el-tab-pane :label="label2" name="second">
        <div v-for="(item, index) in handleAttachment" :key="index" class="fileList">
          <span class="file"
            ><i class="el-icon-paperclip"></i><span>{{ item.fileName }}</span></span
          >
          <el-button type="text" @click="downloadFile(item)">下载</el-button>
          <el-button v-if="isPreviewAble(item)" type="text" @click="previewFile(item)">打开</el-button>
        </div>
      </el-tab-pane>
      <!-- <el-tab-pane name="CustoBtn" style="right: 0">
        <span slot="label"><el-button type="text">一键下载</el-button></span>
      </el-tab-pane> -->
    </el-tabs>
    <el-button
      v-if="(initiatorAndImDisplayAttachment && initiatorAndImDisplayAttachment.length) || (handleAttachment && handleAttachment.length)"
      type="primary"
      style="position: absolute; right: 20px; top: 5px"
      @click="downloadAll"
      >一键下载</el-button
    >
    <!-- <el-dialog
      v-if="previewFileData && onlyofficeShow"
      title="预览"
      :modal="false"
      :visible.sync="dialogVisible"
      width="98vw"
      class="dialogPreview"
      style="margin-top: 0 !important"
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <div style="height: 98vh; overflow: auto">
        <tr-only-office
          v-if="previewFileData && onlyofficeShow"
          :doc-api-url="previewFileData.api"
          :config="previewFileData.config"
        ></tr-only-office>
      </div>
    </el-dialog> -->
  </div>
</template>

<script>
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
export default {
  name: 'bottom-attachment',
  props: {
    id: {
      type: [String, Number],
      default: '',
      require: true
    },
    title: {
      type: String,
      default: ''
    },
    isNotice: {
      type: Boolean,
      false: false
    },
    showAccept: {
      type: String,
      default: '.jpg,.jpeg,.png,.pdf,.doc,.docx,.xlsx'
    },
    onlyofficeShow: {
      type: Boolean,
      default: false,
      require: false
    }
  },
  data() {
    return {
      initiatorAttachment: [],
      handleAttachment: [],
      ImmediatelyDisplayFile: null,
      attachmentActiveName: 'first',
      dialogVisible: false,
      label1: '发起人附件',
      label2: '经办人附件',
      config: {},
      dialogHeight: {
        height: document.body.clientHeight - 70 + 'px'
      },
      previewFileData: {
        api: '',
        config: {}
      }
    }
  },
  computed: {
    initiatorAndImDisplayAttachment() {
      if (this.ImmediatelyDisplayFile) {
        return [this.ImmediatelyDisplayFile, ...this.initiatorAttachment]
      } else {
        return this.initiatorAttachment
      }
    }
  },
  watch: {
    initiatorAttachment: {
      handler(val) {
        this.label1 = `发起人附件 (${this.ImmediatelyDisplayFile ? (val.length || 0) + 1 : val.length || 0})`
      },
      deep: true,
      immediate: true
    },
    ImmediatelyDisplayFile: {
      handler(val) {
        this.label1 = `发起人附件 (${val ? (this.initiatorAttachment.length || 0) + 1 : this.initiatorAttachment.length || 0})`
      },
      deep: true,
      immediate: true
    },
    id: {
      handler(val) {
        if (val) {
          this.getOpinionFiles()
          this.getSenderFiles()
          this.getImmediatelyDisplayFile()
        }
      },
      deep: true,
      immediate: true
    },
    handleAttachment: {
      handler(val) {
        this.label2 = `经办人附件 (${val.length || 0})`
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    beforeLeave(tabName) {
      if (tabName == 'CustoBtn') {
        return false
      }
    },
    getImmediatelyDisplayFile() {
      this.$commonGet('email', 'getImmediatelyDisplayFile', { docexFileId: this.id }).then(resp => {
        if (resp.code == 200) {
          if (resp.result) {
            this.$set(this, 'ImmediatelyDisplayFile', resp.result)
            if (resp.result) this.$emit('ImmediatelyDisplayFile', resp.result)
          }
        }
      })
    },
    getSenderFiles() {
      this.$commonGet('email', 'getSenderFiles', { docexFileId: this.id }).then(resp => {
        if (resp.code == 200) {
          if (resp.result) {
            this.$set(this, 'initiatorAttachment', resp.result)
          }
        }
      })
    },
    getOpinionFiles() {
      console.log(2)
      this.$commonGet('email', 'getOpinionFiles', { docexFileId: this.id }).then(resp => {
        if (resp.code == 200) {
          if (resp.result) {
            this.$set(this, 'handleAttachment', resp.result)
          }
        }
      })
    },
    downloadFile(item) {
      debugger
      console.log('cow', item)
      this.$emit('downloadFile', item)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.download = item.fileName // 自定义下载的文件名
      a.href = '/' + item.fileUri
      a.click()
      // 是否为外部附件
      // const isExt = item.isExt || false
      // const apiModule = 'common'
      // const param = { file: item.fileUri, ext: isExt }
      // this.$commonGet(apiModule, 'downloadFile', param, { responseType: 'blob', timeout: 0, isToken: true }).then(res => {
      //   // 如果是json格式的数据，不下载
      //   if (res && res.type === 'application/json') {
      //     return
      //   } else {
      //     let fileName = item.fileName || item.name
      //     const { fileType } = item
      //     // make a time stamp YYYY-MM-DD HH:mm:ss
      //     const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH-mm-ss')
      //     fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
      //     // console.log(res)
      //     filters.downloadFn(res.data, fileName)
      //     this.$commonGet('email', 'downloadRecord', { docexFileId: item.docexFileId }).then(res => {
      //       if (res.code == 200) {
      //         console.log('已记录本次下载')
      //       }
      //     })
      //   }
      // })
    },
    downloadAll() {
      const downList = [...this.initiatorAndImDisplayAttachment, ...this.handleAttachment]
      // downList.forEach(item => this.downloadFile(item))
      this.$commonPost('common', 'downloadBatch', downList, {
        responseType: 'blob'
      }).then(res => {
        console.log(res)
        if (res && res.type === 'application/json') {
          return
        } else {
          const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH-mm-ss')
          const downTitle = `${this.title} ${timestamp}.zip`
          console.log('downTitle', downTitle)
          filters.downloadFn(res.data, `${this.title} ${timestamp}.zip`)
        }
      })
    },
    getFileUrl(item) {
      return `${process.env.VUE_APP_API}/common/commonFile/download?file=${item.fileUri}&token=${this.$store.state.user.token}`
    },
    isPreviewAble(item) {
      // 通知公告不支持预览
      if (this.isNotice) {
        return false
      }
      const fileType = item.fileType
      console.log('fileType', fileType)
      return (
        fileType.indexOf('pdf') > -1 ||
        fileType.indexOf('xls') > -1 ||
        fileType.indexOf('xlsx') > -1 ||
        fileType.indexOf('doc') > -1 ||
        fileType.indexOf('docx') > -1 ||
        fileType.indexOf('ppt') > -1 ||
        fileType.indexOf('pptx') > -1 ||
        fileType.indexOf('png') > -1 ||
        fileType.indexOf('jpg') > -1 ||
        fileType.indexOf('bmp') > -1 ||
        fileType.indexOf('gif') > -1 ||
        fileType.indexOf('zip') > -1 ||
        fileType.indexOf('rar') > -1 ||
        fileType.indexOf('html') > -1
      )
    },
    previewFile(item) {
      const { href } = this.$router.resolve({
        name: 'onlyOfficePreview', // 目标路由的名称
        query: {
          fileUri: item.fileUri
        }
      })
      window.open(href, '_blank')
      // this.$nextTick(() => {
      //   const params = {
      //     fileUrl: item.fileUri,
      //     mode: 'view',
      //     type: 'desktop'
      //   }
      //   this.$commonGet('common', 'previewOaFile', params).then(res => {
      //     if (res.code === 200) {
      //       this.dialogVisible = true
      //       this.$emit('onlyofficeShowChange', false)
      //       this.previewFileData.api = res.result.api
      //       this.previewFileData.config = res.result.config
      //     }
      //   })
      // })
    },
    // isPreviewAble(item) {
    //   // 通知公告不支持预览
    //   if (this.isNotice) {
    //     return false
    //   }
    //   const fileType = item.fileType
    //   return fileType.indexOf('pdf') > -1 || fileType.indexOf('xlsx') > -1 || fileType.indexOf('doc') > -1 || fileType.indexOf('docx') > -1
    // },
    handleClose() {
      this.dialogVisible = false
      // this.$emit('onlyofficeShowChange', true)
    }
    // previewFile(item) {
    //   debugger
    //   if (this.isNotice) {
    //     this.$message.info('通知公告文件暂不支持预览')
    //     return
    //   }
    //   if (!this.showAccept.includes(item.fileType)) {
    //     this.$message.error('暂不支持该文件类型预览')
    //     return
    //   }
    //   // 适配通知公告文件接口
    //   this.config = {
    //     url: this.isNotice ? localStorage.getItem('noticeFilePrefix') + item.fileUri : item.fileUri,
    //     fileType: this.isNotice ? item.fileType : item.fileType.substr(1),
    //     title: this.isNotice ? item.name : item.fileName
    //   }
    //   setTimeout(() => {
    //     this.dialogVisible = true
    //   }, 500)
    // }
  }
}
</script>

<style lang="scss" scoped>
.attachment-container {
  text-align: center;
  margin: 20px;
  position: relative;
  .fileList {
    text-align: left;
    .file {
      font-size: 12px;
      span {
        margin: 5px 10px;
      }
    }
  }
}
.dialogPreview {
  height: 98vh;
}
::v-deep .el-dialog {
  margin-top: 1vh !important;
  height: 98vh;
}
::v-deep .el-dialog__body {
  height: 98vh !important;
  max-height: 98vh !important;
}
</style>
