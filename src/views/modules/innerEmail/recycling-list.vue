<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">回收箱</span>
    </div>
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="我的发起" name="start"> </el-tab-pane>
      <el-tab-pane label="我的经办" name="agent"></el-tab-pane>
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <div class="paddinglr30">
        <opreate-btn-list :btn-data="btnData" :btn-id="selectionList" @recovery="recovery" @delete="deletees" @loadData="loadData">
        </opreate-btn-list>
      </div>
      <tr-table
        ref="table"
        :class="$parent.leftMenuShow ? 'half' : 'all'"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="formOption.formData.type === 'start' ? tableOption.columns : tableOption.columns1"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        :is-show-select="true"
        :selection-length="selectionList.length"
        @selection-change="handleSelectionChange"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
    </el-tabs>
    <user-msg-dialog ref="userMsgDialog" :userid="userid"></user-msg-dialog>
  </div>
</template>
<config>
  {
      "title": "内部邮件",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import OpreateBtnList from './opreate/opreateBtnList.vue'
import UserMsgDialog from './opreate/userMsgDialog.vue'
export default {
  name: 'recycling-list',
  components: {
    CardTitle,
    AccessoryUpload,
    OpreateBtnList,
    UserMsgDialog
  },
  data() {
    return {
      fileList: [],
      selectionList: [],
      activeName: 'start',
      userid: null,
      tableOption: {
        maxHeight: 500,
        table: {
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        rowButtons: [],
        columns: [
          {
            label: '标题',
            minWidth: 200,
            align: 'center',
            prop: 'title',
            render: (text, row) => {
              return (
                <span class="item-title" onClick={event => this.toDetail(row)}>
                  {text}
                </span>
              )
            }
          },
          {
            label: '发送时间',
            align: 'center',
            minWidth: 150,
            prop: 'sendTime'
          },
          {
            label: '发件部门',
            align: 'center',
            minWidth: 100,
            prop: 'senderDeptName'
          },

          {
            label: '已阅',
            align: 'center',
            prop: 'readNum'
          },
          {
            label: '已回复',
            align: 'center',
            prop: 'opinionNum'
          },
          {
            label: '附件',
            align: 'center',
            prop: 'attachFileNum'
          }
        ],
        columns1: [
          {
            label: '标题',
            minWidth: 200,
            align: 'center',
            prop: 'title',
            render: (text, row) => {
              return (
                <span class="item-title" onClick={event => this.toDetail(row)}>
                  {text}
                </span>
              )
            }
          },
          {
            label: '发送时间',
            align: 'center',
            minWidth: 150,
            prop: 'sendTime'
          },
          {
            label: '发件部门',
            align: 'center',
            minWidth: 100,
            prop: 'senderDeptName'
          },

          {
            label: '阅读',
            align: 'center',
            prop: 'readState',
            render: (text, row) => {
              if (text === 0) {
                return <span>未读</span>
              } else {
                return <span>已读</span>
              }
            }
          },
          {
            label: '答复',
            align: 'center',
            prop: 'opinionFlag',
            render: (text, row) => {
              if (text === 0) {
                return <span>未答复</span>
              } else {
                return <span>已答复</span>
              }
            }
          },
          {
            label: '附件',
            align: 'center',
            prop: 'attachFileNum'
          }
        ]
      },
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10,
          type: 'start'
        },
        formItems: [
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },

          {
            label: '发件部门',
            prop: 'senderDeptName',
            type: 'input'
          },
          {
            label: '发送时间',
            prop: 'sendTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },
      btnData: [
        { btnName: '批量删除', btnCode: 'to-delete', btnStyle: 'primary' },
        { btnName: '批量恢复', btnCode: 'to-recovery', btnStyle: 'primary' }
      ]
    }
  },

  activated() {
    this.loadData()
  },

  methods: {
    handleClick(val) {
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.loadData()
    },
    recovery(val) {
      const params = {
        docexIdList: val.toString(),
        type: this.formOption.formData.type
      }
      this.$commonPost('docexRecycle', 'docexFilesRecover', params).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.loadData()
        }
      })
    },
    deletees(val) {
      const params = {
        docexIdList: val.toString(),
        type: this.formOption.formData.type
      }
      this.$commonPost('docexRecycle', 'docexFilesDelv2', params).then(res => {
        if (res.code === 200) {
          this.$message.success('操作成功')
          this.loadData()
        }
      })
    },
    loadData(val) {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      this.formOption.formData.type = this.activeName
      formData.type = this.activeName
      formData.sendTimeEnd = formData.sendTime ? formData.sendTime[1] : null
      formData.sendTimeStart = formData.sendTime ? formData.sendTime[0] : null
      delete formData.sendTime
      delete formData.sendTimeBegin
      this.$commonGet('docexRecycle', 'pageRecycle', formData).then(res => {
        if (res.code === 200) {
          // console.log(res.result.rows)
          this.tableOption.table.data = res.result?.rows ?? []
          this.tableOption.table.total = res.result?.total ?? 0
        }
      })
    },
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
    },
    formSearchClick() {
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.formOption.formData.pageNum = val
      this.loadData()
    },
    toDetail(val) {
      this.$router.push({
        path: '/innerEmail/recycling-detail',
        query: {
          id: val.id,
          type: this.formOption.formData.type
        }
      })
    },
    sendUserMsg(val) {
      this.userid = val.senderId
      this.$refs.userMsgDialog.showDialog()
    },
    handleSizeChange(val) {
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

<style lang="scss" scoped>
.online {
  color: #1890ff;
}
.arrow {
  cursor: pointer;
}

.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
.new {
  color: red;
  font-size: 10px;
  font-weight: 400;
  vertical-align: top;
}
.item-title {
  color: #1890ff;
  &:hover {
    cursor: pointer;
  }
}
::v-deep .el-tabs__header {
  padding: 0 30px !important;
}
::v-deep .tr-search-form {
  padding-top: 0 !important;
}
</style>
