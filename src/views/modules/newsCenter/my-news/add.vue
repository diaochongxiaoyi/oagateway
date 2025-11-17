<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <div v-if="!previewType">
      <div class="top-title">
        <span class="span-title">{{ $route.query.id ? '编辑新闻' : '新建新闻' }}</span>
        <div class="btnList">
          <el-button v-if="$route.fullPath != '/newsCenter/newsRelease'" @click="cancel">返 回</el-button>
          <el-button @click="preview()">预 览</el-button>
          <el-button type="primary" @click="save()">保 存</el-button>
          <el-button type="primary" @click="newsSubmit('public')">仅发布OA</el-button>
          <el-button type="primary" @click="newsSubmit('connect')">联合发布官网</el-button>
        </div>
      </div>
      <tr-block-form
        ref="baseInfoForm"
        style="padding: 10px 30px"
        label-width="auto"
        :data="baseInfo"
        :span-size="3"
        :form-items="baseForm.formItems"
        :list-types="baseForm.listTypes"
        :rules="rules"
      >
        <template #xwnr>
          <tinymce-editor ref="editor" v-model="baseInfo.newsContent" @imglist="imglist" @charCount="charCount"> </tinymce-editor>
          <div style="color: rgb(138 138 138)">（字数统计：全文共计{{ contentCount + baseInfo.title.length }}字）</div>
        </template>
        <template #ztxw>
          <el-button type="primary" @click="add()">新增</el-button>
          <div v-for="(item, index) in baseInfo.imageModels" :key="index" style="display: flex; margin-top: 10px">
            <accessory-upload-pic
              v-model="item.images"
              style="margin-bottom: 20px"
              accept=".jpg,.jpeg,.png,.gif"
              title=""
              :limit="1"
              :tips="false"
              :btn-upload-style="false"
              @updateFileData="handleImageUpdate($event, index)"
            />
            <div style="margin-left: 20px; width: 60px">描述：</div>
            <el-input v-model="item.desc" type="textarea" placeholder="请输入内容" maxlength="2000" :rows="5"> </el-input>
            <div style="width: 60px; text-align: center; margin-top: 10px">
              <el-button
                :disabled="index === baseInfo.imageModels.length - 1"
                type="primary"
                icon="el-icon-bottom"
                circle
                @click="bottom(index)"
              ></el-button>
              <el-button
                :disabled="index === 0"
                type="primary"
                style="margin: 0 auto"
                icon="el-icon-top"
                circle
                @click="top(index)"
              ></el-button>
              <el-button
                type="danger"
                :disabled="baseInfo.imageModels.length === 1"
                style="margin: 0 auto"
                icon="el-icon-delete"
                circle
                @click="del(index)"
              ></el-button>
            </div>
          </div>
        </template>
      </tr-block-form>
    </div>
    <div v-if="previewType" class="page" style="padding: 0">
      <div class="top-title">
        <span class="span-title"
          >新闻预览
          <div class="btnList">
            <el-button @click="previewType = false">返回</el-button>
          </div>
        </span>
      </div>
      <div style="display: flex; min-width: 1000px">
        <div style="min-width: 80%; flex: 1; padding-bottom: 20px">
          <main-text ref="mainText" :news-type="baseInfo.type" :text-data="baseInfo"></main-text>
          <bottom-attachment v-if="baseInfo.type === 'normal'" :files="baseInfo.files"></bottom-attachment>
        </div>
      </div>
    </div>
    <!-- TODO 发起后的后续处理 -->
    <el-dialog title="人员选择" :visible.sync="diaVisible" :show-close="false" :close-on-press-escape="false" :close-on-click-modal="false">
      <div class="dialog">
        <approve-form
          ref="approveForm"
          :radio-array="workflowInfo.btnList"
          :workflow-info="workflowInfo"
          :is-start-node="true"
          :hide-choose-path-slot="true"
          :org-list="orgList"
          @handleSubmitAudit="submit"
        >
        </approve-form>
        <div class="footer" style="text-align: right">
          <el-button @click="saveBack">取消</el-button>
          <el-button type="primary" @click="submityAudit">提交</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import BottomAttachment from '../opreate/bottomAttachment.vue'
import MainText from '../opreate/mainText.vue'
import OpreateBtnList from '../opreate/opreateBtnList.vue'
import TinymceEditor from '@/components/TinyEditor'
import CardTitle from '@/components/CardTitleNewStyle.vue'
import AccessoryUpload from '@/components/AccessoryUpload'
import AccessoryUploadPic from '../opreate/AccessoryUpload'
import BaseAmount from '@/components/base/BaseAmount/BaseAmount'
import { getDictionaryListFromType } from '@/utils'
import BaseOrganizationChoice from '@/components/base/BaseOrganizationChoice/BaseOrganizationChoice.vue'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import ApproveForm from '@/views/modules/collaborative-approval/components/ApproveForm.vue'
export default {
  name: 'add',
  components: {
    GatewayUserChoice,
    CardTitle,
    BaseAmount,
    OpreateBtnList,
    MainText,
    AccessoryUpload,
    TinymceEditor,
    BaseOrganizationChoice,
    AccessoryUploadPic,
    BottomAttachment,
    ApproveForm
  },
  data() {
    return {
      workflowInfo: {},
      diaVisible: false,
      orgList: [],
      cardTitleName: '预览',
      isEdit: false,
      contentCount: 0,
      previewType: false,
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
        cmsFlag: null,
        ownerOrganCode: '',
        ownerOrganName: '',
        slevel: '',
        newsContent: '',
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
            type: 'input',
            bind: {
              maxlength: 200
            },
            span: 1.5
          },
          {
            label: '新闻副标题：',
            prop: 'subtitle',
            type: 'input',
            bind: {
              maxlength: 200
            },
            span: 1.5
          },
          {
            label: '新闻栏目：',
            prop: 'columnId',
            type: 'select',
            listTypeName: 'ColumsList',
            span: 1
          },
          {
            label: '主题词',
            prop: 'subjectWord',
            type: 'input',
            bind: {
              maxlength: 30
            },
            span: 1
          },
          {
            label: '新闻类型：',
            prop: 'type',
            type: 'select',
            disabled: this.$route.query.id,
            listTypeName: 'newsType',
            span: 1
          },
          {
            label: '新闻专题：',
            prop: 'topicId',
            type: 'select',
            listTypeName: 'TopicsList',
            span: 1
          },
          {
            label: '来源',
            prop: 'newsSource',
            type: 'input',
            bind: {
              maxlength: 30
            },
            span: 1
          },
          {
            label: '编辑',
            prop: 'editUserIds',
            component: GatewayUserChoice,
            bind: {
              orgId: 1,
              multiple: true
            },
            type: 'input',
            span: 1
          },
          {
            label: '文稿单位：',
            prop: 'wordUnitId',
            component: BaseOrganizationChoice,

            event: {
              change: e => {}
            },
            type: 'input',
            span: 1
          },
          {
            label: '文稿作者',
            prop: 'wordUserIds',
            component: GatewayUserChoice,
            bind: {
              multiple: true
            },
            type: 'input',
            span: 1
          },
          {
            label: '图稿单位：',
            prop: 'imageUnitId',
            component: BaseOrganizationChoice,

            event: {
              change: e => {}
            },
            type: 'input',
            span: 1
          },
          {
            label: '图片作者',
            prop: 'imageUserIds',
            component: GatewayUserChoice,
            bind: {
              orgId: 1,
              multiple: true
            },
            type: 'input',
            span: 1
          },
          // {
          //   label: '所属单位：',
          //   prop: 'ownerOrganId',
          //   component: BaseOrganizationChoice,

          //   event: {
          //     change: e => {
          //       this.baseInfo.ownerOrganCode = e.obj.snumber
          //       this.baseInfo.ownerOrganName = e.obj.orgname || e.obj.snameL2
          //       this.baseInfo.slevel = e.obj.slevel
          //     }
          //   },
          //   type: 'input',
          //   span: 1
          // },

          // {
          //   label: '作者：',
          //   prop: 'author',
          //   type: 'input',
          //   bind: {
          //     maxlength: 30
          //   },
          //   span: 1
          // },

          {
            label: '首页缩略图：',
            component: AccessoryUpload,
            prop: 'coverFile',
            bind: {
              title: '',
              limit: 1,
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
            label: '附件',
            component: AccessoryUpload,
            prop: 'files',
            bind: {
              title: ''
            },
            event: {
              updateFileData: val => {
                this.baseInfo.files = val
              }
            },
            span: 3
          },
          {
            label: '新闻内容：',
            prop: 'xwnr',
            slotName: 'xwnr',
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
  mounted() {
    const { id } = this.$route.query
    if (id) {
      this.isEdit = true
      this.getDetail()
    } else {
      this.isEdit = false
    }
    this.newMsgColums()
    this.newMsgTopics()
    this.getOrganList()
  },
  methods: {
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
      this.$commonGet('newsCenter', 'newMsgDetail', { id: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          this.contentImgList = res.result.images || []
          this.baseInfo = res.result
        }
      })
    },
    preview() {
      this.previewType = true
      // localStorage.setItem('previewData', JSON.stringify(this.baseInfo))
      // // window.open('/newsCenter/myNews/view?menu=preview', '_blank')
      // this.$router.push({
      //   path: '/newsCenter/myNews/view',
      //   query: {
      //     menu: 'preview'
      //   }
      // })
    },
    removeProtocol(url) {
      // 正则表达式匹配协议部分并去掉
      return url.replace(/src="https?:\/\/[^/]+(\/group1[^"]+)"/g, 'src="$1"')
    },
    filterImageList(htmlString, imageList) {
      htmlString = this.removeProtocol(htmlString)
      // Step 1: 提取所有 img 标签的 src
      const imgTagRegex = /<img[^>]+src="([^">]+)"/g
      const imgSrcList = []
      let match

      while ((match = imgTagRegex.exec(htmlString)) !== null) {
        imgSrcList.push(match[1]) // 将匹配的 src 放入 imgSrcList
      }

      // Step 2: 过滤 imageList，根据 src 是否存在于 imgSrcList 中来保留或删除

      const filteredImageList = imageList && imageList.filter(image => imgSrcList.includes('/' + image.fileUri))

      return filteredImageList
    },
    save() {
      if (this.baseInfo.title === '') {
        this.$message.warning('请填写标题')
        return false
      }
      this.baseInfo.wordCount = this.contentCount + this.baseInfo.title.length
      //图片数量
      let filteredList
      if (this.baseInfo.newsContent != '') {
        filteredList = this.filterImageList(this.baseInfo.newsContent, this.contentImgList)
      }

      this.baseInfo.images = filteredList

      const api = this.isEdit ? 'newMsgUpdate' : 'newMsgSave'
      this.$commonPost('newsCenter', api, this.baseInfo).then(res => {
        if (res && res.code === 200) {
          this.$message.success('操作成功！')
          this.$router.go(-1)
        }
      })
    },
    newsSubmit(type) {
      this.$refs['baseInfoForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          //文字数量
          this.baseInfo.wordCount = this.contentCount + this.baseInfo.title.length
          //图片数量
          let filteredList
          if (this.baseInfo.newsContent != '') {
            filteredList = this.filterImageList(this.baseInfo.newsContent, this.contentImgList)
          }

          this.baseInfo.images = filteredList
          const image =
            this.baseInfo.imageModels &&
            this.baseInfo.imageModels.every(item => {
              return item.images
            })
          if (!image && this.baseInfo.type != 'normal') {
            this.$message.warning('组图新闻请上传图片')
            return false
          }
          this.baseInfo.cmsFlag = type === 'public' ? '0' : '1'
          this.$commonPost('newsCenter', 'newMsgSubmit', this.baseInfo).then(res => {
            if (res && res.code === 200) {
              if (res.result.processKey) {
                this.getxml(res)
              } else {
                this.$message.success('操作成功！')
                this.$router.go(-1)
              }
            }
          })
        }
      })
    },
    saveBack() {
      this.diaVisible = false
    },
    //点击提交
    submityAudit() {
      this.$refs.approveForm.submit()
    },
    //通过不通过处理
    async submit(data) {
      const params = {
        ...data,
        businessKey: this.workflowInfo.businessKey,
        processKey: this.workflowInfo.processKey,
        btnList: this.workflowInfo.btnList,
        userId: this.$store.getters.userId,
        taskId: this.workflowInfo.taskId,
        subProcessKey: this.workflowInfo.subProcessKey,
        sendTodoFlag: true // 发送待办
      }
      // 下个节点是会签的处理
      if (data.assigneeList && params.btnList && params.btnList.length > 0) {
        const assigneeList = (Array.isArray(data.assigneeList) ? data.assigneeList : data.assigneeList.split(',')).map(String)
        params.btnList[0].params = {
          assigneeList
        }
      }
      if (!params.toUserId || (Array.isArray(params?.toUserId) && params.toUserId.length === 0)) {
        params.toUserId = null
      }

      let formData = null
      if (this.$refs.trFormBuilderRef) {
        formData = this.$refs.trFormBuilderRef.getPlainFormData()
        if (formData) {
          params.formData = formData
        }
      }

      if (this.workflowInfo.formDataId) {
        const formInfo = {
          entityId: this.workflowInfo.formDataId,
          formCode: this.saveModel.formCode,
          formVersion: this.saveModel.formVersion,
          sysId: this.saveModel.sysId
        }
        const resp = await this.$commonGet('form-design', 'getFormData', formInfo)
        if (resp?.result) {
          params.formData = resp?.result
        }
      }
      this.$commonPost('newsCenter', 'newProcessTask', params)
        .then(resp => {
          if (resp && resp.code === 200) {
            this.$message.success('流程发起成功！')
            this.diaVisible = false
            this._saveBack()
          }
        })
        .catch(err => {
          console.log('err = ', err)
        })
    },
    // 校验是否弹用户弹窗
    getxml(res) {
      const _prams = {
        businessKey: res.result.businessKey,
        processKey: res.result.processKey,
        userId: this.$store.getters.userId,
        mode: 'view'
      }
      this.$commonGet('workflow-instance', 'initTaskAndXml', _prams).then(res => {
        if (res.result && res.result.isStartNode) {
          this.workflowInfo = res.result.init || {}
          this.diaVisible = true
        } else {
          this.$message.success('操作成功！')
          this.$router.go(-1)
        }
      })
    },
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          if (res.code === 200) {
            this.orgList = res?.result?.organIdList ?? []
          }
        })
      }
    }
  }
}
</script>
<style scoped lang="scss">
.top-title {
  position: relative;
  display: flex;
  .span-title {
    flex: 1;
  }
  .btnList {
    position: absolute;
    right: 25px;
    top: 50%;
    transform: translateY(-50%);
    margin-bottom: 0;
    display: flex;
    gap: 10px;
  }
}
</style>
