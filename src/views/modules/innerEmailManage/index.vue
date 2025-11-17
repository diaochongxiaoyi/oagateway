<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div style="padding: 0">
    <div class="top-title">
      <span class="span-title">邮件管理</span>
    </div>
    <div class="padding20">
      <tr-search-form
        ref="searchForm"
        label-width="80px"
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
        :row-buttons="tableOption.rowButtons"
        :top-buttons="tableOption.topButtons"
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
    </div>
    <tr-table-dialog
      ref="tr-table-dialog"
      :load-func="chooseLoadFunc"
      :columns="dialogOption.columns"
      title="操作日志"
      :table="dialogOption.table"
      :form-data="dialogOption.formData"
      :form-list-types="dialogOption.listTypes"
      :form-items="dialogOption.formItems"
      :error-msg="dialogOption.errorMsg"
      :show-confirm="false"
      @rest="dialogReset"
      @dialogCancel="dialogCancel"
    />
    <user-msg-dialog ref="userMsgDialog" :userid="userid"></user-msg-dialog>
  </div>
</template>
<config>
  {
      "title": "邮件管理"
  }
  </config>
<script>
import AccessoryUpload from '@/components/AccessoryUpload.vue'
import UserMsgDialog from '../innerEmail/opreate/userMsgDialog.vue'
import TrTableDialog from '@/components/TrTableDialog'
export default {
  name: 'matters2',
  components: {
    AccessoryUpload,
    UserMsgDialog,
    TrTableDialog
  },
  data() {
    return {
      fileList: [],
      selectionList: [],
      dialogOption: {
        formData: {},
        listTypes: {
          operationTypeList: [
            { label: '查看', value: 'view' },
            {
              label: '删除',
              value: 'delete'
            },
            {
              label: '下载',
              value: 'download'
            }
          ]
        },
        formItems: [
          {
            label: '操作时间',
            prop: 'operationDate',
            type: 'daterange',
            bind: { valueFormat: 'yyyy-MM-dd' }
          },
          {
            label: '操作者',
            prop: 'operationUserName',
            bind: { placeholder: '请输入姓名' }
          },
          {
            label: '员工号',
            prop: 'operationUserNo',
            bind: { placeholder: '请输入员工号' }
          },
          {
            label: '操作类型',
            type: 'select',
            prop: 'operationType',
            listTypeName: 'operationTypeList',
            bind: { placeholder: '请选择操作类型' }
          },
          {
            label: '发件人',
            prop: 'senderName',
            bind: { placeholder: '请输入发件人' }
          },
          {
            label: '发件单位',
            prop: 'senderCompanyName',
            bind: { placeholder: '请输入发件单位' }
          },
          {
            label: '发件部门',
            prop: 'senderDeptName',
            bind: { placeholder: '请输入发件部门' }
          },
          {
            label: '发件时间范围',
            prop: 'sendTime',
            type: 'daterange',
            bind: {
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        columns: [
          {
            label: '操作时间',
            align: 'center',
            minWidth: 180,
            prop: 'operationDate'
          },
          {
            label: '操作者',
            align: 'center',
            prop: 'operationUserName'
          },
          {
            label: '员工号',
            align: 'center',
            prop: 'operationUserNo'
          },
          {
            label: '操作类型',
            align: 'center',
            prop: 'operationType',
            render: text => {
              return <span>{text === 'view' ? '查看' : text === 'delete' ? '删除' : '下载'}</span>
            }
          },
          {
            label: '邮件标题',
            align: 'center',
            prop: 'title'
          },
          {
            label: '发件人',
            align: 'center',
            prop: 'senderName'
          },
          {
            label: '单位',
            align: 'center',
            prop: 'senderCompanyName'
          },
          {
            label: '发件部门',
            align: 'center',
            prop: 'senderDeptName'
          },
          {
            label: '发送时间',
            align: 'center',
            minWidth: 180,
            prop: 'sendTime'
          }
        ],
        table: {},
        width: ''
      },
      managerList: [],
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
        topButtons: [
          {
            name: '批量删除', // 按钮名称
            title: '新增组织信息', // 按钮提示
            type: 'primary', // 按钮类型
            func: row => {
              this.deleteData(row)
            }
          },
          {
            name: '操作日志',
            title: '',
            func: row => {
              this.oprate(row)
            }
          }
        ],
        columns: [
          {
            label: '标题',
            minWidth: 200,
            align: 'center',
            prop: 'title',
            render: (text, row) => {
              return (
                <span style="cursor:pointer" onClick={event => this.toDetail(row, 'admin')}>
                  {text}
                </span>
              )
            }
          },
          {
            label: '单位',
            align: 'center',
            prop: 'senderCompanyName'
          },
          {
            label: '发件人',
            align: 'center',
            minWidth: 150,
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
            label: '发件部门',
            align: 'center',
            minWidth: 100,
            prop: 'senderDeptName'
          },
          {
            label: '发送时间',
            align: 'center',
            minWidth: 150,
            prop: 'sendTime'
          },
          {
            label: '阅读',
            align: 'center',
            prop: 'readNum',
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
            prop: 'opinionNum',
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
      }
    }
  },
  activated() {
    this.getSysManager()
  },

  methods: {
    deleteData(val) {
      if (!this.selectionList.length) {
        this.$message.warning('请选择需要删除的邮件')
        return
      }
      this.$confirm('请确认是否要永久删除所选邮件，数据删除后将无法恢复，请谨慎操作！', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('docexFile', 'adminDelete', this.selectionList).then(res => {
            if (res.code === 200) {
              this.$message.success('删除成功')
              this.tableOption.table.pageNum = 1
              this.loadData()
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
    dialogReset() {
      this.dialogOption.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
    },
    dialogCancel() {
      this.dialogOption.formData = {}
    },
    chooseResult() {
      this.$refs['tr-table-dialog'].cancel()
    },
    getSysManager() {
      this.$commonGet('base', 'getSysManager', { sysCode: 'oaGateway' }).then(resp => {
        if (resp.code == 200 && resp.result) {
          this.managerList = resp.result.map(item => item.orgId)
          this.loadData()
        } else {
          this.$message.error('获取系统管理员失败')
        }
      })
    },
    oprate(val) {
      this.$refs['tr-table-dialog'].show()
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10,
        status: 0
      }
      this.formOption.formData.pageNum = 1
      this.loadData()
    },

    loadData(val) {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      formData.pageNum = this.tableOption.table.pageNum
      formData.pageSize = this.tableOption.table.pageSize
      formData.sendTimeStart = formData.sendTime ? formData.sendTime[0] : null
      formData.sendTimeEnd = formData.sendTime ? formData.sendTime[1] : null
      delete formData.sendTime
      delete formData.sendTimeBegin
      formData.orgIds = this.managerList.toString()
      this.$commonPost('docexFile', 'adminPageQuery', formData).then(res => {
        if (res.code === 200) {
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
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    toDetail(val, type) {
      this.$router.push({
        path: '/innerEmailManage/detail',
        query: {
          id: val.id,
          isAdmin: type,
          orgIds: this.managerList.toString()
        }
      })
    },
    async chooseLoadFunc(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))
      param.operationDateStart = param.operationDateBegin
      param.sendTimeStart = param.sendTimeBegin
      delete param.operationDate
      delete param.operationDateBegin
      delete param.sendTime
      delete param.sendTimeBegin
      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    async doGetContractByPage(params) {
      const resp = await this.$commonGet('docexFile', 'pageQuery', {
        ...params
      })
      if (resp.code === 200 && resp.result) {
        return {
          rows: resp.result?.rows ?? [],
          total: resp.result?.total ?? 0
        }
      } else {
        return {
          rows: [],
          total: 0
        }
      }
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

.all {
  width: calc(100vw - 260px);
}
.new {
  color: red;
  font-size: 10px;
  font-weight: 400;
  vertical-align: top;
}
.top-title {
  height: 66px;
  width: 100%;
  align-items: center;
  display: flex;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 10px solid #f1f1f1;
  span {
    padding-left: 25px;
  }
}
</style>
