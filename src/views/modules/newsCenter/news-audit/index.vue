<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">新闻审核</span>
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
      :row-buttons="tableOption.rowButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :row-button-size="tableOption.table.rowButtonSize"
      :total="tableOption.table.total"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
    <user-msg-dialog ref="userMsgDialog" :userid="userid"></user-msg-dialog>
  </div>
</template>
<script>
import UserMsgDialog from '../opreate/userMsgDialog.vue'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'report-template',
  components: {
    UserMsgDialog
  },
  data() {
    const _planType = Object.assign(
      ...getDictionaryListFromType('news_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      userid: '',
      selectionList: [],
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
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
            minWidth: 100 // minWidth/width
          }
        },

        // 行操作按钮
        rowButtons: [
          {
            name: '审批',
            title: '审批',
            func: (row, index, tableData) => {
              this.$router.push({ path: '/newsCenter/newsAudit/add', query: { id: row.id } })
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
                    this.$router.push({ path: '/newsCenter/newsAudit/view', query: { id: item.id } })
                  }}
                >
                  {number}
                </span>
              )
            }
          },
          {
            label: '新闻栏目',
            minWidth: 200,
            align: 'center',
            prop: 'columnName'
          },
          {
            label: '创建人',
            align: 'center',
            prop: 'createByName',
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
            label: '创建时间',
            align: 'center',
            prop: 'createTime'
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
            label: '创建时间',
            prop: 'createTime',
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
  },
  methods: {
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
      this.$commonGet('newsCenter', 'newProcessList', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },

    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.createTime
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
