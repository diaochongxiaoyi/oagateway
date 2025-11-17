<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ type === 'approval' ? '纪要审批' : '会议纪要' }}</span>
    </div>
    <el-tabs v-if="type === 'summary'" v-model="activeName" style="margin: 0 30px" @tab-click="handleClick">
      <el-tab-pane label="我发布的" name="0"> </el-tab-pane>
      <el-tab-pane label="我收到的" name="1"></el-tab-pane>
    </el-tabs>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <el-button v-if="type === 'summary'" class="top-button" type="primary" @click="addSummary">新增</el-button>

    <tr-table
      ref="table"
      class="paddinglr30"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :row-buttons="type === 'summary' ? tableOption.rowButtons1 : tableOption.rowButtons2"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :total="tableOption.table.total"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
    <!-- <tr-table
      v-else
      ref="table"
      class="all"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :row-buttons="tableOption.rowButtons2"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :total="tableOption.table.total"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table> -->
    <!-- <add-meeting ref="addMeetingRef"></add-meeting> -->
  </div>
</template>
<config>
  {
      "title": "会议纪要",
      "keepAlive": true
  }
</config>
<script>
import { getDictionaryListFromType } from '@/utils'
import CardTitle from '@/components/CardTitle'
export default {
  name: 'index',
  components: {
    CardTitle
  },
  props: {
    type: {
      type: String,
      default: 'summary'
    }
  },
  data() {
    return {
      fileList: [],
      userid: null,
      docxId: null,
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
        rowButtons1: [
          {
            name: '编辑',
            title: '编辑信息',
            disabled: row => {
              return row.state !== 'init' && row.state !== 'not_approve' && row.state !== 'canceled'
            },
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/meetingManage/addSummary',
                query: {
                  type: 'edit',
                  id: row.id
                }
              })
            },
            show: () => {
              return this.activeName === '0'
            }
          },
          {
            name: '删除',
            title: '删除信息',
            disabled: row => {
              return row.state !== 'init' && row.state !== 'not_approve' && row.state !== 'canceled' && row.state !== 'ended'
            },
            func: (row, index, tableData) => {
              this.deleteSummary(row.id)
            }
          }
        ],
        rowButtons2: [
          {
            name: '审批',
            title: '审批',
            disabled: row => {
              return row.state !== 'under_review'
            },
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/meetingManage/summaryApprovalDetail',
                query: {
                  id: row.meetingSummaryId,
                  meetingtype: 'approval',
                  approvalId: row.id
                }
              })
            }
          }
        ],
        columns: [
          {
            label: '会议名称',
            align: 'center',
            prop: 'meetingName',
            render: (text, row) => {
              return (
                <el-link
                  type="primary"
                  onClick={() => {
                    this.$router.push(
                      this.type === 'summary'
                        ? {
                            path: '/meetingManage/summaryDetail',
                            query: {
                              type: 'detail',
                              id: row.id
                            }
                          }
                        : {
                            path: '/meetingManage/summaryDetail',
                            query: {
                              type: 'detail',
                              id: row.meetingSummaryId,
                              meetingtype: 'approval'
                            }
                          }
                    )
                  }}
                >
                  {text}
                </el-link>
              )
            }
          },
          {
            label: '主持人',
            align: 'center',
            prop: 'hostUserName'
          },
          {
            label: '会议开始时间',
            align: 'center',
            prop: 'startTime'
          },
          {
            label: '会议结束时间',
            align: 'center',
            prop: 'endTime'
          },
          {
            label: '会议纪要时间',
            align: 'center',
            prop: 'publishTime'
          },
          {
            label: '状态',
            align: 'center',
            prop: 'state',
            // show: () => {
            //   return this.type === 'summary'
            // },
            render: (text, row) => {
              return <span>{this.getDictName(this.dictName, text)}</span>
            }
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
            label: '会议名称',
            prop: 'meetingName',
            type: 'input'
          },
          {
            label: '主持人',
            prop: 'hostUserName',
            type: 'input'
          },
          {
            label: '状态',
            prop: 'state',
            type: 'select',
            listTypeName: 'statusList'
          },
          {
            label: '会议开始时间',
            prop: 'meetingStart',
            begin: 'TimeBegin',
            end: 'TimeEnd',
            type: 'datetimerange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '会议结束时间',
            prop: 'meetingEnd',
            begin: 'TimeBegin',
            end: 'TimeEnd',
            type: 'datetimerange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          },
          {
            label: '会议纪要时间',
            prop: 'publish',
            begin: 'StartTime',
            end: 'EndTime',
            type: 'datetimerange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd HH:mm',
              format: 'yyyy-MM-dd HH:mm'
            }
          }
        ],
        listTypes: {
          statusList:
            this.type === 'summary'
              ? getDictionaryListFromType('meeting_summary_state')
              : getDictionaryListFromType('meeting_approve_state')
        }
      },
      activeName: 0,
      dictName: this.type === 'summary' ? 'meeting_summary_state' : 'meeting_approve_state'
    }
  },
  mounted() {
    this.loadData()
  },

  methods: {
    //获取字典数据
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => o.value === value)
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    //新增会议纪要
    addSummary() {
      this.$router.push({
        path: '/meetingManage/addSummary',
        query: {
          type: 'add'
        }
      })
    },
    //删除会议纪要
    deleteSummary(id) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('my-meeting', 'delFlagByIdMS', { id: id }).then(res => {
            if (res.code == 200) {
              this.$message.success('删除成功')
              this.loadData()
            } else {
              this.$message({
                type: 'info',
                message: '删除失败'
              })
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    //切换tab
    handleClick() {
      this.formOption.formData.pageNum = 1

      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    //加载数据
    loadData() {
      const apiName =
        this.type === 'summary' ? (this.activeName === '0' ? 'selfPageQueryMS' : 'selfReceivePageQuery') : 'selfApprovePageQueryMSA'
      const formData = this.formOption.formData
      delete formData.meetingStart
      delete formData.meetingEnd
      delete formData.publish
      this.$commonGet('my-meeting', apiName, formData)
        .then(res => {
          if (res.code === 200) {
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
          }
        })
        .catch(console.log)
    },
    //重置、搜索、分页
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10,
        status: 0
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.formOption.formData.pageNum = 1

      this.tableOption.table.pageNum = 1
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
