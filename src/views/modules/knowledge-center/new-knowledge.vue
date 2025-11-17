<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div v-show="!ifPreview">
      <div class="top-title">
        <span class="span-title">新建知识</span>
        <div class="btnList">
          <el-button @click="backToList">返回</el-button>
          <el-button @click="preview">预览</el-button>
          <el-button v-if="ifSave" type="primary" @click="save">保存</el-button>
          <el-button type="primary" @click="send">发布</el-button>
        </div>
      </div>
      <div class="padding30">
        <el-form ref="newItemForm" :rules="rules1" :model="form">
          <div class="girdBox">
            <!-- 顶部区域 -->
            <div class="title-input">
              <el-form-item prop="title" label="标题">
                <div class="input-item">
                  <!-- <span class="input-title">标题</span> -->
                  <el-input v-model="form.title" placeholder="请输入标题" maxlength="64" minlength="1"></el-input>
                </div>
              </el-form-item>
            </div>
            <div class="getuser-input">
              <el-form-item ref="catalogueList" prop="catalogueList" label="目录">
                <div class="input-item">
                  <!-- <span class="input-title" >目录</span> -->
                  <!-- <el-input v-model="form.catalogue" placeholder="请输入目录" maxlength="99" minlength="1"></el-input> -->
                  <new-catalogy v-model="form.catalogueList" style="flex: 1" dialog-width="400px" @getOrgInfo="getOrgInfo"></new-catalogy>
                </div>
              </el-form-item>
            </div>
            <div class="checkAuthority">
              <el-checkbox v-model="inheritFlag">知识权限与目录权限一致</el-checkbox>
            </div>
            <div v-if="!inheritFlag" class="setAuthority">
              <span>自定义权限</span>
              <el-button type="text" @click="settingOpen()">设置</el-button>
            </div>
            <div class="tabel-input">
              <el-form-item>
                <div class="input-item">
                  <span class="input-title" style="font-weight: 700">标签</span>
                  <!-- <el-input v-model="form.catalogue" placeholder="请输入标签" maxlength="99" minlength="1"></el-input> -->
                  <new-label v-model="form.labelList" style="flex: 1" dialog-width="350px" :multiple="true"></new-label>
                </div>
              </el-form-item>
            </div>
            <!-- <div class="ifComment">
            <span>允许评论</span>
            <el-switch v-model="commentFlag"> </el-switch>
          </div> -->
          </div>
        </el-form>
        <el-form>
          <base-big-size-upload-new
            v-model="fileList"
            :file-list2="fileList2"
            title="附件"
            :file-size="200"
            show-upload
            accept="."
            no-accept=".exe"
            no-accept2=".exe,.png,.jpge,.jpg,.dwg,.rar,.zip,.avi,.mp4,.rmvb"
            accept2="."
            :is-knowledge="true"
            style="padding-top: 10px"
            :if-show-accept2="true"
            @updateFileData="setFile"
            @updateFileData2="setFile2"
          ></base-big-size-upload-new>
        </el-form>
        <!-- 邮件内容富文本编辑 -->
        <tinymce-editor ref="editor" v-model="content"> </tinymce-editor>
        <custom-authority
          ref="customAuthority"
          :catalogy-details="catalogyDetails"
          :setting-authority="settingAuthority"
          :inherit-flag="inheritFlag"
          @resetSettingAuthority="resetSettingAuthority()"
          @getAuthority="getAuthority"
        ></custom-authority>
      </div>
    </div>
    <div v-show="ifPreview">
      <div class="page" style="padding: 0">
        <div class="top-title">
          <span class="span-title"
            >知识预览
            <div class="btnList">
              <el-button @click="ifPreview = false">返回</el-button>
            </div>
          </span>
        </div>
        <div style="width: 100%; flex: 1">
          <main-text
            ref="mainText"
            :text-data="previewData.textData ? previewData.textData : {}"
            :onlyoffice-show="true"
            :main-text-attach="previewData.mainTextAttach"
            @empty="empty()"
          ></main-text>
          <bottom-attachment
            :file-attach-list="previewData.fileAttachList"
            :onlyoffice-show="true"
            :immediately-display-list="previewData.mainTextAttach"
          ></bottom-attachment>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import TinymceEditor from '@/components/TinyEditor'
import { quillEditor } from 'vue-quill-editor'
import BaseBigSizeUploadNew from '@/components/BaseBigSizeUploadNew'
import AccessoryUploadEmail from '@/components/AccessoryUploadEmail.vue'
import { userBussOrganName } from '@jxcc/tr-plugin-api'
import { getDictionaryListFromType, getDictName } from '@/utils'
import { deepAssign } from '@antv/g2plot/lib/utils'
import BaseMutUserChoiceEmail from '@/components/BaseMutUserChoiceEmail.vue'
import BaseOrganizationChoiceEmail from '@/components/BaseOrganizationChoiceEmail.vue'
import BaseLabelChoiceKnowledge from '@/components/BaseLabelChoiceKnowledge.vue'
import newLabel from '@/components/newLabel.vue'
import newCatalogy from '@/components/newCatalogy.vue'
import BaseBigSizeUpload from '@/components/base/BaseBigSizeUpload'
import customAuthority from './compoent/customAuthority.vue'

import mainText from './compoent/mainText.vue'
import bottomAttachment from './compoent/bottomAttachment.vue'
export default {
  name: 'new-knowledge',
  components: {
    quillEditor,
    AccessoryUploadEmail,
    BaseBigSizeUploadNew,
    TinymceEditor,
    userBussOrganName,
    BaseMutUserChoiceEmail,
    BaseOrganizationChoiceEmail,
    BaseBigSizeUpload,
    customAuthority,
    BaseLabelChoiceKnowledge,
    newLabel,
    newCatalogy,
    mainText,
    bottomAttachment
  },
  data() {
    return {
      inheritFlag: true,
      // commentFlag: false,
      ifPreview: false,
      form: {
        title: '',
        catalogueList: this.$route.query.catalogyId ? this.$route.query.catalogyId : null,
        labelList: null
      },
      previewData: {},
      style: 'new',
      getuser: '',
      department: '',
      ifEndorsement: true,
      ifTransmit: true,
      shareFeedback: true,
      attentionReply: true,
      regularRelease: false,
      sendMessageUser: false,
      content: '',
      fileList: [],
      fileList2: [],
      // userList: [],
      userNameList: [],
      receiveUserNos: [],
      // depList: [],
      deptNameList: [],
      templateContent: '',
      // userChoiceVisible: false,
      // depChoiceVisible: false
      btnId: this.$route.query.knowledgeId ? this.$route.query.knowledgeId : null,
      ifForward: this.$route.query.ifForward ? this.$route.query.ifForward : null,
      ifSave: this.$route.query.route && this.$route.query.route == 'manageList' ? false : true,
      ifForwardSaveFirst: null,
      ruleType: 0,
      settingAuthority: {},
      catalogyDetails: null,
      backWithId: null,
      ifGetAuthority: false,
      rules1: {
        title: [{ message: '标题不为空', required: true, trigger: 'blur' }],
        catalogueList: [{ required: true, message: '目录不为空', trigger: 'blur' }]
      }
    }
  },
  watch: {
    btnId: {
      handler(val) {
        if (val) {
          this.$commonGet('knowledge', 'knowledgeGetOneById', { id: val }).then(res => {
            if (res.code == 200) {
              this.backWithId = res?.result ?? null
              if (res.result) {
                //标题
                this.form.title = res.result?.name
                //目录
                this.form.catalogueList = res.result.catalogyId ? res.result.catalogyId : null
                //标签
                this.form.labelList = res.result?.labelIdList ?? null
                //允许评论
                // this.commentFlag = res.result.commentFlag ? true : false
                //是否继承权限
                this.inheritFlag = res.result.inheritFlag ? true : false
                //内容
                this.content = res.result?.content
                this.fileList = res.result?.fileAttachList ?? []
                // this.fileList.map(item => {
                //   item.filePath = '/' + item.filePath
                // })
                this.fileList2 = res.result?.immediatelyDisplayList ?? []
                // this.fileList2.map(item => {
                //   item.filePath = '/' + item.filePath
                // })
                this.settingAuthority = {}
                this.settingAuthority.viewType = res.result?.viewType
                this.settingAuthority.inheritFlag = res.result?.inheritFlag
                this.settingAuthority.operateTypeList = res.result?.operateTypeList
                this.settingAuthority.viewOrgIdList = res.result?.viewOrgIdList
                this.settingAuthority.viewOrgNameList = res.result?.viewOrgNameList
                this.settingAuthority.viewOrgIsnList = res.result?.viewOrgIsnList
                this.settingAuthority.viewUserIdList = res.result?.viewUserIdList
                this.settingAuthority.viewUserNameList = res.result?.viewUserNameList
                this.ifGetAuthority = true
              }
            }
          })
        } else {
          this.style = 'new'
          this.contentReset()
          this.form.catalogueList = this.$route.query.catalogyId ? this.$route.query.catalogyId : null
        }
      },
      immediate: true
    },
    $route: {
      handler(to, from) {
        console.log('route', to, from)
        if (!to.query.knowledgeId) {
          this.style = 'new'
          this.btnId = null
        }
      },
      immediate: true
    },
    'form.catalogueList': {
      handler(newValue, oldValue) {
        if (newValue && newValue !== '') {
          this.$nextTick(() => {
            this.$refs.catalogueList.clearValidate()
          })
          this.$commonGet('knowledge', 'catalogyGetOneById', { id: Number(newValue) }).then(res => {
            if (res.code == 200) {
              this.catalogyDetails = res?.result ?? null
            }
          })
        } else {
          this.catalogyDetails = null
        }
      },
      immediate: true
    }
  },
  deactivated() {
    this.contentReset()
  },
  methods: {
    setFile(val) {
      console.log(this.fileList)
    },
    resetSettingAuthority() {
      this.settingAuthority = {
        userAuthority: 'some',
        operateTypeList: [],
        userList: [],
        depList: []
      }
      this.ifGetAuthority = false
    },

    getOrgInfo(val) {
      this.resetSettingAuthority()
    },
    setFile2(val) {
      this.fileList2 = val
      console.log('fileList2', val)
    },
    getParam() {
      let param = {
        //标题
        name: this.form.title,
        //目录
        catalogyId: this.form.catalogueList,
        //标签
        labelIdList: this.form.labelList,
        //允许加签
        // commentFlag: this.commentFlag ? 1 : 0,
        //是否继承权限
        //内容
        content: this.content,
        //附件列表
        fileAttachList: this.fileList
          ? this.fileList.map(i => {
              return { ...i, type: 0 }
            })
          : [],
        //即传即显文件
        immediatelyDisplayList: this.fileList2.map(i => {
          return { ...i, type: 1 }
        })
        // this.fileList2 && Array.isArray(this.fileList2) && this.fileList2.length ? { ...this.fileList2[0], type: 0 } : null
      }
      if (!this.inheritFlag) {
        param = { ...param, ...this.settingAuthority }
      }
      if (this.btnId) {
        param.id = this.btnId
        if (this.backWithId) param = { ...this.backWithId, ...param }
      } else {
        param.publishByName = this.$store.getters.sysuser.name
      }
      return param
    },
    getAuthority(val) {
      this.ifGetAuthority = true
      this.settingAuthority.viewType = val.viewType
      this.settingAuthority.inheritFlag = val.inheritFlag
      this.settingAuthority.operateTypeList = val.operateTypeList
      this.settingAuthority.viewOrgIdList = val.viewOrgIdList
      this.settingAuthority.viewOrgNameList = val.viewOrgNameList
      this.settingAuthority.viewUserIdList = val.viewUserIdList
      this.settingAuthority.viewUserNameList = val.viewUserNameList
      this.settingAuthority.viewOrgIsnList = val.viewOrgIsnList
    },
    save() {
      const param = this.getParam()
      let path = 'save'
      if (this.btnId) {
        path = 'updateById'
      }
      param.inheritFlag = this.inheritFlag ? 1 : 0
      if (param.inheritFlag) {
        delete param.viewOrgIdList
        delete param.viewOrgNameList
        delete param.viewUserIdList
        delete param.viewUserNameList
        delete param.viewType
        delete param.operateTypeList
      }
      // console.log(filteredParam)
      // console.log(this.$store.getters.sysuser)
      // let path = 'newItem'
      // if (this.style == 'new' || (this.ifForward && this.ifForwardSaveFirst)) {
      //   path = 'newItem'
      // } else if (this.style == 'change') {
      //   path = 'updateItem'
      //   filteredParam.id = this.btnId
      //   // if (this.ifForward) {
      //   //   path = 'updateItem'
      //   //   filteredParam.id = this.btnId
      //   // }
      // }
      // this.ruleType = 0
      if (!this.inheritFlag && !this.ifGetAuthority) {
        this.$message.warning('自定义知识目录权限必须配置')
        return false
      }
      this.$nextTick(function () {
        this.$refs['newItemForm'].validate(valid => {
          if (valid) {
            this.$commonPost('knowledge', path, param).then(res => {
              if (res.code == 200) {
                this.$message.success(`知识${param.name}已保存`)
                if (res.result) {
                  this.$refs['newItemForm'].clearValidate()
                  this.style == 'change'
                  this.btnId = res.result
                  this.$router.push({
                    name: 'myKnowledge',
                    query: { tab: 'myDraft' }
                  })
                }
              }
            })
          } else {
            return false
          }
        })
      })
    },
    send() {
      const param = this.getParam()
      const path = 'publish'
      if (!this.inheritFlag && !this.ifGetAuthority) {
        this.$message.warning('自定义知识目录权限必须配置')
        return false
      }
      param.inheritFlag = this.inheritFlag ? 1 : 0
      if (param.inheritFlag) {
        delete param.viewOrgIdList
        delete param.viewOrgNameList
        delete param.viewUserIdList
        delete param.viewUserNameList
        delete param.viewType
        delete param.operateTypeList
      }
      this.$nextTick(function () {
        this.$refs['newItemForm'].validate(valid => {
          if (valid) {
            this.$commonPost('knowledge', path, param).then(res => {
              if (res.code == 200) {
                this.$refs['newItemForm'].clearValidate()
                this.$message.success('发布成功')
                if (this.$route.query.route && this.$route.query.route == 'manageList') {
                  this.$router.push({
                    path: '/knowledgeCenter/knewledgeManageList'
                  })
                } else {
                  this.$router.push({
                    name: 'myKnowledge'
                  })
                }
                this.contentReset()
              }
            })
          } else {
            this.$message.warning('校验不通过')
            return false
          }
        })
      })

      // } else {
      //   if (!this.filteredParam?.title) {
      //     this.$message.warning(`请添加标题`)
      //   } else {
      //     this.$message.warning(`用户和部门必须选择一种`)
      //   }
      // }
    },
    //跳转事项详情
    toDetail(type) {
      const query = {
        type: type
      }
      // if (type == 'preview') {
      //   sessionStorage.setItem('previewKnowledge', JSON.stringify(this.getParam()))
      // }
      this.$router.push({
        path: '/knowledgeCenter/knowledgeView',
        query: query
      })
    },
    preview() {
      this.ifPreview = true
      const parsedData = this.getParam()
      this.previewData.textData = parsedData
      this.previewData.ifCollect = parsedData?.favorFlag ?? false
      if (this.previewData.textData.immediatelyDisplayList && this.previewData.textData.immediatelyDisplayList.length)
        this.mainTextAttachView(this.previewData.textData.immediatelyDisplayList[0])
      if (this.previewData.textData.fileAttachList && this.previewData.textData.fileAttachList.length)
        this.previewData.fileAttachList = this.previewData.textData.fileAttachList
      else this.previewData.fileAttachList = []
    },
    empty() {
      setTimeout(() => {
        document.getElementById('mainText').click()
      }, 1000)
    },
    mainTextAttachView(val) {
      this.previewData.mainTextAttach = val
      this.$nextTick(() => {
        this.$refs.mainText.previewFile(val)
      })
    },
    settingOpen() {
      if (this.form.catalogueList) {
        this.$refs.customAuthority.open()
      } else {
        this.$message.warning('尚未选择目录，不能设置自定义权限')
      }
    },
    backToList() {
      if (this.$route.query.route && this.$route.query.route == 'manageList') {
        this.$router.push({
          path: '/knowledgeCenter/knewledgeManageList'
        })
      } else if (this.$route.query.type && this.$route.query.tab) {
        this.$router.push({
          path: '/knowledgeCenter/myKnowledge',
          query: {
            tab: this.$route.query.tab
          }
        })
      } else {
        this.$router.push({
          path: '/knowledgeCenter/knowledgeList'
        })
      }
    },
    contentReset() {
      this.form.title = ''
      this.form.catalogueList = null
      this.form.labelList = null
      // this.commentFlag = false
      this.inheritFlag = true
      this.content = ''
      this.fileList = []
      this.fileList2 = []
      this.settingAuthority = {}
      this.catalogyDetails = null
      this.ifGetAuthority = false
      this.backWithId = null
      this.$nextTick(() => {
        this.$refs['newItemForm'].clearValidate()
      })
      this.$forceUpdate()
    }
  }
}
</script>

<style lang="scss" scoped>
@import '~quill/dist/quill.core.css';
@import '~quill/dist/quill.snow.css'; // 或者 bubble主题
.buttonRow {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 10px;
}
.girdBox {
  width: 100%;
  height: 100%;
  font-size: 14px;
  line-height: 14px;
  display: grid;
  grid-gap: 16px 20px;
  align-items: center;
  grid-template-columns: auto 180px 150px;
  grid-template-rows: 32px 32px 32px;
  grid-template-areas:
    'title-input title-input  title-input'
    'catalogue checkAuthority setAuthority'
    'tabel-input  ifComment .';
  .title-input {
    grid-area: title-input;
  }
  .catalogue {
    grid-area: catalogue;
  }
  .checkAuthority {
    grid-area: checkAuthority;
  }
  .setAuthority {
    grid-area: setAuthority;
    span {
      margin-right: 10px;
    }
    .el-button {
      font-size: 14px;
    }
  }
  .tabel-input {
    grid-area: tabel-input;
  }
  .ifComment {
    grid-area: ifComment;
    span {
      margin-right: 20px;
    }
  }
  .input-item {
    display: flex;
    align-items: center;
    span {
      width: 50px;
      text-align: left;
    }
    .el-input {
      flex: 1;
    }
  }
  .send-save {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px; /* 图标和文字之间的间距，可自定义 */
    font-size: 14px;
    border: 1px solid #d7d7d7;
    i {
      font-size: 24px;
      color: #409eff;
    }
    &:hover {
      color: white;
      background-color: #409eff;
      cursor: pointer;
      i {
        color: white;
      }
    }
  }
  .input-title {
    height: 100%;
    text-align: center;
    line-height: normal;
  }
  .el-form-item {
    margin-bottom: 0px !important;
    ::v-deep .el-input__inner {
      height: 32px;
    }
  }

  .el-form-item.is-error {
    ::v-deep .el-input__inner {
      height: 25px;
    }
    margin-bottom: 10px;
  }
}
.page {
  min-height: calc(100vh - 48px - 52px);
  .padLand {
    min-width: 16px;
    max-width: 16px;
    height: 72px;
    padding: 2px 2px 2px 2px;
    margin: auto 0px;
    background-color: rgba(129, 211, 248, 0.18);
    box-sizing: border-box;
    &:hover {
      cursor: pointer;
    }
    .triangle-left {
      position: relative;
      width: 0;
      height: 0;
      border-top: 20px solid transparent;
      border-bottom: 20px solid transparent;
      border-right: 8px solid #bcbcbc; /* 将'#000'替换为你想要的颜色 */
      display: inline-block;
      left: 2px;
      top: 14px;
    }
    .triangle-right {
      position: relative;
      width: 0;
      height: 0;
      border-top: 20px solid transparent;
      border-bottom: 20px solid transparent;
      border-left: 8px solid #bcbcbc; /* 将'#000'替换为你想要的颜色 */
      display: inline-block;
      left: 2px;
      top: 14px;
    }
  }
}
.el-form-item.is-required .el-form-item__label:before {
  content: '*';
  color: red;
  margin-right: 4px;
}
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
