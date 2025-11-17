<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-07-10 15:42:29
-->
<template>
  <div
    v-loading.fullscreen.lock="fullscreenLoading"
    element-loading-text="问卷保存中"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <div class="top-title">
      <span class="span-title">问卷管理</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    >
    </tr-search-form>
    <div class="paddinglr30" tyle="display: inline-block; min-height: 25rem; width: 100%">
      <div>
        <el-button type="primary" @click="addSurveyFormShow = true">创建问卷</el-button>
        <div style="margin-top: 35px">
          <el-card v-for="item in tableOption.data" :key="item.id" shadow="hover" style="margin-top: 10px">
            <template slot="header">
              <el-row>
                <el-col :span="12">
                  <span style="white-space: pre-wrap; width: 95%; display: block; word-break: break-all">{{ item.title }}</span>
                </el-col>
                <el-col :span="4">
                  <span style="font-size: 14px">ID:{{ item.code }}</span>
                </el-col>
                <el-col :span="2">
                  <el-tag :type="getTagType(item)">
                    {{ getDictName('survey_state', item.state) }}
                  </el-tag>
                </el-col>
                <el-col :span="2">
                  <span style="font-size: 14px">答卷:{{ item.answerNum === null ? 0 : item.answerNum }}</span>
                </el-col>
                <el-col :span="4">
                  <span style="font-size: 14px">{{ item.createTime }}</span>
                </el-col>
              </el-row>
            </template>
            <el-row style="font-size: 14px">
              <el-col :span="3">
                <el-button
                  size="medium"
                  type="text"
                  :disabled="item.state !== 'init' || item.answerNum > 0"
                  icon="el-icon-edit-outline"
                  @click="editSurvey(item.id, item.type)"
                  >设计问卷</el-button
                >
              </el-col>
              <el-col :span="3">
                <el-button
                  type="text"
                  size="medium"
                  icon="el-icon-s-data"
                  :disabled="!(item.answerNum > 0)"
                  @click="statisticAnalysis(item.id, item.title)"
                  >统计分析</el-button
                >
              </el-col>
              <el-col :span="3">
                <el-button
                  size="medium"
                  type="text"
                  icon="el-icon-view"
                  :disabled="!(item.answerNum > 0)"
                  @click="viewAnswerPaper(item.id, item.title)"
                  >查看详情</el-button
                >
              </el-col>
              <el-col :span="9">
                <el-button
                  size="medium"
                  type="text"
                  icon="el-icon-view"
                  :disabled="!(item.feedbackFlag == '1')"
                  @click="feebBack(item.id, 'view')"
                  >查看反馈</el-button
                >
              </el-col>
              <el-col :span="2">
                <el-button
                  v-if="item.state === 'init' || item.state == 'stop'"
                  size="medium"
                  type="text"
                  icon="el-icon-video-play"
                  @click="publishSurvey(item.id)"
                  >发布</el-button
                >
                <el-button v-else size="medium" type="text" icon="el-icon-video-pause" @click="disableSurvey(item.id)">停止</el-button>
              </el-col>
              <el-col :span="2">
                <el-button size="medium" type="text" icon="el-icon-delete" @click="deleteSurvey(item.id)">删除</el-button>
              </el-col>
              <el-col :span="2">
                <el-button size="medium" type="text" icon="el-icon-copy-document" @click="copySurvey(item.id)">复制</el-button>
              </el-col>
            </el-row>
          </el-card>
          <div v-if="tableOption.data.length === 0">
            <el-empty description="暂无数据"></el-empty>
          </div>
        </div>
        <el-pagination
          :current-page.sync="tableOption.table.pageNum"
          :page-sizes="[5, 10, 15, 20]"
          :page-size="tableOption.table.pageSize"
          layout="total,sizes, prev, pager, next,jumper"
          :total="tableOption.table.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
      </div>
      <el-dialog v-if="addSurveyFormShow" title="创建问卷" :visible.sync="addSurveyFormShow" width="400px" @close="cancelToList">
        <el-form ref="addSurveyForm" :model="addSurveyForm" :rules="addSurveyFormRule" label-width="80px" style="margin-bottom: -30px">
          <el-form-item label="问卷名称" prop="title">
            <el-input v-model="addSurveyForm.title" placeholder="请输入问卷名称" style="width: 100%" maxlength="64" />
          </el-form-item>
          <el-form-item label="问卷类型" prop="surveyType">
            <el-select v-model="addSurveyForm.surveyType" placeholder="请选择问卷类型" style="width: 100%">
              <el-option v-for="item in surveyTypes" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="cancelToList">取 消</el-button>
          <el-button type="primary" @click="confirmAddSurvey">确 定</el-button>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'questionnaire-manage',
  components: {
    CardTitle
  },
  props: {
    newQues: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      addSurveyFormShow: this.newQues ? this.newQues : false,
      fullscreenLoading: false,
      addSurveyFormRule: {
        title: [{ required: true, message: '请输入问卷名称', trigger: 'blur' }],
        surveyType: [{ required: true, message: '请选择问卷类型', trigger: 'blur' }]
      },
      addSurveyForm: {
        title: '',
        surveyType: ''
      },
      time: '',
      title: '',
      state: '',
      timeSort: '',
      timeSortOptions: [
        {
          label: '时间顺序',
          value: 'asc'
        },
        {
          label: '时间倒序',
          value: 'desc'
        }
      ],
      statusOptions: getDictionaryListFromType('survey_state').filter(item => {
        return item.value !== 'invalid'
      }),
      surveyTypes: getDictionaryListFromType('survey_type'),
      tableOption: {
        data: [
          // { id: '10086', name: '投票问卷', endNum: 1, createTime: '2023-7-11 13:53', status: 'success', statusName: '已发布' },
          // { id: '10087', name: '投票问卷', endNum: 1, createTime: '2023-7-11 13:53', status: 'success', statusName: '已发布' },
          // { id: '10088', name: '投票问卷', endNum: 1, createTime: '2023-7-11 13:53', status: 'success', statusName: '已发布' },
          // { id: '10089', name: '投票问卷', endNum: 1, createTime: '2023-7-11 13:53', status: 'success', statusName: '已发布' }
        ],
        table: {
          pageNum: 1,
          pageSize: 5,
          total: 0
        }
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '问卷标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '问卷状态',
            prop: 'state',
            type: 'select',
            listTypeName: 'surveyState'
          },
          {
            label: '类型',
            prop: 'type',
            type: 'select',
            listTypeName: 'surveyTypes'
          },
          {
            label: '是否反馈',
            prop: 'feedbackFlag',
            type: 'select',
            listTypeName: 'feedBackSate'
          },
          {
            label: '发布时间',
            prop: 'publishTime',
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
          //没有字典，暂时存储
          surveyTypes: getDictionaryListFromType('survey_type'),
          //没有字典，暂时存储
          surveyState: getDictionaryListFromType('survey_state').filter(item => {
            return item.value !== 'invalid' && item.value !== 'empty'
          }),
          //
          feedBackSate: getDictionaryListFromType('feedback_state')
          // [
          //   { label: '无反馈', value: '0' },
          //   { label: '有反馈', value: '1' }
          // ]
        }
      }
    }
  },
  // watch: {
  //   '$route.query.setQuestionnaireOpen': {
  //     handler(val) {
  //       if (val) {
  //         this.addSurveyFormShow = true
  //       }
  //     },
  //     immediate: true
  //   }
  // },
  created() {
    // if (this.newQues) this.addSurveyFormShow = true
    this.fetchPageList()
  },
  activated() {
    this.fetchPageList()
  },
  methods: {
    async copySurvey(id) {
      this.$confirm('您是否确认复制当前问卷?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonGet('survey', 'getInfo', { id }).then(resp => {
          const data = resp.result
          data.title = data.title + '-副本'
          delete data.id
          delete data.code
          data.treeNodeList.map(item => {
            this.deletId(item)
          })
          this.fullscreenLoading = true
          this.$commonPost('survey', 'saveSurvey', data, { isToken: true }).then(resp => {
            if (resp.success) {
              this.fullscreenLoading = false
              this.$router.push({
                path: '/questionnaireManage/editSurvey',
                query: {
                  id: resp.result,
                  surveyType: data.type
                }
              })
            }
          })
        })
      })
    },
    // 递归删除id
    deletId(source) {
      delete source.id
      if (source.children && source.children.length > 0) {
        source.children.map(item => {
          this.deletId(item)
        })
      }
    },
    publishSurvey(id) {
      this.$commonGet('survey', 'publish', { id }).then(resp => {
        if (resp.success) {
          this.$message({ message: '发布成功', type: 'success' })
          this.fetchPageList()
        } else {
          this.$message(resp.message)
        }
      })
    },
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => o.value === value)
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    getTagType(item) {
      if (item.state === 'approve') return 'success'
      else if (item.state === 'stop') return 'info'
      else if (item.state === 'finish') return 'danger'
      else if (item.state === 'init') return ''
      else return 'info'
    },
    deleteSurvey(id) {
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if (id) {
          this.$commonPost('survey', 'delete', { id }).then(resp => {
            if (resp.success) {
              this.$message({
                type: 'success',
                message: resp.message ? resp.message : '删除成功'
              })
              // 删除后跳到第一页
              this.tableOption.table.pageNum = 1
              this.fetchPageList()
            } else {
              this.$message({
                type: 'error',
                message: resp.message
              })
            }
          })
          return
        }
      })
    },
    disableSurvey(id) {
      this.$confirm('状态设为’停止‘后将不能填写, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonGet('survey', 'disable', { id }).then(resp => {
          if (resp.success) {
            this.$message({ message: '暂停成功', type: 'success' })
            this.fetchPageList()
          } else {
            this.$message(resp.message)
          }
        })
        return
      })
    },
    viewAnswerPaper(id, title) {
      this.$router.push({
        path: '/questionnaireManage/answerPaperList',
        query: {
          id: id,
          title: title
        }
      })
    },
    editSurvey(id, type) {
      this.$router.push({
        path: '/questionnaireManage/editSurvey',
        query: {
          id: id,
          surveyType: type
        }
      })
    },
    statisticAnalysis(id, title) {
      this.$router.push({
        path: '/questionnaireManage/statisticAnalysis',
        query: {
          id: id,
          title: title
        }
      })
    },
    addSurvey() {
      this.addSurveyForm = {
        surveyType: '',
        title: ''
      }
      this.addSurveyFormShow = true
    },
    confirmAddSurvey() {
      this.$refs['addSurveyForm'].validate(valid => {
        if (valid) {
          this.$router.push({
            path: '/questionnaireManage/setQuestionnaire',
            query: this.addSurveyForm
          })
          this.addSurveyFormShow = false
        }
      })
    },
    feebBack(id, type) {
      this.$router.push({
        path: '/questionnaireManage/feedBack',
        query: {
          id: id,
          type: type
        }
      })
    },
    // recoveryStation() {
    //   this.tag = 'Rcovery'
    // },
    // mySurvey() {
    //   this.tag = 'MySurvey'
    //   this.tableOption.table.pageNum = 1
    //   this.fetchPageList()
    // },
    formSearchClick() {
      console.log(this.formOption.formData)
      this.tableOption.table.pageNum = 1
      this.fetchPageList()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.fetchPageList()
    },
    handleSizeChange(pageSize) {
      this.tableOption.table = {
        ...this.tableOption.table,
        pageSize
      }
      this.fetchPageList(true)
    },
    handleCurrentChange(pageNum) {
      this.tableOption.table = {
        ...this.tableOption.table,
        pageNum
      }
      this.fetchPageList()
    },
    async fetchPageList() {
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        // stateList: 'init,approve,stop',
        // isDesc: this.timeSort === 'asc' ? false : true,
        ...this.formOption.formData
      }
      if (params.publishTime) {
        params.publishStartTime = params.publishTime ? params.publishTime[0] : null
        params.publishEndTime = params.publishTime ? params.publishTime[1] : null
        delete params.publishTime
        delete params.publishTimeBegin
        delete params.publishTimeEnd
      }
      const resp = await this.$commonGet('survey', 'surveyPageQuery', params, { isToken: true }).catch(console.log)
      if (resp.result && resp.result.rows && resp.result.rows.length > 0) {
        this.tableOption.data = resp.result.rows
        this.tableOption.table.total = resp.result.total
      } else {
        this.tableOption.data = []
        this.tableOption.table.total = 0
      }
      // this.tableOption.data = [
      //   { id: '10086', title: '投票问卷', endNum: 1, createTime: '2023-7-11 13:53', status: 'success', statusName: '已发布', type: '0' },
      //   { id: '10087', title: '投票问卷', endNum: 1, createTime: '2023-7-11 13:53', status: 'success', statusName: '已发布', type: '1' },
      //   { id: '10088', title: '投票问卷', endNum: 1, createTime: '2023-7-11 13:53', status: 'success', statusName: '已发布', type: '2' },
      //   { id: '10089', title: '投票问卷', endNum: 1, createTime: '2023-7-11 13:53', status: 'success', statusName: '已发布', type: '0' }
      // ]
    },
    cancelToList() {
      this.$router.push({
        path: '/questionnaireManage/questionnaireManageMain'
      })
      this.addSurveyFormShow = false
      // this.$parent.selectItems('0')
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog {
  display: flex;
  flex-direction: column;
  margin: 0 !important;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  /*height:600px;*/
  max-height: calc(100% - 200px);
  max-width: calc(100% - 30px);
}
.el-dialog .el-dialog__body {
  flex: 1;
  overflow: auto;
}
::v-deep .el-table--border {
  border: 0 !important;
}
::v-deep .el-button.is-disabled {
  color: #6d6d6d;
}
</style>
