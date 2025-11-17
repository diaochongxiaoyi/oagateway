<template>
  <div class="excel-container">
    <div class="wrapper">
      <div class="top">
        <div class="top--left item">
          <div class="item-left">
            <p class="title"><strong>第一步</strong></p>
            <p>将您的文档按照模板中的格式调整好</p>
            <el-button class="btn btn-left" @click="handleDownload">下载EXCEL模板</el-button>
          </div>
          <div class="item-right">
            <img src="@/icons/xlsx.webp" alt="" class="img" />
          </div>
        </div>
        <div class="top--right item">
          <div class="item-left">
            <p class="title"><strong>第二步</strong></p>
            <p>调整好格式后，开始上传文档吧~</p>
            <el-button class="btn" type="primary" @click="handleUpload">上传EXCEL文档</el-button>
          </div>
          <div class="item-right">
            <img src="@/icons/word.webp" alt="" class="img" />
          </div>
        </div>
      </div>
      <div class="bottom">
        <span class="title"><strong>格式说明：</strong></span>
        <ul>
          <li>1.第一行为每列标题，列标题务必同模板文档保持一致。各列顺序可以调换。</li>
          <li>2. 题型标注包含题型关键词即可，题型关键词分别是:单选、多选、判断、填空、简答.</li>
          <li>3. 多选题的正确答案列中，请勿增加迈号、顿号等其他符号</li>
          <li>4. 答案解析和分值列可为空，分值可随后在编辑页面继续批量设置</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import filters from '@/utils/filters'
export default {
  // eslint-disable-next-line vue/match-component-file-name
  name: 'exam-excel-upload',
  methods: {
    handleUpload() {
      if (this.$route.query.surveyType === '0') {
        filters.doImportExcel('survey', 'uploadTemplateQuest', resp => {
          this.$emit('upload-data', resp)
        })
      } else {
        filters.doImportExcel('survey', 'uploadTemplateVote', resp => {
          this.$emit('upload-data', resp)
        })
      }
    },
    handleDownload() {
      this.$commonGet(
        'survey',
        'getDownloadTemplate',
        {
          type: this.$route.query.surveyType
        },
        {
          responseType: 'blob',
          isToken: true
        }
      )
        .then(resp => {
          filters.downloadFn(resp, this.$route.query.surveyType === '0' ? '调查问卷导入模板.xlsx' : '投票问卷导入模板.xlsx')
        })
        .catch(console.log)
    }
  }
}
</script>
<style scoped lang="scss">
.excel-container {
  width: 100%;
  height: 700px;
  .wrapper {
    margin-left: 3rem;
    margin-right: 3rem;
    .top {
      box-sizing: border-box;
      display: flex;
      justify-content: space-between;
      margin-top: 0.5rem;
      .item {
        padding: 0.25rem 2rem;
        background-color: #fafafa;
        display: flex;
        justify-content: space-between;
        gap: 2rem;
        &-left {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          .btn {
            padding: 1.25rem 0.5rem;
            max-width: 15rem;
          }
          .btn-left {
            color: #409eff;
            border: 1px solid #409eff;
          }
        }
        &-right {
        }
      }

      &--left {
      }
      &--right {
      }
    }
    .bottom {
      margin-top: 3rem;
      ul {
        li {
          margin-top: 0.8rem;
        }
      }
    }
  }
}
</style>
