<template>
  <div ref="content">
    <div class="top-title">
      <span class="span-title">通知公告 > 公司公告 > 正文</span>
    </div>
    <div class="article-container">
      <div id="printAllNotice">
        <h1 ref="titleDiv" class="title">{{ textData.noticeTitle }}</h1>
        <hr ref="focusableDiv" class="divider" tabindex="0" />
        <div class="author-date">
          <span class="author">发布人：{{ textData.publisherName }}</span>
          <span class="date">发布时间：{{ textData.publishTime }}</span>
          <span class="date">失效时间：{{ textData.expireTime }}</span>
        </div>
        <div class="content">
          <div v-html="showContent()"></div>
          <el-button v-show="false" id="emptyButton" ref="emptyButton" type="text" @click="empty()"></el-button>
        </div>
      </div>
      <hr ref="focusableDiv" class="divider" tabindex="0" />
      <div class="queryScope">
        <div style="white-space: nowrap">查询范围：</div>
        <div style="text-align: left">
          {{ textData.receiveDeptList && textData.receiveDeptList.map(item => item.receiverName).join(',') }}
          {{ textData.receiveUserList && textData.receiveUserList.map(item => item.receiverName).join(',') }}
        </div>
      </div>
      <div v-if="textData.fileList && textData.fileList.length > 0">
        <hr ref="focusableDiv" class="divider" tabindex="0" />
        <tr-block-form
          ref="baseInfoForm"
          label-width="auto"
          :data="textData"
          :span-size="3"
          :form-items="baseInfoForm.formItems"
          :list-types="baseInfoForm.listTypes"
        >
        </tr-block-form>
      </div>
      <div v-if="!showPrint">
        <hr id="article-container-id" ref="focusableDiv" class="divider" tabindex="0" />
        <div class="readInfo">
          阅读次数： {{ textData.readCount }}
          <span style="margin: 0 20px" @click="readRecord">阅读记录</span>
          <span @click="modifyRecord">修改记录</span>
        </div>
      </div>

      <hr ref="focusableDiv" class="divider" tabindex="0" />
      <div v-if="type !== 'approve'" class="btnList" style="text-align: center">
        <el-button @click="preview()">打印预览</el-button>
        <el-button type="primary" @click="cancel()">返回</el-button>
      </div>
      <div v-if="type === 'approve'" id="approveForm" class="approveForm">
        <tr-block-form
          ref="baseInfoForm"
          label-width="auto"
          :data="baseInfo"
          :span-size="6"
          :form-items="baseInfoFormOption.formItems"
          :list-types="baseInfoFormOption.listTypes"
          :rules="baseRules"
        >
        </tr-block-form>
        <div class="btnList" style="text-align: center">
          <el-button @click="cancel()">返回</el-button>
          <el-button type="primary" @click="submitApprove()">提交审批</el-button>
        </div>
      </div>
      <el-dialog
        show-close
        :close-on-click-modal="false"
        :title="readDialogOption.logDialogtitle"
        :visible.sync="readDialogOption.logDialogVisible"
        :width="readDialogOption.logDialogWidth"
      >
        <tr-search-form
          ref="logSearchForm"
          :form-items="readDialogOption.formOption.formItems"
          :list-types="readDialogOption.formOption.listTypes"
          :data="readDialogOption.formOption.formData"
          @reset="readLogFormResetClick"
          @search="readLogFormSearchClick"
        />
        <tr-table
          :table="readDialogOption.tableOption.table"
          :data="readDialogOption.tableOption.table.data"
          :columns="readDialogOption.tableOption.columns"
          :row-buttons="readDialogOption.tableOption.rowButtons"
          :page-size="readDialogOption.tableOption.table.pageSize"
          :page-num="readDialogOption.tableOption.table.pageNum"
          show-pagination
          :total="readDialogOption.tableOption.table.total"
          :max-height="readDialogOption.tableOption.maxHeight"
          @current-change="readLogHandleCurrentChange"
          @size-change="readLogHandleSizeChange"
        />
      </el-dialog>
      <el-dialog
        show-close
        :close-on-click-modal="false"
        :title="logDialogOption.logDialogtitle"
        :visible.sync="logDialogOption.logDialogVisible"
        :width="logDialogOption.logDialogWidth"
      >
        <tr-search-form
          ref="logSearchForm"
          :form-items="logDialogOption.formOption.formItems"
          :list-types="logDialogOption.formOption.listTypes"
          :data="logDialogOption.formOption.formData"
          @reset="logFormResetClick"
          @search="logFormSearchClick"
        />
        <tr-table
          :table="logDialogOption.tableOption.table"
          :data="logDialogOption.tableOption.table.data"
          :columns="logDialogOption.tableOption.columns"
          :row-buttons="logDialogOption.tableOption.rowButtons"
          :page-size="logDialogOption.tableOption.table.pageSize"
          :page-num="logDialogOption.tableOption.table.pageNum"
          show-pagination
          :total="logDialogOption.tableOption.table.total"
          :max-height="logDialogOption.tableOption.maxHeight"
          @current-change="logHandleCurrentChange"
          @size-change="logHandleSizeChange"
        />
      </el-dialog>
    </div>
  </div>
</template>

<script>
import CardTitle from '@/components/CardTitle.vue'
import { Base64SafeDecode, getDictionaryListFromType, getDictName } from '@/utils'
import baseMutUserChoice1 from '@/components/base/BaseMutUserChoice/BaseMutUserChoice.vue'
import TinymceEditor from '@/components/TinyEditor.vue'
import dayjs from 'dayjs'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import html2canvas from 'html2canvas'
import { base64toBlob } from '@/utils/index.js'

export default {
  name: 'notice-detail',
  components: { TinymceEditor, baseMutUserChoice1, CardTitle, AccessoryUpload },
  props: {
    type: {
      type: String,
      default: 'view'
    }
  },
  data() {
    return {
      showPrint: false,
      baseInfoForm: {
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
      filesInfo: [],
      textData: {},
      readDialog: false,
      modifyDialog: false,
      readDialogOption: {
        logDialogtitle: '阅读记录查看',
        logDialogVisible: false,
        logDialogWidth: '1200px',
        formOption: {
          listTypes: {
            operationTypeList: getDictionaryListFromType('operation_log')
          },
          isNeed: true,
          formData: {},
          formItems: [
            {
              label: '操作者',
              prop: 'userName',
              type: 'input'
            },
            {
              label: '员工号',
              prop: 'userNo',
              type: 'input'
            },
            {
              label: '公告标题',
              prop: 'noticeTitle',
              type: 'input'
            },
            {
              label: '阅读时间',
              prop: 'readTime',
              type: 'daterange',
              begin: 'Start',
              end: 'End',
              bind: {
                rangeSeparator: '-',
                startPlaceholder: '开始日期',
                endPlaceholder: '结束日期',
                valueFormat: 'yyyy-MM-dd'
              }
            }
          ]
        },
        tableOption: {
          maxHeight: 500,
          table: {
            total: 10,
            // 当前页
            data: [],
            pageNum: 1,
            pageSize: 10
          },
          columns: [
            {
              label: '操作者',
              minWidth: 150,
              align: 'center',
              prop: 'userName'
            },
            {
              label: '员工号',
              align: 'center',
              minWidth: 150,
              prop: 'userNo'
            },
            {
              label: '部门',
              align: 'center',
              minWidth: 150,
              prop: 'userDeptName'
            },
            {
              label: '公告标题',
              align: 'center',
              minWidth: 150,
              prop: 'noticeTitle'
            },
            {
              label: '阅读时间',
              align: 'center',
              minWidth: 150,
              prop: 'readTime'
            }
          ]
        }
      },
      logDialogOption: {
        logDialogtitle: '修改记录查看',
        logDialogVisible: false,
        logDialogWidth: '1200px',
        formOption: {
          listTypes: {
            operationTypeList: getDictionaryListFromType('operation_log')
          },
          isNeed: true,
          formData: {},
          formItems: [
            {
              label: '单位',
              prop: 'operatorDeptName',
              type: 'input'
            },
            {
              label: '修改者',
              prop: 'operatorName',
              type: 'input'
            },
            {
              label: '操作时间',
              prop: 'operation',
              type: 'daterange',
              begin: 'StartDate',
              end: 'EndDate',
              bind: {
                rangeSeparator: '-',
                startPlaceholder: '开始日期',
                endPlaceholder: '结束日期',
                valueFormat: 'yyyy-MM-dd'
              }
            }
          ]
        },
        tableOption: {
          maxHeight: 500,
          table: {
            total: 10,
            // 当前页
            data: [],
            pageNum: 1,
            pageSize: 10
          },
          columns: [
            {
              label: '修改者',
              minWidth: 150,
              align: 'center',
              prop: 'operatorName'
            },
            {
              label: '单位',
              align: 'center',
              minWidth: 150,
              prop: 'operatorDeptName'
            },
            {
              label: '修改时间',
              align: 'center',
              minWidth: 150,
              prop: 'updateTime'
            }
          ]
        }
      },
      baseInfoFormOption: {
        formItems: [
          {
            label: '审批决策：',
            prop: 'approvalPassFlag',
            type: 'radio-group',
            listTypeName: 'approvalPassFlagList',
            span: 2,
            justify: 'start',
            event: {
              change: e => {
                this.changeApprovalPassFlag(e)
              }
            }
          },
          {
            label: '审批意见：',
            prop: 'approvalRemark',
            type: 'textarea',
            bind: {
              placeholder: '请输入200字以内的公告标题'
            },
            span: 6
          }
        ],
        listTypes: {
          approvalPassFlagList: [
            {
              label: '通过',
              value: 1
            },
            {
              label: '驳回',
              value: 0
            }
          ]
        }
      },
      baseRules: {
        approvalPassFlag: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
        approvalRemark: [{ required: true, message: '请选择关联项目', trigger: 'change' }]
      },
      baseInfo: {
        approvalPassFlag: 1,
        approvalRemark: '通过',
        noticeId: this.$route.query.id
      }
    }
  },
  mounted() {
    const { name, username } = this.$store.state.user.sysuser
    const watermarkText = `${name} ${username}`
    this.$watermark.set(watermarkText, this.$refs.content)
    this.getNoticeDetail()
  },
  beforeDestroy() {
    this.$watermark.set('', this.$refs.content)
  },
  methods: {
    showContent() {
      return Base64SafeDecode(this.textData.content)
    },
    changeApprovalPassFlag(e) {
      if (e === 0) {
        this.baseInfo.approvalRemark = '不通过'
      } else {
        this.baseInfo.approvalRemark = '通过'
      }
    },
    getNoticeDetail() {
      const _api = this.$route.query.read ? 'getReceiveDetailForRead' : 'getReceiveDetail'
      this.$commonGet('innerNotice', _api, { noticeId: this.$route.query.id }).then(res => {
        if (res.code === 200) {
          debugger
          this.textData = res.result
          if (this.$route.query.read && res.result.relationNoticeId) {
            this.$commonGet('common', 'updateNoticeAnnouncementRead', { id: res.result.relationNoticeId })
          }
        }
      })
    },
    readRecord() {
      this.readDialogOption.logDialogVisible = true
      this.getReadLog()
    },
    modifyRecord() {
      this.logDialogOption.logDialogVisible = true
      this.getLog()
    },
    //阅读记录
    readLogFormResetClick() {
      this.readDialogOption.formOption.formData = {}
      this.readDialogOption.tableOption.table.pageNum = 1
      this.getReadLog()
    },
    readLogFormSearchClick() {
      this.readDialogOption.tableOption.table.pageNum = 1
      this.getReadLog()
    },
    getReadLog() {
      delete this.readDialogOption.formOption.formData.operation
      if (this.readDialogOption.formOption.formData.readTime) {
        delete this.readDialogOption.formOption.formData.readTime
      }
      this.$commonGet('innerNotice', 'getReadLog', {
        pageNum: this.readDialogOption.tableOption.table.pageNum,
        pageSize: this.readDialogOption.tableOption.table.pageSize,
        ...this.readDialogOption.formOption.formData,
        noticeId: this.$route.query.id,
        ownerOrgId: this.$store.state.user.buss_organ_id
      }).then(res => {
        if (res.result && res.code === 200) {
          this.readDialogOption.tableOption.table.data = res.result.rows
          this.readDialogOption.tableOption.table.total = res.result.total
        } else {
          this.readDialogOption.tableOption.table.data = []
          this.readDialogOption.tableOption.table.total = 0
        }
      })
    },
    readLogHandleSizeChange(val) {
      this.readDialogOption.tableOption.table.pageSize = val
      this.getReadLog()
    },
    readLogHandleCurrentChange(val) {
      this.readDialogOption.tableOption.table.pageNum = val
      this.getReadLog()
    },
    // 修改记录
    logFormResetClick() {
      this.logDialogOption.formOption.formData = {}
      this.logDialogOption.tableOption.table.pageNum = 1
      this.getLog()
    },
    logFormSearchClick() {
      this.logDialogOption.tableOption.table.pageNum = 1
      this.getLog()
    },
    getLog() {
      delete this.logDialogOption.formOption.formData.operation
      this.$commonGet('innerNotice', 'getOperateLogList', {
        pageNum: this.logDialogOption.tableOption.table.pageNum,
        pageSize: this.logDialogOption.tableOption.table.pageSize,
        ...this.logDialogOption.formOption.formData,
        noticeId: this.$route.query.id,
        operateType: 'edit',
        ownerOrgId: this.$store.state.user.buss_organ_id
      }).then(res => {
        if (res.result && res.code === 200) {
          this.logDialogOption.tableOption.table.data = res.result.rows
          this.logDialogOption.tableOption.table.total = res.result.total
        } else {
          this.logDialogOption.tableOption.table.data = []
          this.logDialogOption.tableOption.table.total = 0
        }
      })
    },
    logHandleSizeChange(val) {
      this.logDialogOption.tableOption.table.pageSize = val
      this.getLog()
    },
    logHandleCurrentChange(val) {
      this.logDialogOption.tableOption.table.pageNum = val
      this.getLog()
    },
    cancel() {
      this.$store.dispatch('tabs/delTab', this.$route)
      this.$router.go(-1)
    },
    preview() {
      const _this = this
      this.$nextTick(() => {
        // const _this = this
        const myBox = document.querySelector('#printAllNotice') // 获取ref里面的内容
        const clonedNode = myBox.cloneNode(true) // 复制一个
        clonedNode.setAttribute('style', `width: ${myBox.width}px;height: ${myBox.height}px;`)
        document.body.appendChild(clonedNode) // 放到body后面
        html2canvas(clonedNode, {
          useCORS: true, // 是否尝试使用CORS从服务器加载图像
          allowTaint: true,
          dpi: 300, // 解决生产图片模糊
          scale: 1 // 清晰度--放大倍数
        }).then(function (canvas) {
          document.body.removeChild(clonedNode)
          const pageData = canvas.toDataURL('image/jpeg', 1.0)
          _this.printNewWindow(pageData)
        })
      })
    },
    async printNewWindow(imgSrc) {
      const win = window
      // image存入localStorage
      const blob = base64toBlob(imgSrc)
      const src = window.URL.createObjectURL(blob)
      debugger
      win.open('/printImage.html?src=' + src, '_blank')
    },
    submitApprove() {
      this.$commonPost('innerNotice', 'noticeApprove', this.baseInfo).then(res => {
        if (res.code === 200) {
          this.$message.success('提交成功')
          this.cancel()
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
  }
}
.queryScope {
  display: flex;
  justify-content: flex-start;
}
.readInfo {
  display: flex;
  justify-content: flex-end;
  > span {
    color: #00afff;
    cursor: pointer;
  }
}
</style>
<style>
#approveForm {
  .el-radio-group {
    text-align: left;
  }
}
#printAllNotice {
  .title {
    font-size: 2em;
    font-weight: bold;
    margin-bottom: 1rem;
    text-align: center;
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
    /* text-indent: 2em; */
  }
}
</style>
<style scoped>
::v-deep .content img {
  max-width: 100% !important;
  height: auto !important;
}
</style>
