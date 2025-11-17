<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-18 09:34:49
-->
<!-- 正文部分组件 -->
<template>
  <div class="article-container">
    <h1 ref="titleDiv" class="title">{{ textData.title }}</h1>
    <hr id="article-container-id" ref="focusableDiv" class="divider" tabindex="0" />
    <div class="author-date">
      <span class="author">作者：{{ textData.senderName }}</span>
      <span class="date">日期：{{ textData.sendTime }}</span>
    </div>
    <div class="content">
      <!-- <div v-html="showContent()"></div> -->
      <!-- <tr-rich-editor v-model="content" :disabled="true" :options="options" /> -->
      <tinymce-editor
        ref="editor"
        v-model="decodedContent"
        :menubar="false"
        :toolbar="false"
        :is-line="true"
        plugins="autoresize"
        :disabled="true"
        :if-template="true"
      >
      </tinymce-editor>
      <el-button v-show="false" id="emptyButton" ref="emptyButton" type="text" @click="empty()"></el-button>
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
import TinymceEditor from '@/components/TinyEditor'
import TrRichEditor from '@jxcc/tr-component-rich-editor'
import WpsOffice from '@/components/wps/WpsOffice'
import { Base64SafeDecode } from '@/utils/index'
export default {
  name: 'main-text',
  components: { WpsOffice, TinymceEditor, TrRichEditor },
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
      content: '11',
      previewFileData: {
        api: '',
        config: {}
      },
      options: {
        toolbar: false,
        menubar: false,
        statusbar: false,
        autoresize_bottom_margin: 0
      }
    }
  },
  computed: {
    decodedContent: {
      get() {
        return Base64SafeDecode(this.textData.content)
      },
      set(val) {
        // 如果需要编辑，编码后赋值回去
        this.textData.content = btoa(unescape(encodeURIComponent(val)))
      }
    }
  },
  methods: {
    showContent() {
      return Base64SafeDecode(this.textData.content)
    },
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
            res.result.config.events = {
              onAppReady: this.onReady,
              onInfo: this.onDocumentStateChange
            }
          }
        })
      } else {
        this.$commonGet('common', 'previewOaFile', params).then(res => {
          if (res.code === 200) {
            // this.$emit('onlyofficeShowChange', true)
            this.previewFileData.api = res.result.api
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
    }
  }
}
</script>

<style lang="scss" scoped>
.article-container {
  text-align: center;
  margin: 20px;
  .title {
    font-size: 2em;
    font-weight: bold;
    margin-bottom: 1rem;
  }

  .divider {
    width: 100%;
    height: 1px;
    color: #f1f1f1;
    background-color: #f1f1f1;
    margin-bottom: 1rem;
  }

  .author-date {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    color: #999;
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
  ::v-deep .content img {
    max-width: 100% !important;
    height: auto !important;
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
  .content {
    p {
      // margin: 16px 0;
      line-height: 1.5;
    }
  }
}
</style>
<style scoped lang="scss">
::v-deep .content img {
  max-width: 100% !important;
  height: auto !important;
}
::v-deep .tox-tinymce {
  border: none;
}
::v-deep .tox-statusbar {
  display: none !important;
}
::v-deep .tox-edit-area {
  border: none !important;
}
</style>
