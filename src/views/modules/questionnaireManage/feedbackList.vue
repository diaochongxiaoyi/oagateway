<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-07-10 15:42:29
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">测评反馈</span>
    </div>
    <div style="display: inline-block; min-height: 25rem; width: 100%">
      <div>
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
        <div style="margin-top: 35px; padding: 0 30px 0 30px">
          <el-card v-for="item in tableOption.data" :key="item.id" shadow="hover" style="margin-top: 10px">
            <template slot="header">
              <el-row>
                <el-col :span="12">
                  <span style="white-space: pre-wrap; width: 95%; display: block; word-break: break-all">{{ item.title }}</span>
                </el-col>
                <el-col :span="4">
                  <span style="font-size: 12px">ID:{{ item.code }}</span>
                </el-col>
                <el-col :span="2">
                  <el-tag :type="item.state === 'approve' ? 'success' : 'info'">
                    {{ getDictName('survey_state', item.state) }}
                  </el-tag>
                </el-col>
                <el-col :span="2">
                  <span style="font-size: 12px">答卷:{{ item.answerNum === null ? 0 : item.answerNum }}</span>
                </el-col>
                <el-col :span="4">
                  <span style="font-size: 12px">{{ item.createTime }}</span>
                </el-col>
              </el-row>
            </template>
            <el-row>
              <el-col :span="3">
                <el-button
                  type="text"
                  icon="el-icon-s-data"
                  :disabled="!(item.answerNum > 0)"
                  @click="statisticAnalysis(item.id, item.title)"
                  >统计分析</el-button
                >
              </el-col>
              <el-col :span="3">
                <el-button type="text" icon="el-icon-view" :disabled="!(item.answerNum > 0)" @click="viewAnswerPaper(item.id, item.title)"
                  >查看答卷</el-button
                >
              </el-col>
              <el-col :span="3">
                <el-button
                  type="text"
                  icon="el-icon-edit-outline"
                  :disabled="!(item.feedbackBy && item.feedbackBy == userId && item.type == 2)"
                  @click="feebBack(item.id, 'edit')"
                  >整改反馈</el-button
                >
              </el-col>
              <el-col :span="9">
                <el-button
                  type="text"
                  icon="el-icon-view"
                  :disabled="!(item.feedbackFlag && item.feedbackFlag == 1)"
                  @click="feebBack(item.id, 'view')"
                  >查看反馈</el-button
                >
              </el-col>
              <el-col :span="3">
                <!-- <span>满意度总分：{{ item.total }}/{{ item.total }}</span> -->
                <span style="font-size: 12px"
                  >满意度总分：
                  <span v-if="item.userTotal && item.surveyTotal">{{ item.userTotal }} / {{ item.surveyTotal }}</span>
                  <span v-else>无</span>
                </span>
              </el-col>
              <el-col :span="3">
                <!-- <span>满意度总分：{{ item.total }}/{{ item.total }}</span> -->
                <span style="font-size: 12px"
                  >满意度单题分：
                  <span v-if="item.userSingle && item.surveySingle">{{ item.userSingle }} / {{ item.surveySingle }}</span>
                  <span v-else>无</span>
                </span>
              </el-col>
            </el-row>
          </el-card>
        </div>
        <el-pagination
          v-if="tableOption.table.total > 0"
          :current-page.sync="tableOption.table.pageNum"
          :page-sizes="[5, 10, 15, 20]"
          :page-size="tableOption.table.pageSize"
          layout="total,sizes, prev, pager, next,jumper"
          :total="tableOption.table.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        >
        </el-pagination>
        <el-empty v-if="tableOption.table.total === 0" description="暂无数据"></el-empty>
      </div>
    </div>
  </div>
</template>

<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'feed-back-list',
  components: {
    CardTitle
  },
  data() {
    return {
      userId: this.$store.getters.userId,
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
      // statusOptions: getDictionaryListFromType('survey_state').filter(item => {
      //   return item.value !== 'invalid'
      // }),
      surveyTypes: getDictionaryListFromType('survey_type'),
      //没有字典，暂时存储
      surveyState: getDictionaryListFromType('survey_state').filter(item => {
        return item.value !== 'invalid'
      }),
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
            label: '反馈状态',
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
            return item.value !== 'invalid' && item.value !== 'init' && item.value !== 'empty'
          }),
          //
          feedBackSate: getDictionaryListFromType('feedback_state')
        }
      }
    }
  },
  created() {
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
          this.$commonPost('survey', 'saveSurvey', data, { isToken: true }).then(resp => {
            if (resp.success) {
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
    onSearch() {
      this.tableOption.table.pageNum = 1
      const searchdata = {
        state: this.state,
        title: this.title
      }
      this.fetchPageList(searchdata)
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
    deleteSurvey(id) {
      this.$confirm('即将执行删除操作, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if (id) {
          this.$commonGet('survey', 'delete', { id }).then(resp => {
            if (resp.success) {
              this.$message({
                type: 'success',
                message: resp.message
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
          title: title,
          rectification: true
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
      this.fetchPageList(true)
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.fetchPageList(true)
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
      const searchdata = {
        state: this.state,
        title: this.title
      }
      this.fetchPageList(searchdata)
    },
    async fetchPageList(searchdata) {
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
      const resp = await this.$commonGet('survey', 'feedbackPageQuery', params, { isToken: true }).catch(console.log)
      if (resp.result) {
        this.tableOption.data = resp.result.rows
        this.tableOption.table.total = resp.result.total
      } else {
        this.tableOption.data = []
        this.tableOption.table.total = 0
      }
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
</style>
