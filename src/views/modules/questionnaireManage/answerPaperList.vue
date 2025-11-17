<template>
  <div>
    <div class="top-title">
      <span class="span-title">查看问卷</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    >
      <template #titleSlot>
        <select-survey :id="id" v-model="title" style="flex: 1" dialog-width="50%" @submitSurveyId="changeId"></select-survey>
      </template>
    </tr-search-form>
    <el-button type="primary" style="margin-left: 30px" @click="handleExportBtnClick(id)">导出</el-button>
    <el-button @click="back">返回</el-button>
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :columns="$route.query.rectification ? tableOps.columns1 : tableOps.columns"
      :data="tableOps.data"
      :table="tableOps.table"
      :top-buttons="tableOps.topButtons"
      :row-buttons="tableOps.rowButtons"
      :page-size="tableOps.table.pageSize"
      :page-num="tableOps.table.pageNum"
      :total="tableOps.table.total"
      :is-selectable="true"
      :is-show-select="true"
      :selectable-fun="isSelectable"
      show-pagination
      :selection-length="tableOps.selectedDataList.length"
      @selection-change="handleSelectionChange"
      @size-change="handlePageSizeChange"
      @current-change="handlePageNumChange"
    />
    <div style="margin-left: 30px">
      <span style="color: #409eff; font-size: 12px">问卷人数{{ needAnswerNum }}人，已提交{{ answeredNum }}人,</span
      ><span style="color: red; font-size: 12px" @click="$refs.noSubmitList.open()">未提交{{ unansweredNum }}人</span>
    </div>
    <el-dialog title="查看答卷" width="80%" center :visible.sync="dialogVisible">
      <base-survey v-if="dialogVisible" :id="paperId" more-width="true" type="view"></base-survey>
    </el-dialog>
    <no-submit-list :id="Number(id)" ref="noSubmitList"></no-submit-list>
  </div>
</template>
<config>
  {
  "title": "查看答卷"
  }
</config>
<script>
import { getDictionaryListFromType } from '@/utils'
import filters from '@/utils/filters'
import * as dayjs from 'dayjs'
import BaseSurvey from './setQuestionnaire.vue'
import selectSurvey from './common/select-survey.vue'
import noSubmitList from './common/noSubmitList.vue'
import CardTitle from '@/components/CardTitle.vue'
export default {
  name: 'answer-paper-list',
  components: {
    CardTitle,
    BaseSurvey,
    selectSurvey,
    noSubmitList
  },
  data() {
    return {
      paperId: '',
      dialogVisible: false,
      paper: {},
      id: Number(this.$route.query.id),
      title: this.$route.query.title,
      listTypes: {},
      tableOps: {
        columns: [
          {
            label: '用户',
            minWidth: '120',
            prop: 'userName'
          },
          {
            label: '问卷状态',
            prop: 'state',
            render: (text, row) => {
              return <span>{this.getDictName('survey_paper_state', text)}</span>
            }
          },
          {
            label: '提交时间',
            prop: 'submitTime'
          },
          {
            label: '所用时间（秒）',
            prop: 'duration'
          },
          {
            label: '操作',
            width: '100',
            render: (text, row) => {
              return (
                <el-button
                  type="text"
                  onClick={() => {
                    this.answerPaperDetail(row.id, row.title)
                  }}
                >
                  {' '}
                  查看答卷
                </el-button>
              )
            }
          }
        ],
        columns1: [
          {
            label: '用户',
            minWidth: '120',
            prop: 'userName'
          },
          {
            label: '问卷状态',
            prop: 'state',
            render: (text, row) => {
              return <span>{this.getDictName('survey_paper_state', text)}</span>
            }
          },
          {
            label: '问卷满意度总分',
            prop: 'surveyTotal'
          },
          {
            label: '用户满意度总分',
            prop: 'userTotal'
          },
          {
            label: '问卷满意度单题分',
            prop: 'surveySingle'
          },
          {
            label: '用户满意度单题分',
            prop: 'userSingle'
          },
          {
            label: '提交时间',
            prop: 'submitTime'
          },
          {
            label: '所用时间（秒）',
            prop: 'duration'
          },
          {
            label: '操作',
            width: '100',
            render: (text, row) => {
              return (
                <el-button
                  type="text"
                  onClick={() => {
                    this.answerPaperDetail(row.id, row.title)
                  }}
                >
                  {' '}
                  查看答卷
                </el-button>
              )
            }
          }
        ],
        data: [],
        selectedDataList: [],
        table: {
          pageNum: 1,
          pageSize: 10,
          total: 0,
          rowButtonsConfig: {
            minWidth: 300
          },
          firstColumn: {
            type: 'sort',
            width: '80',
            label: '',
            fixed: true
          }
        },
        topButtons: [],
        rowButtons: []
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '问卷标题',
            prop: 'title',
            slotName: 'titleSlot'
          },
          {
            label: '用户',
            prop: 'userName',
            type: 'input'
          },

          {
            label: '提交时间',
            prop: 'submitTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        listTypes: {
          operationAuthorityList: [
            { type: 'borrow', label: '可借阅' },
            { type: 'view_download', label: '可查看|可下载' },
            { type: 'view', label: '可查看' },
            { type: 'no_role', label: '无权限' }
          ]
        }
      },
      noticeFormShow: false,
      noticeForm: {
        noticeAttr: ''
      },
      noticeFormRule: {
        noticeAttr: [{ required: true, message: '请选择类型', trigger: 'change' }]
      },
      answeredNum: 0,
      unansweredNum: 0,
      needAnswerNum: 0
    }
  },
  created() {
    this.fetchPageList(this.id)
    this.answerInfo(this.id)
  },
  methods: {
    back() {
      this.$router.go(-1)
    },
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => o.value === value)
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    enableSurvey(id) {
      this.$commonGet('survey', 'paperList', { id }).then(resp => {
        if (resp.success) {
          this.$message({ message: resp.message, type: 'success' })
          this.fetchPageList()
        } else {
          this.$message(resp.message)
        }
      })
    },
    clearSurvey(id) {
      this.$confirm('彻底删除后无法恢复, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          if (id) {
            this.$commonGet('survey', 'enable', { id }).then(resp => {
              if (resp.success) {
                this.$message({ message: resp.message, type: 'success' })
                this.fetchPageList()
              } else {
                this.$message(resp.message)
              }
            })
            return
          }
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    answerPaperDetail(id, title) {
      this.dialogVisible = true
      this.paper.title = title
      this.paperId = String(id)
    },
    handleSelectChange(dataList) {
      const [departmentInfo] = dataList
      this.handleSelectUnitChange(departmentInfo)
    },
    handleSelectUnitChange(departmentInfo) {
      if (!departmentInfo) {
        this.searchFormOps.data.unitName = ''
        this.searchFormOps.data.unitNameArray = []
        return
      }
      this.searchFormOps.data.unitName = departmentInfo.department
    },
    isSelectable({ status }) {
      return status === 'new' || status === 'ban'
    },
    handleSelectionChange(selectedList) {
      this.tableOps.selectedDataList = selectedList
    },
    handlePageSizeChange(pageSize) {
      this.tableOps.table = {
        ...this.tableOps.table,
        pageSize
      }
      this.fetchPageList(true)
    },
    handlePageNumChange(pageNum) {
      this.tableOps.table = {
        ...this.tableOps.table,
        pageNum
      }
      this.fetchPageList()
    },
    formSearchClick() {
      this.tableOps.table.pageNum = 1
      this.fetchPageList()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.id = Number(this.$route.query.id)
      this.title = this.$route.query.title
      this.tableOps.table.pageNum = 1
      this.fetchPageList()
    },
    getUserId() {
      return this.$store.state.user.sysuser.id
    },
    handleExportBtnClick(id) {
      const params = {
        pageNum: this.tableOps.table.pageNum,
        pageSize: this.tableOps.table.pageSize,
        surveyId: this.id
      }
      this.$commonGet('survey', 'paperExport', params, {
        responseType: 'blob'
      }).then(res => {
        filters.downloadFn(res.data, '查看问卷名单导出' + dayjs().format('YYYY-MM-DD HH:mm:ss') + '.xlsx')
      })
    },
    changeId(id, title) {
      console.log('id', id)
      this.id = id
      this.title = title
      this.fetchPageList(this.id)
      this.answerInfo(this.id)
    },
    async answerInfo(id) {
      const resp = await this.$commonGet('survey', 'answerInfo', { id }).catch(console.log)
      if (resp.result) {
        this.answeredNum = resp.result.answeredNum
        this.needAnswerNum = resp.result.needAnswerNum
        this.unansweredNum = resp.result.unansweredNum
      }
    },
    async fetchPageList(id) {
      const params = {
        ...this.formOption.formData,
        pageNum: this.tableOps.table.pageNum,
        pageSize: this.tableOps.table.pageSize,
        surveyId: id ? id : this.id
      }
      if (params.submitTime) {
        params.submitTimeStart = params.submitTime ? params.submitTime[0] : null
        params.submitTimeEnd = params.submitTime ? params.submitTime[1] : null
        delete params.submitTime
        delete params.submitTimeBegin
      }
      const resp = await this.$commonGet('survey', 'paperList', params, { isToken: true }).catch(console.log)
      if (resp.result) {
        this.tableOps.data = resp.result.rows
        this.tableOps.table.total = resp.result.total
      } else if (resp.success) {
        this.tableOps.data = []
        this.tableOps.table.total = 0
      } else {
        this.tableOps.data = []
        this.tableOps.table.total = 0
        this.$message({
          type: 'error',
          message: resp.message
        })
      }
    }
  }
}
</script>
<style scoped>
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
::v-deep .el-card {
  border: 0px solid #ebeef5;
}
</style>
