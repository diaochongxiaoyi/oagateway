<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-18 09:34:49
-->
<!-- 底部附件组件 -->
<template>
  <div class="attachment-container">
    <div style="margin: 12px 0">相关附件：</div>
    <div v-if="fileAttachList && Array.isArray(fileAttachList) && fileAttachList.length" style="flex: 1">
      <div v-for="(item, index) in fileAttachList" :key="index" class="fileList">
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
        <el-button type="text" @click="downloadFile(item)">下载</el-button>
      </div>
    </div>
    <div v-else style="margin: 12px 0">无附件</div>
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
    }
  },
  data() {
    return {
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
        }
      })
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
        fileType.indexOf('pptx') > -1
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
    handleClose() {
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.attachment-container {
  text-align: center;
  margin: 10px 0;
  position: relative;
  display: flex;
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
