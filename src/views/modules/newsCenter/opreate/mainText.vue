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
    <h4 ref="titleDiv">{{ textData.subtitle }}</h4>
    <hr id="article-container-id" ref="focusableDiv" class="divider" tabindex="0" />
    <div class="author-date">
      <span class="author">编辑：{{ textData.editUserNames }}</span>
      <span class="author">文：{{ textData.wordUserNames }}</span>
      <span class="author">图：{{ textData.imageUserNames }}</span>
      <span class="date">发布日期：{{ textData.publishTime || 'XXXX-YY-MM' }}</span>
      <span class="date">阅读数量：{{ textData.readCount || 0 }}</span>
    </div>

    <div v-if="newsType === 'normal'" class="content">
      <!-- <div v-html="textData.newsContent"></div> -->
      <tinymce-editor
        ref="editor"
        v-model="textData.newsContent"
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
    <div v-else class="contentImg">
      <el-image
        style="width: 400px; height: 350px"
        :src="textData.imageModels && textData.imageModels[picIndex].images[0].filePath"
      ></el-image>
      <div class="desc">{{ textData.imageModels && textData.imageModels[picIndex].desc }}</div>
    </div>
    <div class="foot">
      <div>主题词：{{ textData.subjectWord }}</div>
      <div>来源：{{ textData.newsSource }}</div>
    </div>
    <div v-if="newsType != 'normal'" class="thumbnail-wrapper">
      <div class="thumbnail-list">
        <div
          v-for="(item, index) in textData.imageModels"
          :key="index"
          :class="['thumbnail-item', { selected: textData.imageModels[picIndex].images[0].filePath === item.images[0].filePath }]"
          @click="changeCarousel(index)"
        >
          <img :src="item.images[0].filePath" alt="Thumbnail" />
        </div>
      </div>
    </div>

    <div v-if="mainTextAttach && mainTextAttach.fileUri && previewFileData && previewFileData.api" style="height: 90vh; display: block">
      <tr-only-office
        v-if="mainTextAttach && mainTextAttach.fileUri && previewFileData && previewFileData.api"
        :doc-api-url="previewFileData.api"
        :config="previewFileData.config"
        @onDocumentStateChange="onDocumentStateChange"
      ></tr-only-office>
    </div>
  </div>
</template>

<script>
import TinymceEditor from '@/components/TinyEditor'
export default {
  name: 'main-text',
  components: { TinymceEditor },
  props: {
    newsType: {
      type: String,
      default: '',
      require: true
    },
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
      picIndex: 0,
      previewFileData: {
        api: '',
        config: {}
      }
    }
  },
  // computed: {
  //   decodedContent: {
  //     get() {
  //       return Base64SafeDecode(this.textData.newsContent)
  //     },
  //     set(val) {
  //       // 如果需要编辑，编码后赋值回去
  //       this.textData.content = btoa(unescape(encodeURIComponent(val)))
  //     }
  //   }
  // },
  created() {
    setTimeout(() => {
      this.$refs.focusableDiv && this.$refs.focusableDiv.focus()
      // this.$refs.titleDiv && this.$refs.titleDiv.focus()
    }, 500)
  },
  methods: {
    previewFile(item) {
      const params = {
        fileUrl: item.fileUri,
        mode: 'view',
        type: 'desktop'
      }
      this.$commonGet('common', 'previewOaFile', params).then(res => {
        if (res.code === 200) {
          this.previewFileData.api = res.result.api
          // res.result.config.events = {
          //   onAppReady: this.onReady,
          //   onInfo: this.onDocumentStateChange
          // }
          this.previewFileData.config = res.result.config
        }
      })
    },
    changeCarousel(val) {
      this.picIndex = val
    },
    onDocumentStateChange() {
      console.log('state')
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
  margin: 20px 20px;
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
.foot {
  margin: 20px 0;
  color: #999898;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
}
.desc {
  margin: 10px 0;
}
.contentImg {
  margin: 0 auto;
  width: 100%;
  min-height: 350px;
}
.image-gallery {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.image-gallery {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.selected-image img {
  width: 300px;
  height: 300px;
  object-fit: contain;
  margin-bottom: 20px;
  border-radius: 15px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

/* 整体缩略图框 */
.thumbnail-wrapper {
  display: flex;
  align-items: center;
  border: 1px solid rgba(0, 0, 0, 0.1);
  padding: 10px;
  border-radius: 12px;
  margin-bottom: 20px;
  position: relative;
}

.thumbnail-list {
  display: flex;
  gap: 15px;
}

/* 缩略图项 */
.thumbnail-item {
  border: 2px solid transparent;
  transition: transform 0.3s ease, border-color 0.3s ease;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
  cursor: pointer;
}

.thumbnail-item.selected {
  border-color: #1e90ff;
  transform: scale(1.1);
  box-shadow: 0 6px 15px rgba(30, 144, 255, 0.3);
}

.thumbnail-item img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.thumbnail-item:hover {
  transform: scale(1.05);
}
</style>
<style scoped>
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
