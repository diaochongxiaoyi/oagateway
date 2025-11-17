<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-18 09:34:49
-->
<!-- 底部附件组件 -->
<template>
  <div class="attachment-container">
    <div class="">
      <card-title :collapse="false" :title="'附件（' + initiatorAndImDisplayAttachment.length + '）'"></card-title>
      <el-button
        v-if="initiatorAndImDisplayAttachment.length && downloadFlag"
        type="text"
        style="padding: 0; margin-left: 40px"
        @click="downloadAll"
        >一键下载</el-button
      >
    </div>
    <div v-for="(item, index) in initiatorAndImDisplayAttachment" :key="index" class="fileList">
      <span class="file"
        ><i class="el-icon-paperclip"></i
        ><span
          :style="`--hover-color:${isPreviewAble(item) ? 'blue' : 'black'};--hover-cursor:${isPreviewAble(item) ? 'pointer' : 'auto'}`"
          class="fileName"
          @click="isPreviewAble(item) ? previewFile(item) : () => {}"
          >{{ item.fileName }}</span
        >
        <span>({{ convertFileSize(item.fileSize) }})</span>
      </span>
      <el-button v-if="downloadFlag" type="text" @click="downloadFile(item)">下载</el-button>
      <el-button v-if="downloadFlag" type="text" @click="copyFile(item)">复制链接</el-button>
    </div>
  </div>
</template>

<script>
import filters from '@/utils/filters'
import CardTitle from '@/components/CardTitle.vue'
import * as dayjs from 'dayjs'
import Clipboard from 'clipboard'
export default {
  name: 'bottom-attachment',
  components: { CardTitle },
  props: {
    id: {
      type: [String, Number],
      default: '',
      require: true
    },
    isNotice: {
      type: Boolean,
      false: false
    },
    showAccept: {
      type: String,
      default: '.jpg,.jpeg,.png,.pdf,.doc,.docx,.xlsx'
    },
    fileAttachList: {
      type: Array,
      default: () => [],
      require: true
    },
    immediatelyDisplayList: {
      type: Object,
      default: null,
      require: true
    },
    onlyofficeShow: {
      type: Boolean,
      default: false,
      require: false
    },
    downloadFlag: {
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
      // if (this.immediatelyDisplayList) return [this.immediatelyDisplayList, ...this.fileAttachList]
      // else {
      //   return [...this.fileAttachList]
      // }
      return [...this.fileAttachList]
    }
  },
  methods: {
    downloadFile(item) {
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
          const timestamp = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
          fileName === undefined ? (fileName = `${timestamp}.${fileType}`) : null
          // console.log(res)
          filters.downloadFn(res.data, fileName)
          this.$commonGet('knowledge', 'attachDownload', { id: item.id })
        }
      })
    },
    async copyFile(item) {
      try {
        // 需要复制的数据
        const textToCopy = window.location.origin + '/' + item.fileUri + '?filename=' + item.fileName
        // 使用navigator.clipboard.writeText复制文本
        const clipboard = new Clipboard('.fileList', {
          text() {
            return textToCopy
          }
        })
        clipboard.on('success', () => {
          clipboard.destroy()
          this.$message.success('复制成功！')
        })
      } catch (err) {
        // 复制失败的处理
        this.$message.error('复制失败！')
      }
    },
    downloadAll() {
      this.initiatorAndImDisplayAttachment.forEach(item => this.downloadFile(item))
    },
    //求文件大小
    convertFileSize(sizeInBytes) {
      if (sizeInBytes <= 0) return '0 B'

      const units = ['B', 'KB', 'MB', 'GB', 'TB']
      const index = Math.floor(Math.log(sizeInBytes) / Math.log(1024))
      let convertedSize = sizeInBytes / Math.pow(1024, index)

      // 根据需要可以保留小数点后几位，这里示例保留两位小数
      convertedSize = convertedSize.toFixed(2)

      return convertedSize + ' ' + units[index]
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
        name: 'onlyOfficeOnlyView', // 目标路由的名称
        query: {
          fileUri: item.fileUri
        }
      })
      window.open(href, '_blank')
    },
    handleClose() {
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.attachment-container {
  text-align: center;
  margin: 20px;
  position: relative;
  .title {
    display: flex;
    height: 16px;
    // justify-content: space-between;
    &:before {
      content: ''; /* 伪元素必须有内容，即使是空的 */
      display: block; /* 确保伪元素作为块级元素显示 */
      width: 3px; /* 设置伪元素的宽度为2px */
      height: 100%; /* 伪元素的高度为100%，即与元素高度相同 */
      margin-right: 8px; /* 与元素本身保持5px的右间距 */
      background-color: #3ba8f9; /* 伪元素的背景颜色，可以根据需要更改 */
    }
  }
  .fileList {
    text-align: left;
    margin: 6px 0;
    .file {
      font-size: 12px;
      span {
        margin: 0px 10px;
      }
      .fileName {
        &:hover {
          color: var(--hover-color);
          cursor: var(--hover-cursor);
        }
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
