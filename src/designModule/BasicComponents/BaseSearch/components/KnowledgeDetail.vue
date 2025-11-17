<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2025-03-13 09:02:08
-->
<template>
  <div class="result-item">
    <div class="hoverPointer" @click="toDetail(knowledge, 'view')">
      <span v-html="knowledge.highlightName ? knowledge.highlightName : knowledge.name"></span>
    </div>
    <p v-if="knowledge.highlightContent">
      <span
        class="hoverPointer"
        style="font-size: 14px; color: #aaa"
        @click="toDetail(knowledge, 'view')"
        v-html="knowledge.highlightContent"
      ></span>
    </p>
    <template v-if="knowledge.fileAttachSearchList && knowledge.fileAttachSearchList.length">
      <div v-for="(file, fileIndex) in knowledge.fileAttachSearchList" :key="fileIndex" class="fileShow">
        <div class="fileTitle">
          <img :src="getFileIcon(file)" alt="" class="upload-img" />
          <span>{{ file.fileName }}</span>
        </div>
        <div>
          <span
            class="hoverPointer"
            style="font-size: 14px; color: #aaa"
            @click="toDetail(knowledge, 'view')"
            v-html="file.highlightContent"
          ></span>
        </div>
      </div>
    </template>
    <div class="meta-info">
      <span>发布人: {{ knowledge.publishByName }}</span>
      <span>发布时间: {{ knowledge.publishTime }}</span>
      <span>知识目录: {{ knowledge.catalogyIsnName }}</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'EmailDetail',

  props: {
    knowledge: {
      type: Object,
      required: true,
      default: () => ({})
    }
  },
  data() {
    return {}
  },
  watch: {},
  created() {},
  methods: {
    toDetail(val, type) {
      const query = {
        id: val.id,
        type: type
      }
      this.$router.push({
        path: '/knowledgeCenter/knowledgeView',
        query: query
      })
    },
    getFileIcon(file) {
      if (file.fileType.indexOf('doc') > -1 || file.fileType.indexOf('docx') > -1) return require('@/icons/doc.png')
      else if (file.fileType.indexOf('pdf') > -1) return require('@/icons/pdf.png')
      else if (file.fileType.indexOf('ppt') > -1 || file.fileType.indexOf('pptx') > -1) return require('@/icons/ppt3.png')
      else if (file.fileType.indexOf('xlsx') > -1 || file.fileType.indexOf('xls') > -1) return require('@/icons/xls.png')
      else return require('@/icons/file.png')
    }
  }
}
</script>

<style lang="scss" scoped>
.result-item {
  padding: 15px 38px;
  margin-bottom: 10px;
  border-radius: 5px;
  border: 1px solid #ebeef5;
  box-shadow: 1px 1px 1px #ebeef5;
  p {
    margin: 20px 20px;
  }
  .fileShow {
    margin: 20px 20px;
    .fileTitle {
      font-size: 12px;
      height: 15px;
      line-height: 15px;
      color: #aaaaaa;
      display: flex;
      gap: 5px;
      margin: 10px 0;
      .upload-img {
        width: 15px;
        height: 15px;
      }
    }
  }
}
.meta-info {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  font-size: 12px;
  color: #aaaaaa;
}
</style>
