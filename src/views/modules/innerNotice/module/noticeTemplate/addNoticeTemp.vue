<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ cardTitle }}</span>
    </div>
    <tr-block-form
      ref="baseInfoForm"
      label-width="auto"
      :data="baseInfo"
      :span-size="4"
      :form-items="baseInfoFormOption.formItems"
      :list-types="baseInfoFormOption.listTypes"
      :rules="baseRules"
    >
      <template #templateContent>
        <!-- 富文本编辑器 -->
        <tinymce-editor
          ref="editor"
          v-model="baseInfo.templateContent"
          :disabled="$route.query.type === 'view'"
          height="500"
          @updateContent="getContent"
        >
        </tinymce-editor>
      </template>
    </tr-block-form>
    <div class="btnList" style="text-align: center">
      <el-button @click="cancel()">返回</el-button>
      <el-button v-if="$route.query.type !== 'view'" type="primary" @click="save()">保存</el-button>
    </div>
  </div>
</template>

<script>
import TinymceEditor from '@/components/TinyEditor.vue'
import CardTitle from '@/components/CardTitle.vue'
import dayjs from 'dayjs'
import AccessoryUpload from '@/components/AccessoryUpload.vue'

export default {
  name: 'add-notice-temp',
  components: { CardTitle, TinymceEditor },
  data() {
    return {
      baseInfoFormOption: {
        formItems: [
          {
            label: '模板名称：',
            prop: 'templateName',
            type: 'input',
            disabled: this.$route.query.type === 'view',
            bind: {
              placeholder: '请输入200字以内的公告标题',
              maxlength: 200
            },
            span: 2
          },
          {
            label: '内容：',
            slotName: 'templateContent',
            passByContent: 'templateContent',
            span: 4,
            bind: {
              passByContent: ''
            }
          }
        ],
        listTypes: {
          categoryList: [],
          noticeTemplateList: []
        }
      },
      baseInfo: {},
      baseRules: {
        templateName: [{ required: true, message: '请输入模板名称', trigger: 'blur' }]
      },
      cardTitle: null
    }
  },
  mounted() {
    if (this.$route.query.id) {
      this.getNoticeTempDetail()
    }
    if (this.$route.query.type === 'add') {
      this.cardTitle = '新增模板'
    } else if (this.$route.query.type === 'edit') {
      this.cardTitle = '编辑模板'
    } else if (this.$route.query.type === 'view') {
      this.cardTitle = '模板预览'
    }
  },
  methods: {
    getNoticeTempDetail() {
      this.$commonGet('innerNotice', 'getTempNoticeInfo', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.baseInfo = res.result
        }
      })
    },
    getContent(e) {
      this.baseInfo.templateContent = e.html
    },
    cancel() {
      this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.go(-1)
    },
    save() {
      this.$refs['baseInfoForm'].getFormInstance().validate(res => {
        if (res) {
          this.$commonPost('innerNotice', 'saveNoticeTemp', this.baseInfo).then(res => {
            if (res.code === 200) {
              this.$message.success('新增/修改成功')
              this.cancel()
            }
          })
        }
      })
    }
  }
}
</script>

<style scoped lang="scss"></style>
