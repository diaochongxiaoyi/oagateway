<template>
  <div>
    <div v-if="!isPreview">
      <div class="top-title">
        <span class="span-title">{{ $route.query.noticeId ? '编辑公告' : '新建公告' }}</span>
        <div class="btnList">
          <el-button @click="cancel()">返回</el-button>

          <el-button @click="preview()">预览</el-button>
          <el-button type="primary" @click="save()">保存</el-button>
          <el-button type="primary" @click="submit()">发布</el-button>
        </div>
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
        <template #approvalUserList>
          <gateway-user-choice
            v-model="baseInfo.approvalUserList"
            :org-id="organIdList"
            :init-data="organList"
            @selectData="setApprovalUserList"
          ></gateway-user-choice>
        </template>
        <template #receiveDeptList>
          <gateway-organ-choice
            v-model="baseInfo.receiveDeptList"
            :org-id="organIdList"
            :init-data="organList"
            multiple
            @selectData="setReceiveDeptList"
          ></gateway-organ-choice>
        </template>
        <template #receiveUserList>
          <gateway-user-choice
            v-model="baseInfo.receiveUserList"
            :org-id="organIdList"
            :init-data="organList"
            multiple
            @selectData="setReceiveUserList"
          ></gateway-user-choice>
        </template>
        <template #content>
          <!-- 富文本编辑器 -->
          <tinymce-editor ref="editor" v-model="baseInfo.content" height="500" @updateContent="getContent"> </tinymce-editor>
        </template>
      </tr-block-form>
      <!-- <div class="btnList" style="text-align: center">
        <el-button @click="preview()">预览</el-button>
        <el-button @click="cancel()">返回</el-button>
        <el-button type="primary" @click="save()">保存</el-button>
        <el-button type="primary" @click="submit()">发布</el-button>
      </div> -->
    </div>
    <div v-else>
      <div class="top-title">
        <span class="span-title"
          >公告预览
          <div class="btnList">
            <el-button @click="isPreview = false">返回</el-button>
          </div>
        </span>
      </div>
      <div class="article-container">
        <h1 ref="titleDiv" class="title">{{ baseInfo.noticeTitle }}</h1>
        <hr id="article-container-id" ref="focusableDiv" class="divider" tabindex="0" />
        <div class="author-date">
          <span class="author">发布人：{{ baseInfo.publisherName }}</span>
          <span class="date">发布时间：{{ baseInfo.publishTime }}</span>
          <span class="date">失效时间：{{ baseInfo.expireTime }}</span>
        </div>
        <div class="content">
          <div v-html="baseInfo.content"></div>
          <el-button v-show="false" id="emptyButton" ref="emptyButton" type="text" @click="empty()"></el-button>
        </div>
        <hr id="article-container-id" ref="focusableDiv" class="divider" tabindex="0" />
        <div v-if="baseInfo.fileList && baseInfo.fileList.length > 0">
          <tr-block-form
            ref="baseInfoFormPreview"
            label-width="auto"
            :data="baseInfo"
            :span-size="3"
            :form-items="baseInfoFormPreview.formItems"
            :list-types="baseInfoFormPreview.listTypes"
          >
          </tr-block-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import CardTitle from '@/components/CardTitle.vue'
import TinymceEditor from '@/components/TinyEditor'
import AccessoryUpload from '@/components/AccessoryUpload'
import dayjs from 'dayjs'
import baseMutUserChoice1 from '@/components/base/BaseMutUserChoice/BaseMutUserChoice.vue'
import baseOrganChoice1 from '@/components/BaseOrganizationNoticeChoice.vue'
import gatewayUserChoice from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import gatewayOrganChoice from '@/components/base/gatewayOrganChoice/TrOrganChoice.vue'
import { Base64SafeDecode, Base64SafeEncode } from '@/utils'

export default {
  name: 'index',
  components: { CardTitle, TinymceEditor, AccessoryUpload, baseMutUserChoice1, baseOrganChoice1, gatewayUserChoice, gatewayOrganChoice },
  data() {
    return {
      organIdList: this.$store.state.user.buss_organ_id,
      organList: [],
      preid: '',
      checkList: [],
      editTag: 0,
      selectionList: [],
      labelIds: '',
      labelList: [],
      labelListCopy: [],
      coverDialogImageUrl: '',
      coverDialogVisible: false,
      fieldDisabled: false,
      coverDisabled: false,
      commentFlag: true,
      pushFlag: true,
      imageUrl: '',
      baseInfo: {
        publisherName: this.$store.state.user.sysuser.name,
        content: '',
        approvalUserList: [],
        receiveDeptList: [],
        receiveUserList: []
      },
      approvalUserList: [],
      receiveUserList: [],
      receiveDeptList: [],
      dialogVisible: false,
      baseInfoFormOption: {
        formItems: [
          {
            label: '公告标题：',
            prop: 'noticeTitle',
            type: 'input',
            bind: {
              placeholder: '请输入200字以内的公告标题'
            },
            span: 2
          },
          {
            label: '发布人：',
            prop: 'publisherName',
            type: 'input',
            disabled: true,
            bind: {
              placeholder: '请输入发布人'
            },
            span: 1
          },
          {
            label: '公告分类：',
            prop: 'categoryId',
            type: 'select',
            listTypeName: 'categoryList',
            bind: {
              placeholder: '请选择公告分类'
            },
            span: 1,
            event: {
              change: e => {
                this.changeNotice(e)
              }
            }
          },
          {
            label: '审批人员：',
            slotName: 'approvalUserList',
            prop: 'approvalUserList',
            span: 1
          },
          {
            label: '公告模板：',
            prop: 'noticeTemplateId',
            disabled: this.type === 'view',
            type: 'select',
            listTypeName: 'noticeTemplateList',
            labelKey: 'templateName',
            valueKey: 'id',
            bind: {
              placeholder: '请选择公告模板',
              readonly: true,
              filterable: false
            },
            span: 1,
            event: {
              change: e => {
                this.changeTemplate(e)
              }
            }
          },
          {
            label: '失效时间：',
            disabled: this.type === 'view',
            prop: 'expireTime',
            type: 'datetime',
            bind: {
              placeholder: '请输入失效时间',
              valueFormat: 'yyyy-MM-dd HH:mm',
              pickerOptions: {
                disabledDate(time) {
                  return time.getTime() < Date.now() - 8.64e7
                }
              }
            },
            event: {
              change: e => {
                this.setRelease2(dayjs().valueOf(), dayjs(e).valueOf())
              }
            },
            span: 1
          },
          {
            label: '定时发布：',
            disabled: this.type === 'view',
            prop: 'timedPublishTime',
            type: 'datetime',
            bind: {
              placeholder: '请输入定时发布时间',
              valueFormat: 'yyyy-MM-dd HH:mm',
              pickerOptions: {
                disabledDate(time) {
                  return time.getTime() < Date.now() - 8.64e7
                }
              }
            },
            event: {
              change: e => {
                this.setRelease(dayjs().valueOf(), dayjs(e).valueOf())
              }
            },
            span: 1
          },
          {
            label: '查阅部门：',
            slotName: 'receiveDeptList',
            prop: 'receiveDeptList',
            span: 1
          },
          {
            label: '查阅人员：',
            slotName: 'receiveUserList',
            prop: 'receiveUserList',
            span: 1
          },
          {
            label: '文件：',
            component: AccessoryUpload,
            prop: 'fileList',
            bind: {
              title: '',
              showUpload: this.type !== 'view',
              fileSize: 100
            },
            event: {
              updateFileData: val => {
                this.baseInfo.fileList = val
              }
            },
            span: 4
          },
          {
            label: '文章内容：',
            slotName: 'content',
            passByContent: 'content',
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
      labelInfoFormOption: {
        dialogVisible: false,
        dialogTitle: '标签选择',
        dialogWidth: '400px'
      },
      baseRules: {
        noticeTitle: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
        categoryId: [{ required: true, message: '请选择关联项目', trigger: 'change' }],
        publisherName: [{ required: true, message: '请输入发布人', trigger: 'change' }],
        approvalUserList: [{ required: false, message: '请选择审批人', trigger: 'change' }]
      },
      QRCodeData: '',
      state: 'INIT',
      currentOrgId: this.$store.state.user.buss_organ_id,
      baseInfoFormPreview: {
        formItems: [
          {
            label: '文件：',
            component: AccessoryUpload,
            prop: 'fileList',
            bind: {
              title: '',
              showUpload: false,
              fileSize: 100
            },
            span: 1
          }
        ],
        listTypes: {
          categoryList: [],
          noticeTemplateList: []
        }
      },
      isPreview: false
    }
  },
  mounted() {
    this.getClassListInfo()
    this.getTemplateQueryList()
    this.getOrganList()
  },
  methods: {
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
    changeTemplate(val) {
      if (!val) return
      if (this.baseInfo.content) {
        this.$confirm('使用公告模板会导致文章内容变更, 是否继续?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            const _content = this.baseInfoFormOption.listTypes.noticeTemplateList.find(item => item.id === val).templateContent
            this.baseInfo.content = _content
            this.preid = this.baseInfo.noticeTemplateId
          })
          .catch(() => {
            this.baseInfo.columnId = null
            this.baseInfo.noticeTemplateId = this.preid
          })
      } else {
        const _content = this.baseInfoFormOption.listTypes.noticeTemplateList.find(item => item.id === val).templateContent
        this.baseInfo.content = _content
      }
    },
    getTemplateQueryList() {
      this.$commonGet('innerNotice', 'templateQueryList', { ownerOrgId: this.currentOrgId }).then(res => {
        if (res.code === 200) {
          this.baseInfoFormOption.listTypes.noticeTemplateList = res.result
        }
      })
    },
    changeNotice(val) {
      const _isApprovalUserList = this.baseInfoFormOption.listTypes.categoryList.find(
        item => Number(item.value) === Number(val)
      )?.needApprovalFlag
      if (_isApprovalUserList) {
        this.baseRules.approvalUserList[0].required = true
      } else {
        this.baseRules.approvalUserList[0].required = false
      }
    },
    // 获取邮件详情
    getNoticeDetail() {
      this.$commonGet('innerNotice', 'getNoticeEditDetail', { noticeId: this.$route.query.noticeId }).then(res => {
        if (res.code === 200) {
          const _data = res.result
          if (_data.approvalUserList) {
            this.approvalUserList = _data.approvalUserList[0]
            _data.approvalUserList = _data.approvalUserList.map(item => item.approvalId).join(',')
          }
          if (_data.receiveUserList) {
            this.receiveUserList = _data.receiveUserList
            _data.receiveUserList = _data.receiveUserList.map(item => item.receiverId).join(',')
          }
          if (_data.receiveDeptList) {
            this.receiveDeptList = _data.receiveDeptList
            _data.receiveDeptList = _data.receiveDeptList.map(item => item.receiverId).join(',')
          }
          _data.noticeTemplateId = _data.noticeTemplateId ? _data.noticeTemplateId + '' : _data.noticeTemplateId
          _data.publisherName = this.$store.state.user.sysuser.name
          this.changeNotice(res.result.categoryId)
          this.preid = _data.noticeTemplateId
          this.baseInfo = _data
          this.baseInfo.content = Base64SafeDecode(_data.content)
        }
      })
    },
    getClassListInfo() {
      this.$commonGet('innerNotice', 'getNoticeCategoryAllList').then(res => {
        if (res.code === 200 && res.result.length > 0) {
          const data = res.result
          const _list = []
          data.forEach(item => {
            const obj = {}
            obj.label = item.categoryName
            obj.value = Number(item.id)
            obj.needApprovalFlag = item.needApprovalFlag
            _list.push(obj)
          })
          this.baseInfoFormOption.listTypes.categoryList = _list
          console.log(_list)
          if (this.$route.query.noticeId) {
            this.getNoticeDetail()
          }
        }
      })
    },
    setRelease(now, after) {
      if (now >= after) {
        this.$message.error('定时发布时间不能小于当前时间')
        this.baseInfo.timedPublishTime = ''
      }
    },
    setRelease2(now, after) {
      if (now >= after) {
        this.$message.error('失效时间不能小于当前时间')
        this.baseInfo.expireTime = ''
      }
    },
    getContent(e) {
      this.baseInfo.content = e.html
    },
    setReceiveDeptList(orgs) {
      this.baseInfo.receiveDeptList = orgs
      this.receiveDeptList = orgs
    },
    setApprovalUserList(list) {
      this.baseInfo.approvalUserList = list
      this.approvalUserList = list
    },
    setReceiveUserList(list) {
      this.baseInfo.receiveUserList = list
      this.receiveUserList = list
    },
    preview() {
      this.isPreview = true
    },
    cancel() {
      this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.go(-1)
    },
    getPlainText(content) {
      const parser = new DOMParser()
      const doc = parser.parseFromString(content, 'text/html')
      const range = doc.createRange()
      range.selectNodeContents(doc.body)
      return range.toString()
    },
    getOrgInfoAndUserInfo() {
      const params = {
        approvalUserList: [],
        receiveDeptList: [],
        receiveUserList: [],
        noticeContentAbstract: '',
        content: ''
      }
      if (this.approvalUserList && Object.keys(this.approvalUserList).length > 0) {
        const list = [this.approvalUserList]
        list.map(item => {
          console.log(item)
          params.approvalUserList.push({
            approvalId: item.id || item.approvalId,
            approvalName: item.name || item.approvalName,
            approvalNo: item.username || item.approvalNo,
            approvalDeptName: item.deptName || item.sname_l2 || item.approvalDeptName
          })
        })
      }
      if (this.receiveDeptList.length > 0) {
        const list = this.receiveDeptList
        list.map(item => {
          params.receiveDeptList.push({
            receiverId: item.id || item.receiverId,
            receiverName: (item.ext14 && item.ext14 + '_' + item.snameL2) || item.receiverName,
            receiverNo: item.snumber || item.receiverNo
          })
        })
      }
      if (this.receiveUserList.length > 0) {
        const list = this.receiveUserList
        list.map(item => {
          params.receiveUserList.push({
            receiverId: item.id || item.receiverId,
            receiverName: item.name || item.receiverName,
            receiverNo: item.username || item.receiverNo
          })
        })
      }
      if (this.baseInfo.content) {
        params.noticeContentAbstract = this.getPlainText(this.baseInfo.content).substring(0, 100)
      }
      params.content = Base64SafeEncode(this.baseInfo.content)
      return params
    },
    save() {
      let params = this.baseInfo
      params.ownerOrgId = this.currentOrgId
      const _params = this.getOrgInfoAndUserInfo()
      params = { ...params, ..._params }
      if (this.baseInfo.title === '') {
        this.$message.error('请输入标题')
      } else {
        this.$commonPost('innerNotice', 'saveOrUpdateNotice', params).then(res => {
          if (res.code === 200) {
            console.log('this.baseInfo= ', this.baseInfo)
            this.$message({
              message: '保存成功',
              type: 'success'
            })
            this.cancel()
            this.editTag = 0
          } else {
            this.$message({
              message: res.message.replace(/[^\u4e00-\u9fa5]/g, ''),
              type: 'error'
            })
          }
        })
      }
    },
    submit() {
      this.$refs['baseInfoForm'].getFormInstance().validate(res => {
        if (res) {
          let params = this.baseInfo
          params.ownerOrgId = this.currentOrgId
          const _params = this.getOrgInfoAndUserInfo()
          params = { ...params, ..._params }
          if (this.baseInfo.title === '') {
            this.$message.error('请输入标题')
          } else {
            this.$commonPost('innerNotice', 'submitNotice', params).then(res => {
              if (res.code === 200) {
                console.log('this.baseInfo= ', this.baseInfo)
                this.$message({
                  message: '保存成功',
                  type: 'success'
                })
                this.cancel()
                this.editTag = 0
              } else {
                this.$message({
                  message: res.message.replace(/[^\u4e00-\u9fa5]/g, ''),
                  type: 'error'
                })
              }
            })
          }
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.article-container {
  text-align: center;
  margin: 50px;
  .title {
    font-size: 2em;
    font-weight: bold;
    margin-bottom: 1rem;
  }

  .divider {
    width: 100%;
    height: 1px;
    margin-top: 30px;
    margin-bottom: 20px;
    background-color: #dcdcdc;
    border: none;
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
