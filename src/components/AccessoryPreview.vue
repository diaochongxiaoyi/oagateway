<template>
  <div style="display: flex">
    <!-- {{ uploadFiles }} -->
    <div v-if="title" :style="{ width: width + 'px', 'text-align': textAlign }" style="color: #666666; font-size: 14px">{{ title }}</div>
    <div v-if="uploadFiles && uploadFiles.length > 0" style="display: flex; flex-wrap: wrap; flex: 1">
      <div v-for="(item, index) in uploadFiles" :key="item.id" class="file-item">
        <!-- office 预览 -->
        <div v-if="item.fileType !== '.jpg' && item.fileType !== '.png' && item.fileType !== '.jpeg'" class="preview-file">
          <img v-if="item.fileType === '.pdf'" src="@/icons/pdf.png" alt="" class="preview-img" />
          <img v-else src="@/icons/doc.png" alt="" class="preview-img" />
          <div class="fileInfo" style="flex: 1">
            <div class="fileNameBox" :title="item.fileName">{{ item.fileName }}</div>
            <!-- <div class="fileSize" style="color: #999999">{{ getSize(item.fileSize) }}</div> -->
          </div>
          <a v-if="item.fileType === '.pdf'" class="preview-btn-search" target="_blank" :href="item.filePath">
            <i class="icon-down el-icon-search" />
          </a>
          <p class="preview-btn-download">
            <!-- <i class="icon-down down el-icon-download" @click="$funcTools.downloadFileFromUrl(item.filePath, item.fileName)" /> -->
            <i class="icon-down down el-icon-download" @click="downLoadFile(item)" />
          </p>
        </div>

        <!-- 图片预览 -->
        <div v-if="item.fileType == '.jpg' || item.fileType == '.png' || item.fileType == '.jpeg'" class="preview-file">
          <el-image
            :ref="'preview' + index"
            class="img preview-img"
            style="width: 32px; height: 32px"
            :src="getFileUrl(item)"
            :preview-src-list="[getFileUrl(item)]"
          />
          <div class="fileInfo" style="flex: 1">
            <div class="fileNameBox" :title="item.fileName">{{ item.fileName }}</div>
            <!-- <div v-if="item.fileSize" class="fileSize" style="color: #999999">{{ getSize(item.fileSize) }}</div> -->
          </div>
          <a class="preview-btn-search" @click="onPreview(index)">
            <i class="icon-down el-icon-search" />
          </a>
          <p class="preview-btn-download">
            <!-- <i class="icon-down down el-icon-download" @click="$funcTools.downloadFileFromUrl(getFileUrl(item), item.fileName)" /> -->
            <i class="icon-down down el-icon-download" @click="downLoadFile(item)" />
          </p>
        </div>
      </div>
    </div>
    <div v-else style="color: #666666; font-size: 14px">无</div>
    <el-dialog title="预览" :visible.sync="dialogVisible" width="90vw">
      <div style="height: 70vh; overflow: auto">
        <web-office-view ref="WebOffices" :style-css="{ height: '50vh' }" />
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { commonGet } from '@/utils/common-request'
export default {
  name: 'AccessoryPreview',
  props: {
    fileList: {
      type: Array,
      default: () => {
        return []
      }
    },
    textAlign: {
      type: String,
      default: 'left'
    },
    width: {
      type: String,
      default: 'auto'
    },
    title: {
      type: [String, Boolean],
      default: '附件资料： '
    },
    filesId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      dialogVisible: false,
      uploadFiles: []
    }
  },
  watch: {
    fileList: {
      handler(nval, oval) {
        this.uploadFiles = nval || []
      },
      deep: true,
      immediate: true
    },
    filesId: {
      handler(value, oval) {
        if (value) {
          this.getFileByIds(value)
        }
      },
      immediate: true
    }
  },
  created() {
    if (this.filesId) {
      this.getFileByIds(this.filesId)
    }
  },
  methods: {
    downLoadFile(item) {
      window.open(item.filePath)
    },
    getFileUrl(item) {
      return item.filePath
    },
    getFileByIds(ids) {
      commonGet('merchants', 'getFileByIds', { ids })
        .then(res => {
          if (res.code === 200) {
            this.uploadFiles = res.result || []
          }
        })
        .catch(err => {})
    },
    onPreview(index) {
      const res = 'preview' + index
      this.$refs[res][0].clickHandler()
    },
    getSize(size) {
      if (size) {
        // return (size / 1024).toFixed(2) + 'M'
        const deteail = String(size).split('.')[0]
        if (deteail.length > 6) {
          return (size / 1024000).toFixed(2) + 'mb'
        } else if (deteail.length > 3) {
          return (size / 1024).toFixed(2) + 'kb'
        } else {
          return size + 'b'
        }
      } else {
        return '-'
      }
    },
    handleView(item) {
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs.WebOffices.initOfficePlugin(this.getFileUrl(item), item.fileType, item.fileName)
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.preview-file {
  display: flex;
  align-items: center;
  // width: 280px;
  // margin-right: 50px;
  // margin-bottom: 20px;
  margin-right: 20px;
  margin-bottom: 20px;
  height: 60px;
  width: 340px;
  border: 1px solid #d2d2d2;
  padding: 0 5px 0 0;
  box-sizing: border-box;
  .fileInfo {
    margin: 0 0 0 10px;
    .fileNameBox {
      width: 230px;
      font-size: 12px;
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;
      font-size: 14px;
    }
    .fileSize {
      font-size: 12px;
      color: #333333;
    }
  }

  .preview-img {
    width: 40px;
    height: 40px;

    // margin:0 15px;
  }
  .img {
    width: 26px;
    height: 26px;
    margin: 3px 1px;
    border: 1px solid #d2d2d2;
    box-sizing: border-box;
  }
  .preview-btn-search {
    margin-right: 10px;
    cursor: pointer;
  }
  .preview-btn-download {
    // margin-left: 10px;
    cursor: pointer;
  }
  .fileName {
    flex: 1;
    overflow: hidden;
    div {
      text-overflow: ellipsis;
      white-space: nowrap;
      overflow: hidden;
    }
  }
  file-item .icon-down {
    font-size: 12px;
    line-height: 24px;
    width: 34px;
    background-color: #409eff;
    border: 1px solid #409eff;
    color: #fff;
    text-align: center;
    border-radius: 2px;
    &.down {
      background: #fff;
      color: #409eff;
    }
  }
}
.file-item:last-child {
  margin-bottom: 0;
}
</style>
