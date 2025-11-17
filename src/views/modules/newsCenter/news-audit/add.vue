<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: 'wuzy’ 'wzy@jxcc.com’
 * @Date: 2024-10-15 10:27:44
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ $route.query.id ? '审批新闻' : '新建新闻' }}</span>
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
    <div class="paddinglr30">
      <el-button type="primary" @click="approveV()">审批版本</el-button>
      <el-button type="primary" @click="preview()">预览</el-button>
    </div>
    <card-title title="审批">
      <tr-approve
        class="paddinglrb30"
        :process-key="baseInfo.processKey"
        :user-id="$store.state.user.sysuser.id"
        :operation-url="operationUrl"
        :business-key="baseInfo.businessKey"
        @back="cancel"
        @saveBack="saveBack"
        @handleSubmitAudit="handleSubmitBtnClick"
      ></tr-approve>
    </card-title>
    <!-- <div class="footer">
      <el-button @click="cancel">预 览</el-button>
    </div> -->
    <tr-table-dialog
      ref="tr-table-dialog"
      :load-func="chooseLoadFunc"
      :columns="dialogOption.columns"
      title="审批版本"
      :table="dialogOption.table"
      :form-data="dialogOption.formData"
      :form-list-types="dialogOption.listTypes"
      :form-items="dialogOption.formItems"
      :error-msg="dialogOption.errorMsg"
      :show-confirm="false"
      @rest="dialogReset"
      @dialogCancel="dialogCancel"
    />
  </div>
</template>
<script>
import TrTableDialog from '@/components/TrTableDialog'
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
    TrTableDialog,
    TinymceEditor,
    BaseOrganizationChoice,
    AccessoryUploadPic
  },
  data() {
    return {
      isEdit: false,
      operationUrl: `/oaportal/oaNews/process/operation`,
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
      dialogOption: {
        formData: {},
        formItems: [
          {
            label: '节点名称',
            prop: 'nodeName',
            bind: { placeholder: '节点名称' }
          },
          {
            label: '审批人',
            prop: 'userName',
            bind: { placeholder: '审批人' }
          },
          {
            label: '处理时间',
            prop: 'createTime',
            type: 'daterange',
            bind: {
              valueFormat: '处理时间'
            }
          }
        ],
        columns: [
          {
            label: '节点名称',
            align: 'center',
            prop: 'nodeName'
          },
          {
            label: '审批人',
            align: 'center',
            prop: 'userName'
          },
          {
            label: '审批结果',
            align: 'center',
            prop: 'nodeName'
          },

          {
            label: '处理时间',
            align: 'center',
            minWidth: 180,
            prop: 'createTime'
          },

          {
            label: '审批意见',
            align: 'center',
            prop: 'message'
          },
          {
            label: '历史版本查看',
            align: 'center',
            minWidth: 180,
            prop: 'versionNo',
            render: (number, item, index) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    window.open('/newsCenter/newsAudit/view?id=' + item.newsId + '&type=versionNo', '_blank')
                  }}
                >
                  {number}
                </span>
              )
            }
          }
        ],
        table: {},
        width: ''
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
            prop: 'columnName',
            disabled: true,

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
            disabled: true,
            type: 'select',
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
          //   bind: {
          //     id: this.$store.state.user.buss_organ_id
          //   },
          //   event: {
          //     change: e => {
          //       console.log(e, 12)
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
    async chooseLoadFunc(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))
      delete param.readTime
      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    preview() {
      window.open('/newsCenter/myNews/view?menu=preview&id=' + this.baseInfo.id, '_blank')
    },
    async doGetContractByPage(params) {
      params.newsId = this.baseInfo.id
      const resp = await this.$commonGet('newsCenter', 'newProcessRecords', {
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
    saveBack(val) {
      this.$message.success('操作成功')
      this.cancel()
    },
    handleSubmitBtnClick(val) {
      this.$commonPost('newsCenter', 'newProcessEdit', this.baseInfo).then(res => {
        if (res.code === 200) {
          this.$commonPost('newsCenter', 'newProcessTask', val).then(resp => {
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
      this.$commonGet('newsCenter', 'newProcessDetail', { id: this.$route.query.id }).then(res => {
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
    },

    submit(type) {
      this.$refs['baseInfoForm'].$refs['tr-block-form'].validate(valid => {
        if (valid) {
          //文字数量
          this.baseInfo.wordCount = this.contentCount + this.baseInfo.title.length
          //图片数量
          const filteredList = this.filterImageList(this.baseInfo.newsContent, this.contentImgList)
          this.baseInfo.images = filteredList
          const image = this.baseInfo.imageModels.every(item => {
            return item.images
          })
          if (!image && this.baseInfo.type != 'normal') {
            this.$message.warning('组图新闻请上传图片')
            return false
          }
          this.$commonPost('newsCenter', 'newMsgSubmit', this.baseInfo).then(res => {
            if (res && res.code === 200) {
              this.$message.success('操作成功！')
              this.$router.go(-1)
            }
          })
        }
      })
    }
  }
}
</script>
<style scoped>
.footer {
  margin: 15px;
  text-align: center;
}
.click {
  color: #00afff;
  cursor: pointer;
}
</style>
