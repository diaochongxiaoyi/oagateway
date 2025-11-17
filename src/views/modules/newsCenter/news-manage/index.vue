<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">新闻管理</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="100px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <!-- <el-button v-for="item in btnData" :key="item.btnName" @click="oprate(item.btnCode)">{{ item.btnName }}</el-button> -->
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :top-buttons="tableOption.topButtons"
      :row-buttons="tableOption.rowButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :row-button-size="tableOption.table.rowButtonSize"
      :total="tableOption.table.total"
      @selection-change="handleSelectionChange"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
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
<script>
import TrTableDialog from '@/components/TrTableDialog'
import UserMsgDialog from '../opreate/userMsgDialog.vue'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'report-template',
  components: {
    UserMsgDialog,
    TrTableDialog
  },
  data() {
    const _planType = Object.assign(
      ...getDictionaryListFromType('news_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _cmsState = Object.assign(
      ...getDictionaryListFromType('news_cms_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _operateType = Object.assign(
      ...getDictionaryListFromType('news_operate_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      userid: '',
      selectionList: [],
      dialogOption: {
        formData: {},
        listTypes: {
          operationTypeList: []
        },
        formItems: [
          {
            label: '操作时间',
            prop: 'operateTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: { valueFormat: 'yyyy-MM-dd' }
          },
          {
            label: '操作者',
            prop: 'operatorName',
            bind: { placeholder: '请输入姓名' }
          },
          {
            label: '员工号',
            prop: 'operatorNo',
            bind: { placeholder: '请输入员工号' }
          },
          {
            label: '新闻标题',
            prop: 'newsTitle',
            bind: { placeholder: '请输入员工号' }
          },
          {
            label: '操作类型',
            type: 'select',
            prop: 'operateType',
            listTypeName: 'operationTypeList',
            bind: { placeholder: '请选择操作类型' }
          }
        ],
        columns: [
          {
            label: '操作时间',
            align: 'center',
            minWidth: 180,
            prop: 'operateTime'
          },
          {
            label: '操作者',
            align: 'center',
            prop: 'operatorName'
          },
          {
            label: '员工号',
            align: 'center',
            prop: 'operatorNo'
          },
          {
            label: '操作类型',
            align: 'center',
            prop: 'operateType',
            render: row => {
              return <span>{_operateType[row]}</span>
            }
          },
          {
            label: '新闻标题',
            align: 'center',
            prop: 'newsTitle'
          },
          {
            label: '部门',
            align: 'center',
            prop: 'deptName'
          },
          {
            label: '审批说明',
            align: 'center',
            prop: 'operateRemark'
          }
        ],
        table: {},
        width: ''
      },
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '50', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 9,
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作',
            minWidth: 250 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '删除',
            type: 'primary',
            title: '删除',
            func: () => {
              this.deleteById()
            }
          },
          {
            name: '操作日志',
            title: '操作日志',
            func: () => {
              this.$refs['tr-table-dialog'].show()
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '设为置顶',
            title: '设为置顶',
            show: row => {
              return row.topFlag == 0
            },
            func: (row, index, tableData) => {
              this.oprate('newAdminZD', '设为置顶', row.id)
            }
          },
          {
            name: '取消置顶',
            title: '取消置顶',
            show: row => {
              return row.topFlag == 1
            },
            func: (row, index, tableData) => {
              this.oprate('newAdmincancelZD', '取消置顶', row.id)
            }
          },
          {
            name: '设为主推',
            title: '设为主推',
            show: row => {
              return row.recommendFlag == 0
            },
            func: (row, index, tableData) => {
              this.oprate('newAdminZT', '设为主推', row.id)
            }
          },
          {
            name: '取消主推',
            title: '取消主推',
            show: row => {
              return row.recommendFlag == 1
            },
            func: (row, index, tableData) => {
              this.oprate('newAdmincancelZT', '取消主推', row.id)
            }
          },
          {
            name: '设为头条',
            title: '设为头条',
            show: row => {
              return row.headlineFlag == 0
            },
            func: (row, index, tableData) => {
              this.oprate('newAdminTT', '设为头条', row.id)
            }
          },
          {
            name: '取消头条',
            title: '取消头条',
            show: row => {
              return row.headlineFlag == 1
            },
            func: (row, index, tableData) => {
              this.oprate('newAdmincancelTT', '取消头条', row.id)
            }
          },
          {
            name: '发布到官网',
            title: '发布到官网',
            disabled: row => {
              return row.cmsState == 'published'
            },
            func: (row, index, tableData) => {
              this.oprate('newMsgPublishCms', '发布到官网', row.id)
            }
          },

          {
            name: '删除',
            title: '删除',

            func: (row, index, tableData) => {
              this.deleteById(row.id)
            }
          }
        ],

        columns: [
          {
            label: '新闻标题',
            minWidth: 200,
            align: 'center',
            prop: 'title',
            render: (number, item, index) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({ path: '/newsCenter/myNews/view', query: { id: item.id, menu: 'newsManage' } })
                  }}
                >
                  {number}
                </span>
              )
            }
          },
          {
            label: '新闻栏目',
            minWidth: 170,
            align: 'center',
            prop: 'columnName'
          },

          {
            label: '状态',
            minWidth: 100,
            align: 'center',
            prop: 'state',
            render: row => {
              return <span>{_planType[row]}</span>
            }
          },

          {
            label: '发布时间',
            minWidth: 170,
            align: 'center',
            prop: 'publishTime'
          },
          {
            label: '发布人',
            align: 'center',
            prop: 'publishUserName',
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
            label: '阅读数',
            minWidth: 80,
            align: 'center',
            prop: 'readCount'
          },

          {
            label: '字数统计',
            minWidth: 80,
            align: 'center',
            prop: 'wordCount'
          },
          {
            label: '图片数量',
            minWidth: 80,
            align: 'center',
            prop: 'imageCount'
          },
          {
            label: '官网发布状态',
            minWidth: 80,
            align: 'center',
            prop: 'cmsState',
            render: row => {
              return <span>{_cmsState[row]}</span>
            }
          },
          {
            label: '是否置顶',
            minWidth: 80,
            align: 'center',
            prop: 'topFlag',
            render: row => {
              return <span>{row == '1' ? '是' : '否'}</span>
            }
          },
          {
            label: '是否主推',
            minWidth: 80,
            align: 'center',
            prop: 'recommendFlag',
            render: row => {
              return <span>{row == '1' ? '是' : '否'}</span>
            }
          },
          {
            label: '是否头条',
            minWidth: 80,
            align: 'center',
            prop: 'headlineFlag',
            render: row => {
              return <span>{row == '1' ? '是' : '否'}</span>
            }
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          approveList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ],
          stateList: getDictionaryListFromType('news_state')
        },
        formItems: [
          {
            label: '新闻标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '新闻栏目',
            prop: 'columnName'
          },
          {
            label: '是否置顶',
            prop: 'topFlag',
            type: 'select',
            listTypeName: 'approveList'
          },
          {
            label: '是否主推',
            prop: 'recommendFlag',
            type: 'select',
            listTypeName: 'approveList'
          },
          {
            label: '是否头条',
            prop: 'headlineFlag',
            type: 'select',
            listTypeName: 'approveList'
          },
          {
            label: '发布时间',
            prop: 'publishTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },

      btnId: null
    }
  },
  mounted() {
    this.loadData()
    this.operationTypeList()
  },
  methods: {
    operationTypeList() {
      this.dialogOption.listTypes.operationTypeList = getDictionaryListFromType('news_operate_type').filter(item => {
        return item.ext1.includes('manage')
      })
    },
    disableTemplate(val) {
      this.$confirm('请再次确认是否停用?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('newsCenter', 'newCloumnDisable', { id: val.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('停用成功')
            this.loadData()
          }
        })
      })
    },
    enableTemplate(val) {
      this.$confirm('请再次确认是否启用?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('newsCenter', 'newCloumnEnable', { id: val.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('启用成功')
            this.loadData()
          }
        })
      })
    },
    dialogReset() {
      this.dialogOption.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
    },
    oprate(api, name, id) {
      this.$confirm(name, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonPost('newsCenter', api, { id: id }).then(res => {
          if (res.code == 200) {
            this.$message.success('操作成功')
            this.loadData()
          } else {
            this.$message({
              type: 'info',
              message: '操作失败'
            })
          }
        })
      })
    },
    async chooseLoadFunc(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))

      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    async doGetContractByPage(params) {
      const resp = await this.$commonGet('newsCenter', 'newAdminLog', {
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
    //删除分类
    deleteById(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const apiName = val ? 'newAdminDel' : 'newAdminDelBatch'
          const ids = this.selectionList.map(item => item.id)
          this.$commonPost('newsCenter', apiName, val ? { id: val } : ids).then(res => {
            if (res.code == 200) {
              console.log(res.result)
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
    handleSelectionChange(row, val) {
      this.selectionList = row
    },
    handleClick() {},
    sendUserMsg(val) {
      this.userid = val.publishUserId
      this.$refs.userMsgDialog.showDialog()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('newsCenter', 'newAdminPage', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },
    back(val) {
      this.$commonGet('newsCenter', 'newMsgWithdraw', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('取回成功')
          this.loadData()
        }
      })
    },
    down(val) {
      this.$commonGet('newsCenter', 'newMsgoffline', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('下架成功')
          this.loadData()
        }
      })
    },
    public(val) {
      this.$commonGet('newsCenter', 'newMsgPublish', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('发布成功')
          this.loadData()
        }
      })
    },
    dialogCancel() {
      this.dialogOption.formData = {}
    },
    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.publishTime
      return params
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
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
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
.click {
  color: #00afff;
  cursor: pointer;
}
.arrow {
  cursor: pointer;
}
.online {
  color: #1890ff;
}
</style>
