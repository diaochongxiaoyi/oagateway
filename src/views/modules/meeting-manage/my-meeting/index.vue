<template>
  <div>
    <div class="top-title">
      <span class="span-title">我的会议</span>
    </div>
    <el-tabs v-model="activeName" style="margin: 0 30px" @tab-click="handleClick">
      <el-tab-pane label="我发起的" name="0"> </el-tab-pane>
      <el-tab-pane label="我参加的" name="1"></el-tab-pane>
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
    <el-button type="primary" class="top-button" @click="addMeeting">新增</el-button>

    <tr-table
      ref="table"
      class="paddinglr30"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :row-buttons="activeName === '0' ? tableOption.rowButtons : []"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :total="tableOption.table.total"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
    <!-- <date-table></date-table> -->
  </div>
</template>
<config>
  {
      "title": "我的会议",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import AddMeeting from './add-meeting.vue'
import DateTable from '../meeting-reservation/date-table.vue'
import { getDictionaryListFromType } from '@/utils'
import { getOrganId } from '@/utils/index.js'

export default {
  name: 'index',
  components: {
    CardTitle,
    AccessoryUpload,
    AddMeeting,
    DateTable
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
            name: '编辑',
            title: '编辑信息',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/meetingManage/addMeeting',
                query: {
                  type: 'edit',
                  id: row.id
                }
              })
            },
            disabled: row => {
              return row.state !== 'init' && row.state !== 'not_approve' && row.state !== 'canceled'
            }
          },
          {
            name: '取消',
            title: '取消',
            func: (row, index, tableData) => {
              this.cancelMeeting(row.id)
            },
            disabled: row => {
              return row.state !== 'to_begin' && row.state !== 'in_progress'
            }
          },
          {
            name: '删除',
            title: '删除信息',
            func: (row, index, tableData) => {
              this.deleteMeeting(row.id)
            },
            disabled: row => {
              return row.state !== 'init' && row.state !== 'not_approve' && row.state !== 'canceled' && row.state !== 'ended'
            }
          }
        ],
        columns: [
          {
            label: '会议名称',
            align: 'center',
            prop: 'name',
            // minWidth: '100',
            render: (text, row) => {
              return (
                <el-link
                  type="primary"
                  onClick={() => {
                    this.$router.push({
                      path: '/meetingManage/meetingDetail',
                      query: {
                        type: 'detail',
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
            label: '会议室',
            align: 'center',
            prop: 'roomName'
            // minWidth: '100'
          },
          {
            label: '通知状态',
            align: 'center',
            prop: 'remindState',
            render: (text, row) => {
              return <span>{this.getDictName('meeting_remind_state', text)}</span>
            }
          },
          {
            label: '会议状态',
            align: 'center',
            prop: 'state',
            render: (text, row) => {
              return <span>{this.getDictName('meeting_state', text)}</span>
            }
          },
          {
            label: '审批意见',
            align: 'center',
            prop: 'approveContent',
            show: () => {
              return this.activeName && this.activeName === '0'
            }
          },
          {
            label: '开始时间',
            align: 'center',
            prop: 'startTime'
          },
          {
            label: '结束时间',
            align: 'center',
            prop: 'endTime'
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
            prop: 'name',
            type: 'input'
          },
          {
            label: '会议室',
            prop: 'roomId',
            type: 'select',
            labelKey: 'name',
            valueKey: 'id',
            listTypeName: 'meetingroomList'
          },
          {
            label: '通知状态',
            prop: 'remindState',
            type: 'select',
            listTypeName: 'statusList'
          },
          {
            label: '会议状态',
            prop: 'state',
            type: 'select',
            listTypeName: 'meetingstatusList'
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
              format: 'yyyy-MM-dd HH:mm',
              valueFormat: 'yyyy-MM-dd HH:mm'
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
              format: 'yyyy-MM-dd HH:mm',
              valueFormat: 'yyyy-MM-dd HH:mm'
            }
          }
        ],
        listTypes: {
          meetingroomList: [],
          statusList: getDictionaryListFromType('meeting_remind_state'),
          meetingstatusList: getDictionaryListFromType('meeting_state')
        }
      },
      activeName: 0
    }
  },
  mounted() {
    this.getAllRoom()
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
    //获取所有会议室
    async getAllRoom() {
      try {
        const orgIdList = await getOrganId('Button', '/meetingManage')
        const uniqueOrgIdList = Array.from(new Set(orgIdList))
        this.$commonPost('my-meeting', 'all', uniqueOrgIdList)
          .then(res => {
            if (res.code === 200) {
              this.formOption.listTypes.meetingroomList = res.result || {}
            }
          })
          .catch(console.log)
      } catch (error) {
        console.error('Error getting orgIdList:', error)
      }
    },
    //新增会议
    addMeeting() {
      this.$router.push({
        path: '/meetingManage/addMeeting',
        query: {
          type: 'add'
        }
      })
    },
    //切换我的会议/收到的会议
    handleClick() {
      this.tableOption.table.pageNum = 1
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    //加载数据
    loadData() {
      const apiName = this.activeName === '0' ? 'selfPageQuery' : 'selfAttendPageQuery'
      const formData = this.formOption.formData
      delete formData.meetingStart
      delete formData.meetingEnd
      this.$commonGet('my-meeting', apiName, formData)
        .then(res => {
          if (res.code === 200) {
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
          }
        })
        .catch(console.log)
    },
    //取消会议
    cancelMeeting(id) {
      this.$confirm('请再次确认是否取消?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('my-meeting', 'cancel', { id: id })
          .then(res => {
            if (res.code === 200) {
              this.$message.success('取消成功')
              this.loadData()
            }
          })
          .catch(console.log)
      })
    },
    //删除会议
    deleteMeeting(id) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('my-meeting', 'delFlagById', { id: id }).then(res => {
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
