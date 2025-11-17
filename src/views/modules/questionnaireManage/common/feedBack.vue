<template>
  <div style="margin: 30px">
    <!-- 顶部标题 -->
    <h1 style="text-align: center; font-weight: bold; font-size: 28px">{{ title }}</h1>

    <!-- 蓝色分割线 -->
    <hr style="border-top: 1px solid #1890ff; margin: 20px 0" />

    <!-- 各个模块 -->
    <div v-for="(module, index) in modules" :key="index" style="margin-bottom: 20px">
      <!-- 模块标题 -->
      <div style="margin: 10px 0">{{ module.title }}：</div>
      <!-- 文本域，与模块标题对应的值绑定 -->
      <el-input
        v-model="module.content"
        type="textarea"
        :rows="4"
        placeholder="请输入内容"
        :disabled="type !== 'edit'"
        maxlength="9999"
      ></el-input>
    </div>

    <el-col>
      <div v-if="type == 'edit'">
        <!-- 相关附件上传组件 -->
        <accessory-upload-email
          v-model="fileList"
          title="相关附件"
          :file-size="200"
          show-upload
          accept="."
          no-accept=".exe"
          style="padding-top: 10px"
          if-drag
          @updateFileData="setFile"
        ></accessory-upload-email>
      </div>
      <div v-else>
        <bottom-attachment :file-attach-list="fileList"></bottom-attachment>
      </div>
    </el-col>

    <!-- 底部按钮 -->
    <div v-if="type == 'edit'" style="text-align: center; padding: 20px 0">
      <el-button @click="cancel">取消</el-button>
      <el-button type="primary" @click="submit">提交</el-button>
    </div>
    <div v-else style="text-align: center; padding: 20px 0">
      <el-button type="primary" @click="cancel">返回</el-button>
    </div>
  </div>
</template>

<script>
import AccessoryUploadEmail from '@/components/AccessoryUploadEmail.vue'
import bottomAttachment from './bottomAttachment.vue'
export default {
  name: 'feed-back',
  components: {
    AccessoryUploadEmail,
    bottomAttachment
  },
  data() {
    return {
      id: this.$route.query.id,
      type: this.$route.query.type ? this.$route.query.type : 'edit',
      title: '问卷测评反馈',
      fileList: [],
      // 模块标题及内容数组
      modules: [
        { title: '调研情况', label: 'research', content: '' },
        { title: '原因分析', label: 'reason', content: '' },
        { title: '整改措施', label: 'measure', content: '' },
        { title: '补充说明', label: 'supplement', content: '' }
      ]
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    submit() {
      // 这里可以处理提交逻辑，比如发送一个包含modules数据的请求
      const params = {
        research: this.modules[0].content,
        reason: this.modules[1].content,
        measure: this.modules[2].content,
        supplement: this.modules[3].content,
        files: this.fileList,
        surveyId: Number(this.id)
      }

      this.$commonPost('survey', 'feedbackSave', params).then(res => {
        if (res.code === 200) {
          this.$message.success('反馈提交成功')
          this.clear()
          this.$router.push({
            path: '/questionnaireManage/feedBackList'
          })
        }
      })
    },
    cancel() {
      this.clear()
      this.$router.go(-1)
      // this.$router.push({
      //   path: '/questionnaireManage/feedbackList'
      // })
    },
    clear() {
      this.fileList = []
      this.modules = [
        { title: '调研情况', label: 'research', content: '' },
        { title: '原因分析', label: 'reason', content: '' },
        { title: '整改措施', label: 'measure', content: '' },
        { title: '补充说明', label: 'supplement', content: '' }
      ]
    },
    setFile(val) {
      console.log(this.fileList)
    },
    loadData() {
      if (this.id) {
        this.$commonGet('survey', 'feedbackView', { id: this.id }).then(res => {
          if (res.code === 200) {
            this.fileList = res.result?.files ?? []
            this.title = res.result.title ?? '问卷测评反馈'
            this.modules[0].content = res.result?.research ?? ''
            this.modules[1].content = res.result?.reason ?? ''
            this.modules[2].content = res.result?.measure ?? ''
            this.modules[3].content = res.result?.supplement ?? ''
          }
        })
      }
    }
  }
}
</script>

<style scoped>
/* 可以在这里添加自定义样式 */
.upload-demo {
  width: 100%;
  text-align: center;
}
</style>
