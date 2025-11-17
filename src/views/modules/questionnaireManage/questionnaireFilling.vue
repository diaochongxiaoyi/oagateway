<template>
  <div>
    <div class="top-title">
      <span class="span-title">问卷填报</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="activeName === '0' ? formOption.formItems : formOption.formItems1"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <el-tabs v-model="activeName" style="margin: 0 30px" @tab-click="handleClick">
      <el-tab-pane label="我的问卷" name="0"> </el-tab-pane>
      <el-tab-pane label="填报记录" name="1"></el-tab-pane>
      <tr-table
        ref="table"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="activeName === '0' ? tableOption.columns : tableOption.columns1"
        :row-buttons="activeName === '0' ? tableOption.rowButtons : []"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
    </el-tabs>
    <!-- <date-table></date-table> -->
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'

export default {
  name: 'questionnaire-filling',
  components: {
    CardTitle
  },
  data() {
    return {
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonsConfig: {
            label: '操作',
            align: 'center',
            minWidth: 150
          }
        },
        rowButtons: [
          {
            name: '填报',
            title: '填报',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/questionnaireManage/fillSurvey',
                query: {
                  id: row.id,
                  type: 'edit'
                }
              })
            },
            disabled: row => {
              return !row.allowAnswer
            }
          }
        ],
        columns: [
          {
            label: '标题',
            align: 'center',
            prop: 'title',
            minWidth: 150
          },
          {
            label: '问卷类型',
            align: 'center',
            prop: 'type',
            render: (text, row) => {
              return <span>{this.getDictName('survey_type', text)}</span>
            }
          },
          {
            label: '问卷状态',
            align: 'center',
            prop: 'state',
            render: (text, row) => {
              const dictName = this.activeName === '0' ? 'survey_state' : 'survey_paper_state'
              return <span>{this.getDictName(dictName, text)}</span>
            }
          },
          {
            label: '发布时间',
            align: 'center',
            prop: 'publishTime'
          }
        ],
        columns1: [
          {
            label: '标题',
            align: 'center',
            prop: 'title',
            minWidth: 150,
            render: (text, row) => {
              return (
                <el-link
                  type="primary"
                  onClick={() => {
                    this.$router.push({
                      path: '/questionnaireManage/fillSurvey',
                      query: {
                        type: 'view',
                        id: row.id
                      }
                    })
                  }}
                >
                  {text}
                </el-link>
              )
            }
          },
          {
            label: '问卷类型',
            align: 'center',
            prop: 'type',
            render: (text, row) => {
              return <span>{this.getDictName('survey_type', text)}</span>
            }
          },
          {
            label: '填报时间',
            align: 'center',
            prop: 'submitTime'
          }
        ]
      },
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10
        },
        formItems: [
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '问卷类型',
            prop: 'type',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'surveyTypeList'
          },
          {
            label: '问卷状态',
            prop: 'state',
            type: 'select',
            listTypeName: 'stateList'
          },
          {
            label: '发布时间',
            prop: 'publishTime',
            begin: 'startTime',
            end: 'endTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              format: 'yyyy-MM-dd',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        formItems1: [
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '问卷类型',
            prop: 'type',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'surveyTypeList'
          },
          {
            label: '填报时间',
            prop: 'submitTime',
            begin: 'startTime',
            end: 'endTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              format: 'yyyy-MM-dd',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        listTypes: {
          surveyTypeList: getDictionaryListFromType('survey_type'),
          stateList: getDictionaryListFromType('survey_state').filter(item => {
            return item.value === 'approve' || item.value === 'finish'
          })
        }
      },
      activeName: 0
    }
  },
  mounted() {
    this.loadData()
  },

  methods: {
    //获取字典数据
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => String(o.value) === String(value))
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    handleClick() {
      this.loadData()
    },
    //加载数据
    loadData() {
      const apiName = this.activeName === '0' ? 'surveySelf' : 'paperSelf'
      const formData = { ...this.formOption.formData }
      if (formData.publishTime) {
        formData.startTime = formData.publishTime[0]
        formData.endTime = formData.publishTime[1]
        delete formData.publishTime
        delete formData.publishTimestartTime
        delete formData.publishTimeendTime
      }
      if (formData.submitTime) {
        formData.startTime = formData.submitTime[0]
        formData.endTime = formData.submitTime[1]
        delete formData.submitTime
        delete formData.submitTimestartTime
        delete formData.submitTimeendTime
      }
      this.$commonGet('survey', apiName, formData)
        .then(res => {
          if (res.code === 200 && res.result && res.result.rows) {
            this.tableOption.table.data = res.result.rows
            this.tableOption.table.total = res.result.total
          } else {
            this.tableOption.table.data = []
            this.tableOption.table.total = 0
          }
        })
        .catch(console.log)
    },
    //重置，搜索，分页
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.formOption.formData.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.formOption.formData.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },
    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>

<style lang="scss" scoped></style>
