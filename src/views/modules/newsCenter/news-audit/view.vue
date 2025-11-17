<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ $route.query.id ? '新闻详情' : '新闻详情' }}</span>
    </div>
    <tr-block-form
      ref="baseInfoForm"
      label-width="auto"
      :data="baseInfo"
      :span-size="3"
      :form-items="baseForm.formItems"
      :list-types="baseForm.listTypes"
      :rules="rules"
    >
      <template #xwnr>
        <tinymce-editor ref="editor" v-model="baseInfo.newsContent" :disabled="true" @imglist="imglist" @charCount="charCount">
        </tinymce-editor>
        <div style="color: rgb(138 138 138)">（字数统计：全文共计{{ contentCount + baseInfo.title.length }}字）</div>
      </template>
      <template #ztxw>
        <div v-for="(item, index) in baseInfo.imageModels" :key="index" style="display: flex; margin-top: 10px">
          <accessory-upload-pic
            v-model="item.images"
            style="margin-bottom: 20px"
            accept=".jpg,.jpeg,.png,.gif"
            title=""
            :limit="1"
            :show-upload="false"
            :tips="false"
            :btn-upload-style="false"
            @updateFileData="handleImageUpdate($event, index)"
          />
          <div style="margin-left: 20px; width: 60px">描述：</div>
          <el-input v-model="item.desc" type="textarea" placeholder="请输入内容" maxlength="2000" :rows="5"> </el-input>
        </div>
      </template>
    </tr-block-form>

    <div v-if="!$route.query.type" class="footer">
      <el-button @click="cancel">返 回</el-button>
    </div>
  </div>
</template>
<script>
import TinymceEditor from '@/components/TinyEditor'
import { TrApprove } from '@jxcc/tr-approve'
import '@jxcc/tr-approve/lib/index.css' // 引入css
import CardTitle from '@/components/CardTitle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import AccessoryUploadPic from '../opreate/AccessoryUpload'
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'
import { getDictionaryListFromType } from '@/utils'
import BaseOrganizationChoice from '@/components/base/BaseOrganizationChoice/BaseOrganizationChoice.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
export default {
  name: 'add',
  components: {
    GatewayUserChoice,
    CardTitle,
    TrApprove,
    BaseAmount,
    AccessoryUpload,
    TinymceEditor,
    BaseOrganizationChoice,
    AccessoryUploadPic
  },
  data() {
    return {
      isEdit: false,
      contentCount: 0,
      contentImgList: [],
      rules: {
        columnId: [{ required: true, message: '请选择新闻栏目', trigger: 'blur' }],
        type: [{ required: true, message: '请选择新闻类型', trigger: 'blur' }],
        templateCode: [{ required: true, message: '请选择专题模板', trigger: 'blur' }],
        title: [{ required: true, message: '请输入新闻标题', trigger: 'blur' }],
        recommendFlag: [{ required: true, message: '是否需要推荐专题', trigger: 'blur' }],
        author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
        ownerOrganId: [{ required: true, message: '请选择所属单位', trigger: 'blur' }]
      },

      baseInfo: {
        userIds: '',
        title: '',
        processName: '',
        ownerOrganCode: '',
        ownerOrganName: '',
        groupFlag: '',
        wordCount: null,
        imageCount: 0,
        type: 'normal',
        imageModels: [{}]
      },
      baseForm: {
        listTypes: {
          TopicsList: [],
          newsType: getDictionaryListFromType('news_type'),
          ColumsList: [],
          templateList: getDictionaryListFromType('topic_template'),
          stateList: getDictionaryListFromType('topic_state')
        },
        formItems: []
      }
    }
  },
  watch: {
    'baseInfo.type': {
      handler(nVal, oVal) {
        const arr = [
          {
            label: '新闻标题：',
            prop: 'title',
            disabled: true,
            type: 'input',
            bind: {
              maxlength: 200
            },
            span: 1.5
          },
          {
            label: '新闻副标题：',
            prop: 'subtitle',
            disabled: true,
            type: 'input',
            bind: {
              maxlength: 200
            },
            span: 1.5
          },
          {
            label: '新闻栏目：',
            prop: 'columnId',
            disabled: true,
            type: 'select',
            listTypeName: 'ColumsList',
            span: 1
          },
          {
            label: '主题词',
            prop: 'subjectWord',
            type: 'input',
            disabled: true,
            bind: {
              maxlength: 30
            },
            span: 1
          },
          {
            label: '新闻类型：',
            prop: 'type',
            disabled: true,
            type: 'select',
            listTypeName: 'newsType',
            span: 1
          },
          {
            label: '新闻专题：',
            prop: 'topicId',
            disabled: true,
            type: 'select',
            listTypeName: 'TopicsList',
            span: 1
          },
          {
            label: '来源',
            prop: 'newsSource',
            type: 'input',
            disabled: true,
            bind: {
              maxlength: 30
            },
            span: 1
          },
          {
            label: '所属单位：',
            disabled: true,
            prop: 'ownerOrganId',
            component: BaseOrganizationChoice,
            bind: {
              id: this.$store.state.user.buss_organ_id
            },
            event: {
              change: e => {
                console.log(e, 12)
                this.baseInfo.ownerOrganCode = e.obj.snumber
                this.baseInfo.ownerOrganName = e.obj.orgname || e.obj.snameL2
                this.baseInfo.slevel = e.obj.slevel
              }
            },
            type: 'input',
            span: 1
          },
          {
            label: '作者：',
            disabled: true,
            prop: 'author',
            type: 'input',
            bind: {
              maxlength: 30
            },
            span: 1
          },

          {
            label: '首页缩略图：',
            component: AccessoryUpload,
            prop: 'coverFile',
            bind: {
              title: '',
              limit: 1,
              showUpload: false,
              accept: '.jpg,.jpeg,.png'
            },
            event: {
              updateFileData: val => {
                this.baseInfo.coverFile = val
              }
            },
            span: 3
          }
        ]
        const arrNormal = [
          {
            label: '新闻内容：',
            prop: 'xwnr',
            slotName: 'xwnr',
            span: 3
          },
          {
            label: '附件',
            component: AccessoryUpload,
            prop: 'files',
            bind: {
              showUpload: false,
              title: ''
            },
            event: {
              updateFileData: val => {
                this.baseInfo.files = val
              }
            },
            span: 3
          }
        ]
        const arrPic = [
          {
            label: '组图管理',
            prop: 'ztxw',
            slotName: 'ztxw',
            span: 3
          }
        ]
        if (nVal === 'normal') {
          this.baseForm.formItems = arr.concat(...arrNormal)
          this.baseInfo.imageModels = [{}]
        } else {
          this.baseForm.formItems = arr.concat(...arrPic)
          this.baseInfo.newsContent = ''
          this.baseInfo.files = null
        }
      },
      immediate: true
    }
  },
  created() {
    const { id } = this.$route.query
    if (id) {
      this.isEdit = true
      this.getDetail()
    } else {
      this.isEdit = false
    }
    this.newMsgColums()
    this.newMsgTopics()
  },
  methods: {
    preview() {
      this.$router.push({ path: '/newsCenter/myNews/view', query: { id: this.baseInfo.id } })
    },
    async doGetContractByPage(params) {
      params.id = this.baseInfo.id
      const resp = await this.$commonGet('newsCenter', 'newProcessVersion', {
        ...params
      })
      if (resp.code === 200 && resp.result) {
        return {
          rows: resp.result?.rows ?? [],
          total: resp.result?.total ?? 0
        }
      } else {
        return {
          rows: [],
          total: 0
        }
      }
    },
    dialogReset() {
      this.dialogOption.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
    },
    dialogCancel() {
      this.dialogOption.formData = {}
    },
    cancel() {
      this.$router.go(-1)
    },
    handleImageUpdate(val, index) {
      this.baseInfo.imageModels[index].images = val
    },
    newMsgColums() {
      this.$commonGet('newsCenter', 'newMsgColums').then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.ColumsList = res.result
        }
      })
    },
    handleSubmitBtnClick(val) {
      this.$commonPost('newsCenter', 'newProcessTask', val).then(res => {
        if (res.code === 200) {
          this.$commonPost('newsCenter', 'newProcessEdit', this.baseInfo).then(resp => {
            if (resp.code === 200) {
              this.$message.success('操作成功')
              this.cancel()
            }
          })
        }
      })
    },
    newMsgTopics() {
      this.$commonGet('newsCenter', 'newMsgTopics').then(res => {
        if (res.code === 200) {
          this.baseForm.listTypes.TopicsList = res.result
        }
      })
    },
    imglist(val) {
      this.contentImgList.push(val)
    },
    add() {
      this.baseInfo.imageModels.push({})
    },
    approveV() {
      this.$refs['tr-table-dialog'].show()
    },
    top(val) {
      const element = this.baseInfo.imageModels.splice(val, 1)[0] // 移除当前元素
      this.baseInfo.imageModels.splice(val - 1, 0, element) // 在上面插入当前元素
    },
    bottom(val) {
      const element = this.baseInfo.imageModels.splice(val, 1)[0] // 移除当前元素
      this.baseInfo.imageModels.splice(val + 1, 0, element) // 在下面插入当前元素
    },
    del(val) {
      this.baseInfo.imageModels.splice(val, 1)
    },
    charCount(val) {
      this.contentCount = val
    },
    getDetail() {
      const api = this.$route.query.type === 'versionNo' ? 'newProcessVersion' : 'newProcessDetail'
      this.$commonGet('newsCenter', api, { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.contentImgList = res.result.images
          this.baseInfo = res.result
        }
      })
    },
    filterImageList(htmlString, imageList) {
      // Step 1: 提取所有 img 标签的 src
      const imgTagRegex = /<img[^>]+src="([^">]+)"/g
      const imgSrcList = []
      let match

      while ((match = imgTagRegex.exec(htmlString)) !== null) {
        imgSrcList.push(match[1]) // 将匹配的 src 放入 imgSrcList
      }

      // Step 2: 过滤 imageList，根据 src 是否存在于 imgSrcList 中来保留或删除

      const filteredImageList = imageList.filter(image => imgSrcList.includes('/' + image.fileUri))

      return filteredImageList
    }
  }
}
</script>
<style scoped>
.footer {
  margin: 15px;
  text-align: center;
}
</style>
