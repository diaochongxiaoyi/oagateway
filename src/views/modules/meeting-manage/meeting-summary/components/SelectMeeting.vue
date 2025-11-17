<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: chester 1220488845@qq.com
 * @Date: 2024-10-16 11:44:49
-->
<template>
  <el-dialog
    v-if="infoOption.visible"
    :title="infoOption.title"
    :visible.sync="infoOption.visible"
    :width="infoOption.width"
    @close="handleClose"
  >
    <div>
      <tr-search-form
        ref="searchForm"
        label-width="100px"
        :form-items="formOption.formItems"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <tr-table
        ref="table"
        class="all"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        @radio-change="handleRadioChange"
      >
      </tr-table>
    </div>
    <div slot="footer" class="footer">
      <el-button icon="el-icon-close" @click="handleClose">取消</el-button>
      <el-button type="primary" icon="el-icon-check" @click="submit">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: 'SelectMeeting',
  props: {
    meetingId: {
      type: Number,
      default: null
    },
    returnId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      infoOption: {
        title: '选择会议',
        visible: false,
        width: '800'
      },
      selectMeeting: {},
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          firstColumn: {
            width: 60,
            type: 'radio'
          }
        },
        columns: [
          {
            label: '会议名称',
            align: 'center',
            prop: 'name',
            render: (text, row) => {
              return (
                <el-link
                  type="primary"
                  onClick={() => {
                    this.$router.push({
                      path: '/meetingManage/meetingDetail',
                      query: {
                        type: 'detail',
                        id: row.id,
                        returnId: this.returnId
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
        ]
      }
    }
  },
  watch: {
    meetingId: {
      handler(val) {
        if (val !== null) {
          this.loadData()
        }
      },
      immediate: true,
      deep: true
    }
  },
  created() {},
  methods: {
    show() {
      this.infoOption.visible = true
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.loadData()
    },
    handleClose() {
      this.infoOption.visible = false
    },
    submit() {
      this.$emit('getMeeting', this.selectMeeting)
      this.handleClose()
    },
    //加载数据
    loadData() {
      const formData = this.formOption.formData
      delete formData.meetingStart
      delete formData.meetingEnd
      this.$commonGet('my-meeting', 'selfMeetingPageQuery', formData)
        .then(res => {
          if (res.code === 200) {
            //筛选进行中和已结束的
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
            if (this.meetingId !== null) {
              res.result.rows.forEach(item => {
                if (item.id === this.meetingId) {
                  this.selectMeeting = item
                  this.$emit('getMeeting', this.selectMeeting)
                }
              })
            }
          }
        })
        .catch(console.log)
    },
    //选中
    handleRadioChange(val) {
      console.log('val= ', val)
      this.selectMeeting = val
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
