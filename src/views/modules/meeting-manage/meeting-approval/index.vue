<template>
  <div>
    <div class="top-title">
      <span class="span-title">会议审批</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <div>
      <tr-table
        ref="table"
        class="all"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
    </div>
  </div>
</template>
<config>
  {
      "title": "会议审批",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
import { getOrganId } from '@/utils/index.js'
export default {
  name: 'index',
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
            minWidth: 100
          }
        },
        rowButtons: [
          {
            name: '审批',
            title: '会议审批',
            disabled: row => {
              return row.state !== 'under_review'
            },
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/meetingManage/approvalDetail',
                query: {
                  type: 'detail',
                  id: row.meetingId,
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
                    this.$router.push({
                      path: '/meetingManage/approvalDetail',
                      query: {
                        type: 'null',
                        id: row.meetingId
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
          },
          {
            label: '会议类型',
            align: 'center',
            prop: 'meetingType',
            render: (text, row) => {
              return <span>{this.getDictName('meeting_type', String(text))}</span>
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
          },
          {
            label: '审批状态',
            align: 'center',
            prop: 'state',
            render: (text, row) => {
              return <span>{this.getDictName('meeting_approve_state', String(text))}</span>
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
            label: '会议室',
            prop: 'roomId',
            type: 'select',
            labelKey: 'name',
            valueKey: 'id',
            listTypeName: 'meetingroomList'
          },
          {
            label: '会议类型',
            prop: 'meetingType',
            type: 'select',
            listTypeName: 'meetingTypeList'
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
          meetingTypeList: getDictionaryListFromType('meeting_type')
        }
      }
    }
  },
  mounted() {
    this.loadData()
    this.getAllRoom()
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

    //加载数据
    loadData() {
      const formData = this.formOption.formData
      delete formData.meetingStart
      delete formData.meetingEnd
      this.$commonGet('my-meeting', 'selfApprovePageQuery', formData)
        .then(res => {
          if (res.code === 200) {
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
          }
        })
        .catch(console.log)
    },
    //查询、重置、分页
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
