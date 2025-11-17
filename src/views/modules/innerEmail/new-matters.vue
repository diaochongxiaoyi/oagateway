<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ (title = btnId ? '修改事项' : '新建事项') }}</span>
      <div class="btnList">
        <el-button v-if="btnId" @click="cancel">返回</el-button>
        <el-button type="primary" @click="save">保存</el-button>
        <el-button type="primary" @click="send">发送</el-button>
      </div>
    </div>
    <div class="paddingltr30">
      <!-- :rules="ruleType == 0 ? rules1 : rules1" -->
      <el-form ref="newItemForm" label-position="right" label-width="90px" :rules="rules1" :model="form">
        <div class="girdBox">
          <!-- 顶部区域 -->
          <!-- <div class="send send-save" @click="send"><i class="el-icon-s-promotion"></i>发2送</div> -->
          <!-- <div class="title input-title">标题</div> -->
          <el-form-item prop="title" label="标题：">
            <el-input v-model="form.title" placeholder="请输入标题" maxlength="99" minlength="1"></el-input>
          </el-form-item>
          <!-- <div class="getuser input-title"></div> -->

          <el-form-item
            ref="userList"
            label="收件人："
            prop="userList"
            :rules="
              ruleType == 1 && (!form.depList || (Array.isArray(form.depList) && form.depList.length == 0))
                ? rules2.userList
                : [{ require: false }]
            "
          >
            <gateway-user-choice
              v-model="form.userList"
              title="选择收件人"
              multiple
              :org-id="organIdList"
              :init-data="organList"
              @selectData="setUser"
            >
            </gateway-user-choice>
          </el-form-item>

          <el-form-item ref="depList" prop="depList" label="收件部门：">
            <gateway-organ-choice
              v-model="form.depList"
              title="选择收件部门"
              multiple
              :org-id="organIdList"
              :init-data="organList"
              @selectData="setDept"
            ></gateway-organ-choice>
          </el-form-item>
          <el-form-item ref="depList" prop="depList" label="发件设置：">
            <div style="margin-top: -6px">
              <div class="setting-land">
                <el-row style="display: flex; align-items: center; justify-content: start">
                  <el-checkbox v-model="ifEndorsement">允许加签</el-checkbox>
                  <el-checkbox v-model="ifTransmit">允许转发</el-checkbox>
                  <el-checkbox v-model="shareFeedback">共享意见反馈</el-checkbox>
                  <el-checkbox v-model="attentionReply">关注回复意见</el-checkbox>
                  <!-- <el-col :span="12" style="margin-left: 30px"
                ><el-switch v-model="regularRelease" active-color="#409eff"></el-switch
                ><span style="font-weight: 500; color: #606266">定时发布</span
                ><span v-show="!regularRelease" style="font-size: 9px"
                  >（设置定时发布后需要点击“发布”按钮才可生效，定时发布可能存在10分钟左右延时）</span
                ></el-col
              > -->
                  <!-- <div class="short-message-user">
                  <el-switch v-model="sendMessageUser" active-color="#409eff" style="margin-right: 10px"></el-switch
                  ><span>发送手机短信</span>
                </div> -->
                  <div style="margin-left: 30px">
                    <el-switch v-model="regularRelease" active-color="#409eff"></el-switch
                    ><span style="font-weight: 500; color: #606266; padding-left: 15px">定时发布</span
                    ><span v-if="!regularRelease" style="color: #606266; font-size: 12px"
                      >（需要点击“发布”按钮才可生效，可能存在10分钟左右延时）</span
                    >
                  </div>
                  <el-form-item
                    v-if="regularRelease"
                    ref="scheduleTime"
                    prop="scheduleTime"
                    class="scheduleTime"
                    :rules="regularRelease ? rules2.scheduleTime : [{ require: false }]"
                  >
                    <el-date-picker
                      v-model="form.scheduleTime"
                      type="datetime"
                      format="yyyy-MM-dd HH:mm"
                      class="picker"
                      value-format="yyyy-MM-dd HH:mm"
                      placeholder="选择日期"
                      style="width: 160px"
                      :picker-options="pickerOptions"
                    >
                    </el-date-picker>
                  </el-form-item>
                </el-row>
              </div>
            </div>
          </el-form-item>
        </div>
        <!-- <div class="setting input-title">设置</div> -->
      </el-form>
      <!-- <base-big-size-upload v-model="fileList" @updateFileData="setFile"></base-big-size-upload> -->
      <!-- 文件上传区域 -->
      <el-form label-width="100px">
        <base-big-size-upload-new
          v-model="fileList"
          :file-list2="fileList2"
          title="添加附件："
          :file-size="200"
          class="fj"
          show-upload
          no-accept=".exe"
          no-accept2=".exe,.png,.jpge,.jpg,.dwg,.rar,.zip,.avi,.mp4,.rmvb"
          accept="."
          accept2="."
          :if-show-accept2="true"
          @updateFileData="setFile"
          @updateFileData2="setFile2"
        ></base-big-size-upload-new>
      </el-form>
      <!-- 邮件内容富文本编辑 -->
      <tinymce-editor ref="editor" v-model="content" :if-template="true"> </tinymce-editor>
    </div>
  </div>
</template>
<script>
import CardTitleNew from '@/components/CardTitleNewStyle'
import TinymceEditor from '@/components/TinyEditor'
import { quillEditor } from 'vue-quill-editor'
import AccessoryUploadEmail from '@/components/AccessoryUploadEmail.vue'
import BaseBigSizeUploadNew from '@/components/BaseBigSizeUploadNew'
import { userBussOrganName } from '@jxcc/tr-plugin-api'
import { Base64SafeEncode, getDictionaryListFromType, getDictName, Base64SafeDecode } from '@/utils'
import { deepAssign } from '@antv/g2plot/lib/utils'
import BaseMutUserChoiceEmail from '@/components/BaseMutUserChoiceEmail.vue'
import BaseOrganizationChoiceEmail from '@/components/BaseOrganizationChoiceEmail.vue'
import BaseBigSizeUpload from '@/components/base/BaseBigSizeUpload'
import GatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import GatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
export default {
  name: 'new-matters',
  components: {
    CardTitleNew,
    quillEditor,
    AccessoryUploadEmail,
    TinymceEditor,
    userBussOrganName,
    BaseMutUserChoiceEmail,
    BaseOrganizationChoiceEmail,
    BaseBigSizeUpload,
    GatewayUserChoice,
    GatewayOrganChoice,
    BaseBigSizeUploadNew
  },
  props: {
    // ifChangeMatters: {
    //   require: true,
    //   default: false,
    //   type: Boolean
    // }
  },
  data() {
    const validateFutureUser = (rule, value, callback) => {
      console.log(rule, value, this.$store.getters.userId)
      if (!value) {
        callback(new Error('部门为空时用户为必填'))
      } else {
        // if (value == this.$store.getters.userId) {
        //   callback(new Error('请重新选择收件人'))
        // } else {
        callback()
        // }
      }
    }
    const validateFutureDate = (rule, value, callback) => {
      if (!value) {
        callback(new Error('请选择日期'))
      } else {
        const now = new Date()
        const selectedDate = new Date(value)
        console.log(now, selectedDate)
        if (selectedDate <= now) {
          callback(new Error('所选日期必须大于当前日期'))
        } else {
          callback()
        }
      }
    }
    return {
      organIdList: this.$store.state.user.buss_organ_id,
      organList: [],
      form: {
        title: '',
        userList: null,
        depList: null,
        //定时时间
        scheduleTime: null
      },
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
      btnId: this.$route.query.id ? this.$route.query.id : null,
      ifForward: this.$route.query.ifForward ? this.$route.query.ifForward : null,
      ifForwardSaveFirst: null,
      ruleType: 0,
      rules1: {
        title: [
          { required: true, message: '标题' },
          { min: 1, max: 99, message: '长度在 1 到 99个字符', trigger: 'blur' }
        ]
      },
      rules2: {
        title: [
          { required: true, message: '标题' },
          { min: 1, max: 99, message: '长度在 1 到 99个字符', trigger: 'blur' }
        ],
        // userList: [{ required: true, message: '部门为空时用户为必填', validator: validateFutureUser }],
        userList: [{ validator: validateFutureUser }],
        depList: [{ required: true, message: '用户为空时部门为必填', type: 'array' }],
        scheduleTime: [{ validator: validateFutureDate, trigger: 'blur' }]
      },
      pickerOptions: {
        disabledDate(time) {
          // return time.getTime() < Date.now() - 8.64e7
          return time.getTime() < Date.now() - 24 * 60 * 60 * 1000
        }
        // selectableRange: (() => {
        //   const data = new Date()
        //   const hour = data.getHours()
        //   const minute = data.getMinutes()
        //   const second = data.getSeconds() > 0 ? data.getSeconds() - 1 : '00'
        //   // return [`${hour}:${minute}:${second} - 23:59:59`]
        //   return [`${hour}:${minute}:${second} - 23:59:59`]
        // })()
      },
      orgList: null
    }
  },
  watch: {
    btnId: {
      handler(val) {
        if (val) {
          this.style = 'change'
          if (this.ifForward) {
            let url = ''
            let param = {}
            if (this.$route.query.type == 'done') {
              url = 'getItem'
              param = { docexFileId: val }
            } else {
              url = 'getItemDetail'
              param = { docexFileDetailId: val }
            }
            this.$commonGet('email', url, param).then(res => {
              if (res.code == 200) {
                console.log(res.result)
                if (res.result) {
                  this.form.title =
                    res.result.title && res.result.title.indexOf('FW:') === -1 ? 'FW:' + res.result?.title : res.result?.title
                  this.ifEndorsement = res.result.additionFlag ? true : false
                  this.ifTransmit = res.result.transpondFlag ? true : false
                  this.shareFeedback = res.result.shareFlag ? true : false
                  this.attentionReply = res.result.concernFlag ? true : false
                  this.regularRelease = res.result.scheduleFlag ? true : false
                  this.form.scheduleTime = res.result.scheduleFlag && res.result.scheduleTime ? res.result.scheduleTime : null
                  this.sendMessageUser = res.result.sendMessageFlag ? true : false
                  this.content = Base64SafeDecode(res.result?.content)
                  this.form.userList = res.result?.receiveUserIds
                  this.form.depList = res.result?.receiveDeptIds ? res.result?.receiveDeptIds.split(',') : null
                  this.userNameList = res.result?.receiveUserNames
                  this.receiveUserNos = res.result?.receiveUserNos
                  this.deptNameList = res.result?.receiveDeptNames
                  this.fileList = res.result?.fileAttachList
                  // this.fileList.map(item => {
                  //   item.filePath = '/' + item.filePath
                  // })
                  this.fileList2 = res.result?.immediatelyDisplayFile ? [res.result?.immediatelyDisplayFile] : []
                }
              }
              this.ifTransmit = true
            })
          } else {
            this.$commonGet('email', 'getDraftById', { id: val }).then(res => {
              if (res.code == 200) {
                console.log(res.result)
                if (res.result) {
                  this.form.title = res.result?.title
                  this.ifEndorsement = res.result.additionFlag ? true : false
                  this.ifTransmit = res.result.transpondFlag ? true : false
                  this.shareFeedback = res.result.shareFlag ? true : false
                  this.attentionReply = res.result.concernFlag ? true : false
                  this.regularRelease = res.result.scheduleFlag || res.result.scheduleTime ? true : false
                  this.form.scheduleTime = res.result.scheduleTime ? res.result.scheduleTime : null
                  this.sendMessageUser = res.result.sendMessageFlag ? true : false
                  this.content = Base64SafeDecode(res.result?.content)
                  this.form.userList = res.result?.receiveUserIds
                  this.form.depList = res.result?.receiveDeptIds ? res.result?.receiveDeptIds.split(',') : null
                  this.userNameList = res.result?.receiveUserNames
                  this.receiveUserNos = res.result?.receiveUserNos
                  this.deptNameList = res.result?.receiveDeptNames
                  this.fileList = res.result?.fileAttachList
                  // this.fileList.map(item => {
                  //   item.filePath = '/' + item.filePath
                  // })
                  this.fileList2 = res.result?.immediatelyDisplayFile ? [res.result?.immediatelyDisplayFile] : []
                }
              }
              // if (this.ifForward) {
              //   this.ifTransmit = true
              // } else {
              //   this.ifTransmit = false
              // }
            })
          }
        } else {
          this.style = 'new'
          // if (this.$route.query.knowledgeId) {
          //   console.log('knowledgeId')
          //   this.loadKnowledge()
          // }
        }
      },
      immediate: true
    },
    ifForward: {
      handler(val) {
        if (val) {
          this.ifTransmit = true
          this.ifForwardSaveFirst = true
        } else {
          // this.ifTransmit = false
          this.ifForwardSaveFirst = false
        }
      },
      immediate: true
    },
    content: {
      handler(val) {
        console.log('tinyval', val)
      },
      immediate: true
    },
    $route: function (to, from) {
      if (!to.query.id) {
        console.log('route')
        this.contentReset()
        this.style = 'new'
        this.btnId = null
      }
      // if (to.query.knowledgeId) {
      //   console.log('knowledgeId')
      //   this.loadKnowledge()
      // }
    },
    'form.userList': {
      handler(newValue, oldValue) {
        if (newValue && newValue !== '') {
          this.$nextTick(() => {
            this.$refs.depList.clearValidate()
          })
        }
      }
    },
    'form.depList': {
      handler(newValue, oldValue) {
        if (Array.isArray(newValue) && newValue.length > 0) {
          this.$nextTick(() => {
            this.$refs.userList.clearValidate()
          })
        }
      }
    },
    regularRelease: {
      handler(newValue, oldValue) {
        if (!newValue) {
          this.$nextTick(() => {
            this.$refs.scheduleTime.clearValidate()
          })
        }
      }
    }
  },
  created() {
    if (this.$route.query.processKey) {
      this.getByKey()
    }
    this.getOrganList()
  },
  activated() {
    if (this.$route.query.id && this.$route.query.id !== this.btnId) {
      this.btnId = this.$route.query.id ? this.$route.query.id : null
    } else {
      if (this.btnId) {
        this.style = 'change'
        if (this.ifForward) {
          let url = ''
          let param = {}
          if (this.$route.query.type == 'done') {
            url = 'getItem'
            param = { docexFileId: this.btnId }
          } else {
            url = 'getItemDetail'
            param = { docexFileDetailId: this.btnId }
          }
          this.$commonGet('email', url, param).then(res => {
            if (res.code == 200) {
              console.log(res.result)
              if (res.result) {
                this.form.title = res.result.title && res.result.title.indexOf('FW:') === -1 ? 'FW:' + res.result?.title : res.result?.title
                this.ifEndorsement = res.result.additionFlag ? true : false
                this.ifTransmit = res.result.transpondFlag ? true : false
                this.shareFeedback = res.result.shareFlag ? true : false
                this.attentionReply = res.result.concernFlag ? true : false
                this.regularRelease = res.result.scheduleFlag ? true : false
                this.form.scheduleTime = res.result.scheduleFlag && res.result.scheduleTime ? res.result.scheduleTime : null
                this.sendMessageUser = res.result.sendMessageFlag ? true : false
                this.content = res.result?.content
                this.form.userList = res.result?.receiveUserIds
                this.form.depList = res.result?.receiveDeptIds ? res.result?.receiveDeptIds.split(',') : null
                this.userNameList = res.result?.receiveUserNames
                this.receiveUserNos = res.result?.receiveUserNos
                this.deptNameList = res.result?.receiveDeptNames
                this.fileList = res.result?.fileAttachList
                // this.fileList.map(item => {
                //   item.filePath = '/' + item.filePath
                // })
                this.fileList2 = res.result?.immediatelyDisplayFile ? [res.result?.immediatelyDisplayFile] : []
              }
            }
            this.ifTransmit = true
          })
        } else {
          this.$commonGet('email', 'getDraftById', { id: this.btnId }).then(res => {
            if (res.code == 200) {
              console.log(res.result)
              if (res.result) {
                this.form.title = res.result?.title
                this.ifEndorsement = res.result.additionFlag ? true : false
                this.ifTransmit = res.result.transpondFlag ? true : false
                this.shareFeedback = res.result.shareFlag ? true : false
                this.attentionReply = res.result.concernFlag ? true : false
                this.regularRelease = res.result.scheduleFlag || res.result.scheduleTime ? true : false
                this.form.scheduleTime = res.result.scheduleTime ? res.result.scheduleTime : null
                this.sendMessageUser = res.result.sendMessageFlag ? true : false
                this.content = res.result?.content
                this.form.userList = res.result?.receiveUserIds
                this.form.depList = res.result?.receiveDeptIds ? res.result?.receiveDeptIds.split(',') : null
                this.userNameList = res.result?.receiveUserNames
                this.receiveUserNos = res.result?.receiveUserNos
                this.deptNameList = res.result?.receiveDeptNames
                this.fileList = res.result?.fileAttachList
                // this.fileList.map(item => {
                //   item.filePath = '/' + item.filePath
                // })
                this.fileList2 = res.result?.immediatelyDisplayFile ? [res.result?.immediatelyDisplayFile] : []
              }
            }
          })
        }
      } else {
        this.style = 'new'
        // this.contentReset()
      }
    }
  },
  deactivated() {
    this.contentReset()
  },
  methods: {
    async getByKey() {
      const param = {
        processKey: this.$route.query.processKey,
        businessKey: this.$route.query.businessKey,
        instanceId: this.$route.query.instanceId
      }
      this.$commonGet('workflow-instance', 'getByKey', param).then(res => {
        if (res.code === 200) {
          this.form.title = res.result.processInstanceTitle
          this.columns(res.result)
        }
      })
    },
    columns(val) {
      const param = {
        sysId: val.sysId,
        formCode: val.formCode,
        formVersion: val.formVersion,
        fullConfig: false
      }
      this.$commonGet('form-design', 'getFormColumnsInfo', param).then(res => {
        if (res.code === 200) {
          const columns = res.result.columns.filter(item => {
            return item.type === 'file-uploader'
          })
          const param1 = {
            sysId: val.sysId,
            formCode: val.formCode,
            formVersion: val.formVersion,
            entityId: val.formDataId
          }
          this.$commonGet('form-design', 'getFormData', param1).then(resp => {
            if (resp.code === 200) {
              const fileColumns = columns.map(item => {
                return item.fieldCode
              })
              const objectB = resp.result
              const nonEmptyValues = []
              for (const key in objectB) {
                if (objectB.hasOwnProperty(key) && fileColumns.includes(key)) {
                  // 检查键是否在数组A中
                  const value = objectB[key]
                  // 检查值是否为空（null, undefined, 空字符串, 空数组等）
                  if (value !== null && value !== undefined && value !== '' && (value.constructor !== Array || value.length > 0)) {
                    nonEmptyValues.push(value)
                  }
                }
              }
              // nonEmptyValues = nonEmptyValues.flat()

              const route = this.$route.query
              const formPdf = [
                {
                  fileName: '（表单）' + this.form.title + '.pdf',
                  filePath: route.filePath,
                  fileSize: route.fileSize,
                  fileType: route.fileType,
                  fileUri: route.fileUri
                }
              ]
              this.fileList = nonEmptyValues.flat().concat(...formPdf)
              debugger
              const workflowFile = JSON.parse(window.sessionStorage.getItem('workflowFile')) || []
              this.fileList = [...this.fileList, ...workflowFile]
            }
          })
        }
      })
    },
    setFile(val) {
      console.log(this.fileList)
    },
    setFile2(val) {
      console.log(val)
      this.fileList2 = val
    },
    setUser(val) {
      // this.userList = val
      // this.userList=val.map(i => i.username).join(',')
      if (val) {
        this.userNameList = val
          .filter(i => i.id != this.$store.getters.userId)
          .map(i => i.name)
          .join(',')
        this.receiveUserNos = val
          .filter(i => i.id != this.$store.getters.userId)
          .map(i => i.username)
          .join(',')
      } else {
        this.userNameList = val.map(i => i.name).join(',')
        this.receiveUserNos = val.map(i => i.username).join(',')
      }
    },
    setDept(val) {
      this.depList = val.map(i => i.id).join(',')
      this.deptNameList = val.map(i => i.snameL2).join(',')
    },
    slectTemplate(val) {
      this.content = val.templateContent
    },
    getParam() {
      const param = {
        //标题
        title: this.form.title,
        //允许加签
        additionFlag: this.ifEndorsement ? 1 : 0,
        //允许转发
        transpondFlag: this.ifTransmit ? 1 : 0,
        //共享意见反馈
        shareFlag: this.shareFeedback ? 1 : 0,
        //关注回复意见
        concernFlag: this.attentionReply ? 1 : 0,
        //是否定时发布
        scheduleFlag: this.regularRelease ? 1 : 0,
        //是否发送短信
        sendMessageFlag: this.sendMessageUser ? 1 : 0,
        //内容
        content: Base64SafeEncode(this.content),
        //附件列表
        fileAttachList: this.fileList
          ? this.fileList.map(i => {
              return { ...i, type: 0 }
            })
          : [],
        //即传即显文件
        immediatelyDisplayFile:
          this.fileList2 && Array.isArray(this.fileList2) && this.fileList2.length ? { ...this.fileList2[0], type: 0 } : null,
        //收件人
        receiveUserIds: this.form.userList,
        //收件人姓名
        receiveUserNames: Array.isArray(this.userNameList) ? this.userNameList.join(',') : this.userNameList,
        //收件人编号
        receiveUserNos: Array.isArray(this.receiveUserNos) ? this.receiveUserNos.join(',') : this.receiveUserNos,
        //收件部门
        receiveDeptIds: this.form.depList ? this.form.depList : null,
        //收件姓名
        receiveDeptNames: Array.isArray(this.deptNameList) ? this.deptNameList.join(',') : this.deptNameList,
        //定时时间
        scheduleTime: this.regularRelease ? this.form.scheduleTime : null,
        //发件人编号
        senderNo: this.$store.getters.sysuser?.username,
        //发件人公司id
        senderCompanyId: this.$store.getters.sysuser?.allDeptId[0]?.orgPathIds
          ? this.$store.getters.sysuser.allDeptId[0].orgPathIds.split('_')[2]
          : null,
        //发件人公司Name
        senderCompanyName: this.$store.getters.sysuser?.allDeptId[0]?.orgParentNames
          ? this.$store.getters.sysuser.allDeptId[0].orgParentNames.split('_')[2]
          : null,
        //发件人部门id
        senderDeptId: this.$store.getters.sysuser?.deptId,
        //发件人部门name
        senderDeptName: this.$store.getters.sysuser?.allDeptId[0]?.organName,
        //发件人id
        senderId: this.$store.getters.userId,
        //发件人name
        senderName: this.$store.getters.userName
      }
      return param
    },
    gerItemForword() {
      let url = ''
      let param = {}
      if (this.$route.query.type == 'done') {
        url = 'getItem'
        param = { docexFileId: this.btnId }
      } else {
        url = 'getItemDetail'
        param = { docexFileDetailId: this.btnId }
      }
      this.$commonGet('email', url, param).then(res => {
        if (res.code == 200) {
          console.log(res.result)
          if (res.result) {
            this.form.title = res.result?.title
            this.ifEndorsement = res.result.additionFlag ? true : false
            this.ifTransmit = res.result.transpondFlag ? true : false
            this.shareFeedback = res.result.shareFlag ? true : false
            this.attentionReply = res.result.concernFlag ? true : false
            this.regularRelease = res.result.scheduleFlag ? true : false
            this.form.scheduleTime = res.result.scheduleFlag && res.result.scheduleTime ? res.result.scheduleTime : null
            this.sendMessageUser = res.result.sendMessageFlag ? true : false
            this.content = res.result?.content
            this.form.userList = res.result?.receiveUserIds
            this.form.depList = res.result?.receiveDeptIds ? res.result?.receiveDeptIds.split(',') : null
            this.userNameList = res.result?.receiveUserNames
            this.receiveUserNos = res.result?.receiveUserNos
            this.deptNameList = res.result?.receiveDeptNames
            this.fileList = res.result?.fileAttachList
            // this.fileList.map(item => {
            //   item.filePath = '/' + item.filePath
            // })
            this.fileList2 = res.result?.immediatelyDisplayFile ? [res.result?.immediatelyDisplayFile] : []
          }
        }
        // this.$commonGet('email', 'getSenderFiles', { docexFileId: this.btnId }).then(res2 => {
        //   if (res.code == 200) {
        //     console.log(res2.result)
        //     this.fileList = res2.result
        //   }
        // })
        this.ifTransmit = true
      })
    },
    getDraft() {
      this.$commonGet('email', 'getDraftById', { id: this.btnId }).then(res => {
        if (res.code == 200) {
          console.log(res.result)
          if (res.result) {
            this.form.title = res.result?.title
            this.ifEndorsement = res.result.additionFlag ? true : false
            this.ifTransmit = res.result.transpondFlag ? true : false
            this.shareFeedback = res.result.shareFlag ? true : false
            this.attentionReply = res.result.concernFlag ? true : false
            this.regularRelease = res.result.scheduleFlag || res.result.scheduleTime ? true : false
            this.form.scheduleTime = res.result.scheduleTime ? res.result.scheduleTime : null
            this.sendMessageUser = res.result.sendMessageFlag ? true : false
            this.content = res.result?.content
            this.form.userList = res.result?.receiveUserIds
            this.form.depList = res.result?.receiveDeptIds ? res.result?.receiveDeptIds.split(',') : null
            this.fileList = res.result?.fileAttachList
            // this.fileList.map(item => {
            //   item.filePath = '/' + item.filePath
            // })
            this.fileList2 = res.result?.immediatelyDisplayFile ? [res.result?.immediatelyDisplayFile] : []
          }
        }
        // this.$commonGet('email', 'getSenderFiles', { docexFileId: this.btnId }).then(res2 => {
        //   if (res.code == 200) {
        //     console.log(res2.result)
        //     this.fileList = res2.result
        //   }
        // })
      })
    },
    save() {
      const param = this.getParam()
      const filteredParam = param
      console.log(param)
      console.log(filteredParam)
      console.log(this.$store.getters.sysuser)
      let path = 'newItem'
      if (this.style == 'new' || (this.ifForward && this.ifForwardSaveFirst)) {
        path = 'newItem'
      } else if (this.style == 'change') {
        path = 'updateItem'
        filteredParam.id = this.btnId
      }
      this.ruleType = 0
      this.$nextTick(function () {
        this.$refs['newItemForm'].validate(valid => {
          if (valid) {
            this.$commonPost('email', path, { ...filteredParam, scheduleFlag: 0, operation: 'SAVE', status: 0 }).then(res => {
              if (res.code == 200) {
                this.$message.success(`事项${param.title}已保存至草稿箱`)
                if (res.result) {
                  debugger
                  this.$refs['newItemForm'].clearValidate()
                  this.style == 'change'
                  this.btnId = res.result
                  if (this.ifForward) this.ifForwardSaveFirst = false
                }
                // this.contentReset()
              }
            })
          } else {
            return false
          }
        })
      })

      // this.contentReset()
    },
    async send() {
      const param = this.getParam()
      if (param.receiveDeptIds && Array.isArray(param.receiveDeptIds)) {
        param.receiveDeptIds = param.receiveDeptIds.join(',')
      }
      const filteredParam = param
      let path = 'newItem'
      if (this.style == 'new' || (this.ifForward && this.ifForwardSaveFirst)) {
        path = 'newItem'
      } else if (this.style == 'change') {
        path = 'updateItem'
        filteredParam.id = this.btnId
        // if (this.ifForward) {
        //   path = 'updateItem'
        //   filteredParam.id = this.btnId
        // }
      }
      let resp
      if (this.form.userList) {
        resp = await this.$commonPost('auth', 'checkUserChooserRange', this.form.userList.split(','))
      } else {
        resp = { code: 200 }
      }
      // ;(this.rules = {
      //   title: [{ required: true, message: '标题未填写', trigger: 'blur' }],
      //   user: [{ required: !this.depList, message: '用户和部门至少选择一个', trigger: 'blur' }],
      //   department: [{ required: !this.userList, message: '用户和部门至少选择一个', trigger: 'blur' }]
      // }),
      // if (this.filteredParam?.title && (this.filteredParam?.receiveUserIds || this.filteredParam?.receiveDeptIds)) {
      this.ruleType = 1
      this.$nextTick(function () {
        this.$refs['newItemForm'].validate(valid => {
          if (valid) {
            if (resp.code === 200) {
              if (resp.result && resp.result.length) {
                this.$confirm('部分人员暂无邮件发送权限，将无法收到邮件，请确认是否发送。', '提示', {
                  confirmButtonText: '确定',
                  cancelButtonText: '取消',
                  type: 'warning'
                })
                  .then(() => {
                    this.$commonPost('email', path, { ...filteredParam, operation: 'SUBMIT', status: this.regularRelease ? 1 : 0 }).then(
                      res => {
                        if (res.code == 200) {
                          this.$refs['newItemForm'].clearValidate()
                          this.$message.success('发布成功')
                          this.$router.push({
                            name: 'doneList'
                          })
                          this.contentReset()
                        }
                      }
                    )
                  })
                  .catch(() => {
                    this.$message({
                      type: 'info',
                      message: '已取消发送'
                    })
                  })
              } else {
                this.$commonPost('email', path, { ...filteredParam, operation: 'SUBMIT', status: this.regularRelease ? 1 : 0 }).then(
                  res => {
                    if (res.code == 200) {
                      this.$refs['newItemForm'].clearValidate()
                      this.$message.success('发布成功')
                      this.$router.push({
                        name: 'doneList'
                      })
                      this.contentReset()
                    }
                  }
                )
              }
            }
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
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          console.log(res)
          if (res.code === 200) {
            // this.orgList = res?.result?.organList ?? []
            this.organIdList = res?.result?.organIdList ?? [this.$store.state.user.buss_organ_id]
            this.organList = res?.result?.organList ?? []
          }
        })
      }
    },
    cancel() {
      this.$router.go(-1)
    },
    contentReset() {
      this.form.title = ''
      this.ifEndorsement = true
      this.ifTransmit = true
      this.shareFeedback = true
      this.attentionReply = true
      this.regularRelease = false
      this.sendMessageUser = false
      this.content = ''
      // this.$refs.editor.setContent('')
      // this.$refs.editor.clear()
      this.fileList = []
      this.fileList2 = []
      this.form.userList = null
      this.form.depList = null
      this.form.scheduleTime = null
      this.userNameList = []
      this.receiveUserNos = []
      this.deptNameList = []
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
.girdBox {
  width: 100%;
  height: 100%;
  font-size: 14px;
  line-height: 14px;

  .title {
    grid-area: title;
  }
  .title-input {
    grid-area: title-input;
  }

  .short-message-user {
  }
  .save {
    grid-area: save;
  }
  .department {
    grid-area: department;
  }
  .department-input {
    grid-area: department-input;
  }
  .setting {
    grid-area: setting;
  }
  .setting-land {
    display: inline-block;
  }
  .date-land {
    grid-area: date-land;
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
    border: 1px solid #d7d7d7;
    text-align: center;
    line-height: normal;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .el-form-item {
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
  ::v-deep .el-checkbox {
    margin-right: 20px !important;
  }
}
.picker {
  margin-left: -65px;
  width: 100%;
  position: relative;
  top: 8px;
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
::v-deep .fj .el-form-item__label {
  position: relative !important;
  left: 8px !important;
}
::v-deep .tox-toolbar {
  border-top: none !important;
}
::v-deep .scheduleTime .el-form-item__error {
  width: 200px !important;
  margin-left: -60px !important;
  margin-top: 10px !important;
}
</style>
