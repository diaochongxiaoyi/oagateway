<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-06 15:52:29
-->
<template>
  <div>
    <card-title title="邮件模板管理" :collapse="false">
      <div class="top">
        <div class="left">
          <div class="topcoloum">
            <span>模板名称</span>
            <el-input v-model="templateName" class="input" placeholder="请输入模板名称"></el-input>
          </div>
          <div class="topcoloum">
            <span>模板描述</span>
            <el-input
              v-model="templateDescription"
              class="input"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 6 }"
              placeholder="请输入模板描述"
            ></el-input>
          </div>
        </div>
        <div class="right">
          <el-button type="primary" class="save button" :disabled="!templateName" @click="save">保存</el-button>
          <el-button class="delete button" :disabled="!$route.query.id" @click="del">删除</el-button>
        </div>
      </div>
      <tinymce-editor ref="editor" v-model="content"> </tinymce-editor>
    </card-title>
  </div>
</template>

<script>
import CardTitle from '@/components/CardTitle'
import TinymceEditor from '@/components/TinyEditor'
export default {
  name: 'user-mod-neworedit',
  components: {
    CardTitle,
    TinymceEditor
  },
  data() {
    return {
      templateName: '',
      templateDescription: '',
      content: '',
      defaultFlag: 0
    }
  },
  created() {
    if (this.$route.query.id) this.loadData()
    else this.contentReset()
  },
  methods: {
    loadData() {
      this.$commonGet('emailTemplate', 'getById', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.templateName = res.result?.templateName ?? ''
          this.templateDescription = res.result?.templateDescription ?? ''
          this.content = res.result?.templateContent ?? ''
          this.defaultFlag = res.result?.defaultFlag ?? 0
        }
      })
    },
    save() {
      const params = {
        defaultFlag: this.defaultFlag,
        templateContent: this.content,
        templateDescription: this.templateDescription,
        templateName: this.templateName
      }
      if (this.$route.query.id) params.id = this.$route.query.id
      this.$commonPost('emailTemplate', 'saveOrUpdate', params).then(res => {
        if (res.code === 200) {
          this.$message.success(this.$route.query.id ? '修改成功' : '新增成功')
          this.contentReset()
          this.$router.push({
            path: '/userSetting/emailModManage'
          })
        }
      })
    },
    del() {
      this.$confirm('是否确定删除此模板?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const idList = [this.$route.query.id]
          this.$commonPost('emailTemplate', 'batchDelete', idList).then(res => {
            if (res.code === 200) {
              this.$message.success('删除成功')
              this.contentReset()
              this.$router.push({
                path: '/userSetting/emailModManage'
              })
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    contentReset() {
      this.templateName = ''
      this.templateDescription = ''
      this.content = ''
      this.defaultFlag = 0
    }
  }
}
</script>

<style lang="scss" scoped>
.top {
  display: flex;
  gap: 20px;
  .left {
    flex: 1;
    .topcoloum {
      display: flex;
      gap: 10px;
      .input {
        flex: 1;
        margin: 0px 5px 10px 20px;
      }
    }
  }
  .right {
    display: flex;
    flex-direction: column;
    gap: 10px;
    .button {
      width: 100px;
      margin: 0;
    }
  }
}
</style>
