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
        <div v-for="(item, index) in files" :key="index" class="fileList">
          <span class="file"
            ><i class="el-icon-paperclip"></i><span>{{ item.fileName }}</span></span
          >
          <el-button type="text" @click="downloadFile(item)">下载</el-button>
          <el-button v-if="isPreviewAble(item)" autofocus type="text" @click="previewFile(item)">打开</el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
export default {
  name: 'bottom-attachment',
  props: {
    files: {
      type: Array,
      default: () => {},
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
      label1: '附件',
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
  computed: {},

  methods: {
    beforeLeave(tabName) {
      if (tabName == 'CustoBtn') {
        return false
      }
    },

    downloadFile(item) {
      console.log('cow', item)
      this.$emit('downloadFile', item)
      // 是否为外部附件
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
          // make a time stamp YYYY-MM-DD HH:mm:ss
          const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH-mm-ss')
          fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
          // console.log(res)
          filters.downloadFn(res.data, fileName)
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
