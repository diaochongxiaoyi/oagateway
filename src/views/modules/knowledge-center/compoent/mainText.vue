<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-18 09:34:49
-->
<!-- 正文部分组件 -->
<template>
  <div class="article-container">
    <h1 ref="titleDiv" class="title">{{ textData.name ? textData.name : '' }}</h1>
    <hr id="article-container-id" ref="focusableDiv" class="divider" tabindex="0" />
    <div class="author-date">
      <span class="author">作者：{{ textData.publishByName || textData.createByName }}</span>
      <span class="date">日期：{{ textData.publishTime }}</span>
    </div>
    <div class="content">
      <div v-html="textData.content"></div>
      <el-button v-show="false" id="emptyButton" ref="emptyButton" type="text" @click="empty()"></el-button>
    </div>
    <div
      v-if="mainTextAttach && mainTextAttach.fileUri && previewFileData && previewFileData.api"
      class="fullScreenButton"
      @click="isOpenAble(mainTextAttach) ? openFile(mainTextAttach) : () => {}"
    >
      <!-- <i class="el-icon-full-screen"></i> -->
      <img src="../../../../icons/fullScreen.svg" style="height: 13px" alt="" />
      新页面打开
    </div>
    <div
      v-if="mainTextAttach && mainTextAttach.fileUri && previewFileData && previewFileData.api && documentType !== 'wps'"
      style="height: 90vh; display: block"
    >
      <tr-only-office
        v-if="mainTextAttach && mainTextAttach.fileUri && previewFileData && previewFileData.api && documentType !== 'wps'"
        :doc-api-url="previewFileData.api"
        :config="previewFileData.config"
        @onDocumentStateChange="onDocumentStateChange"
      ></tr-only-office>
    </div>
    <div v-if="mainTextAttach && mainTextAttach.fileUri && previewFileData && documentType === 'wps'" style="height: 90vh; display: block">
      <wps-office
        v-if="mainTextAttach && mainTextAttach.fileUri && previewFileData && documentType === 'wps'"
        :url="previewFileData.url"
      ></wps-office>
    </div>
  </div>
</template>

<script>
import { documentType } from '@/settings'
import WpsOffice from '@/components/wps/WpsOffice'
export default {
  name: 'main-text',
  components: { WpsOffice },
  props: {
    textData: {
      type: Object,
      default: () => {},
      require: true
    },
    mainTextAttach: {
      type: Object,
      default: () => {},
      require: true
    },
    onlyofficeShow: {
      type: Boolean,
      default: true,
      require: true
    }
  },
  data() {
    return {
      documentType,
      previewFileData: {
        api: '',
        config: {}
      }
    }
  },
  methods: {
    previewFile(item) {
      const params = {
        fileUrl: item.fileUri,
        mode: 'view',
        type: 'desktop'
      }
      if (documentType === 'wps') {
        this.$commonGet('common', 'getPreviewLink', { filePath: item.filePath }).then(res => {
          if (res && res.code === 200) {
            this.previewFileData = {
              url: res.result.clean
            }
          }
        })
      } else {
        this.$commonGet('common', 'previewOaFile', params).then(res => {
          if (res.code === 200) {
            console.log('res.result', res.result)
            // this.$emit('onlyofficeShowChange', true)
            this.previewFileData.api = res.result.api
            res.result.config.document.permissions.download = false
            res.result.config.document.permissions.print = false
            res.result.config.events = {
              onAppReady: this.onReady,
              onInfo: this.onDocumentStateChange
            }
            this.previewFileData.config = res.result.config
          }
        })
      }
    },
    onDocumentStateChange() {
      console.log('state')
      // this.$nextTick(() => {
      //   document.getElementById('article-container-id').click()
      // })
      // this.$emit('empty')
      // setTimeout(() => {
      //   document.getElementById('article-container-id').focus()
      //   document.getElementById('article-container-id').click()
      // }, 1000)
    },
    onReady() {
      console.log('onReady')
      setTimeout(() => {
        document.getElementById('article-container-id').click()
        this.$refs.focusableDiv.focus()
        this.$refs.titleDiv.focus()
        // this.$refs.focusableDiv.style.borderColor = '#9A9A9A'
      }, 1000)
    },
    empty() {
      console.log('empty')
    },
    isOpenAble(item) {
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
    openFile(item) {
      const { href } = this.$router.resolve({
        name: 'onlyOfficeOnlyView', // 目标路由的名称
        query: {
          fileUri: item.fileUri
        }
      })
      window.open(href, '_blank')
    }
  }
}
</script>

<style lang="scss" scoped>
.article-container {
  text-align: center;
  margin: 50px;
  .title {
    font-size: 2em;
    font-weight: bold;
    margin-bottom: 1rem;
  }

  .divider {
    width: 100%;
    height: 1px;
    background-color: #ccc;
    margin-bottom: 1rem;
  }

  .author-date {
    display: flex;
    justify-content: space-evenly;
    align-items: center;
    margin-bottom: 1rem;
    font-size: 16px;
  }

  .author,
  .date {
    margin-right: 1rem;
  }
  .content {
    font-size: 16px;
    text-align: left;
    // text-indent: 2em;
  }
  .fullScreenButton {
    width: 100%;
    text-align: right;
    margin: 5px 0;
    color: #3ba8f9;
    &:hover {
      cursor: pointer;
    }
  }
}
</style>
<style lang="scss">
.article-container {
  table {
    border-collapse: collapse;
  }

  table,
  th,
  td {
    border: 1px solid black;
  }
  // .content {
  //   p {
  //     margin: 16px 0;
  //   }
  // }
}
</style>
<style scoped>
::v-deep .content img {
  max-width: 100% !important;
  height: auto !important;
}
</style>
