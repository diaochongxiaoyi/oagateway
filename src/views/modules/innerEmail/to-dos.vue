<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <card-title-new :search="true" title="待办事项" @handleSearch="handleSearch"></card-title-new>
    <el-tabs v-model="activeName" class="paddinglr30" @tab-click="handleClick">
      <el-tab-pane label="全部" name="all"> </el-tab-pane>
      <el-tab-pane label="未读" name="0"></el-tab-pane>
      <el-tab-pane label="已读" name="1"></el-tab-pane>
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <opreate-btn-list :btn-data="btnData" :btn-id="selectionList" :docx-id="docxId" @loadData="loadData"> </opreate-btn-list>
      <tr-table
        ref="table"
        :class="$parent.leftMenuShow ? 'half' : 'all'"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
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
import CardTitleNew from '@/components/CardTitleNewStyle'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import OpreateBtnList from './opreate/opreateBtnList.vue'
import UserMsgDialog from './opreate/userMsgDialog.vue'
export default {
  name: 'matters2',
  components: {
    CardTitleNew,
    AccessoryUpload,
    OpreateBtnList,
    UserMsgDialog
  },
  data() {
    return {
      fileList: [],
      selectionList: [],
      userid: null,
      docxId: null,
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
            minWidth: 250,
            align: 'center',
            prop: 'title',
            render: (text, row) => {
              if (row.readState === 0) {
                return (
                  <span onClick={event => this.toDetail(row, 1)} style="color:#000;font-weight:700;cursor:pointer">
                    <span class="new">NEW</span>
                    {text}
                  </span>
                )
              } else {
                return (
                  <span style="cursor:pointer" onClick={event => this.toDetail(row, 1)}>
                    {text}
                  </span>
                )
              }
            }
          },
          {
            label: '单位',
            align: 'center',
            prop: 'senderCompanyName'
          },

          {
            label: '发件部门',
            align: 'center',
            minWidth: 100,
            prop: 'senderDeptName'
          },
          {
            label: '发件人',
            align: 'center',
            minWidth: 100,
            prop: 'senderName',
            render: (text, row) => {
              return (
                <div onClick={event => this.sendUserMsg(row)} class="arrow">
                  <i class="el-icon-user-solid online"></i>
                  <span>{text}</span>
                </div>
              )
            }
          },
          {
            label: '接收时间',
            align: 'center',
            minWidth: 150,
            prop: 'receiveTime'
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
          status: 0
        },
        formItems: [
          {
            label: '标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '发件人',
            prop: 'senderName',
            type: 'input'
          },
          {
            label: '发件部门',
            prop: 'senderDeptName',
            type: 'input'
          },
          {
            label: '接收时间',
            prop: 'receiveTime',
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
      activeName: this.$route.query.type ? this.$route.query.type : 'all',
      btnData: [
        { btnName: '转入流程', btnCode: 'to-flow', isDone: false },
        // { btnName: '转公告', btnCode: 'to-notice' },
        // { btnName: '存档', btnCode: 'to-save' },
        { btnName: '批量完成', btnCode: 'to-batchComplete' }
      ]
    }
  },
  activated() {
    this.loadData()
  },

  methods: {
    handleClick(val) {
      debugger
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10,
        status: 0
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },

    loadData(val) {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      console.log(formData, 1)
      formData.pageNum = this.tableOption.table.pageNum
      formData.pageSize = this.tableOption.table.pageSize
      formData.status = 0
      formData.readState = this.activeName === 'all' ? null : this.activeName
      formData.receiveTimeStart = formData.receiveTime ? formData.receiveTime[0] : null
      formData.receiveTimeEnd = formData.receiveTime ? formData.receiveTime[1] : null
      delete formData.receiveTime
      delete formData.receiveTimeBegin
      this.$commonGet('docexFile', 'detailPageQuery', formData).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result?.rows ?? []
          this.tableOption.table.total = res.result?.total ?? 0
        }
      })
    },
    handleSearch(val) {
      if (val === '') {
        this.$message.warning('请输入检索内容')
        return
      }
      // window.open('/newsCenter/allNews?keyWord=' + this.searchInput, '_blank')
      this.$router.push({
        path: '/innerEmail/email-search',
        query: {
          searchData: val,
          type: 'innerEmail'
        }
      })
    },
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
      this.docxId = row.length == 1 ? row[0].docexFileId || row[0].id * 1 : null
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    toDetail(val, type) {
      this.$router.push({
        path: '/innerEmail/todos-detail',
        query: {
          id: val.id,
          type: type
        }
      })
    },
    sendUserMsg(val) {
      this.userid = val.senderId
      this.$refs.userMsgDialog.showDialog()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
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
  margin-right: 2px;
}
::v-deep .tr-search-form {
  padding: 0 !important;
}
.half {
  padding-left: 0 !important;
}
</style>
