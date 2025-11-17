<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="container">
    <div class="left">
      <el-tabs style="width: 250px; height: 80vh; overflow-y: auto" type="border-card" @tab-click="handleClick">
        <el-input v-model="filterTextAll" oninput="value=value.replace(/\s+/g, '')" placeholder="输入关键字进行过滤"
          ><i slot="suffix" class="el-input__icon el-icon-search"></i>
        </el-input>
        <el-tree
          ref="allTree"
          node-key="id"
          class="filter-tree"
          :data="treeData"
          highlight-current
          :props="defaultProps"
          default-expand-all
          :filter-node-method="filterNode"
          :expand-on-click-node="false"
          @node-click="checkTree"
        >
          <template #default="{ node, data }">
            <div style="font-size: 14px; margin-top: 5px">
              <img
                :src="data.templateIcon ? data.templateIcon : defaultIcon"
                style="margin-top: -1px; margin-right: 5px; width: 16px; height: 16px; vertical-align: top"
              />
              <el-tooltip
                v-if="(data.templateState === 'disable' ? '(已停用)' : '') + node.label.length > 9"
                class="item"
                effect="dark"
                :content="(data.templateState === 'disable' ? '(已停用)' : '') + node.label"
                placement="top-start"
              >
                <span class="ellipsis-label"> <span v-if="data.templateState === 'disable'">(已停用)</span>{{ node.label }} </span>
              </el-tooltip>
              <span v-else class="ellipsis-label"> <span v-if="data.templateState === 'disable'">(已停用)</span>{{ node.label }} </span>
            </div>
          </template>
        </el-tree>
      </el-tabs>
    </div>
    <div class="right">
      <div class="top-title">
        <span class="span-title">汇报统计</span>
      </div>
      <div class="paddinglr30">
        <tr-search-form
          ref="searchForm"
          style="margin: 0"
          label-width="100px"
          :form-items="formOption.formItems"
          :data="formOption.formData"
          :list-types="formOption.listTypes"
          @reset="formResetClick"
          @search="formSearchClick"
        >
        </tr-search-form>
        <tr-table
          style="width: 100%"
          :table="tableOption.table"
          :data="tableOption.table.data"
          :columns="tableOption.columns"
          :page-size="tableOption.table.pageSize"
          :page-num="tableOption.table.pageNum"
          show-pagination
          :total="tableOption.table.total"
          :selection-length="selectionList.length"
          :is-show-select="true"
          @selection-change="handleSelectionChange"
          @current-change="handleCurrentChange"
          @size-change="handleSizeChange"
        >
          <!-- <template #titleSlot="{ scope: scope }">
            <div class="item-title" @click="toDetail(scope.row, 'details')">
              <span>{{ scope.row.name }} </span>
            </div>
          </template> -->
        </tr-table>
      </div>
    </div>
    <el-dialog title="提示" :visible.sync="dialogVisible" width="60%" :before-close="handleClose">
      <tr-search-form
        ref="searchForm"
        label-width="50px"
        :form-items="dialogSF.formItems"
        :data="dialogSF.formData"
        @reset="formResetClickSF"
        @search="formSearchClickSF"
      >
      </tr-search-form>
      <el-button type="primary" @click="open">填报提醒</el-button>
      <el-button type="primary" @click="fill">补填</el-button>
      <tr-table
        :table="dialogTable.table"
        :data="dialogTable.table.data"
        :columns="dialogTable.columns"
        :page-size="dialogData.pageSize"
        :page-num="dialogData.pageNum"
        show-pagination
        :total="dialogTable.table.total"
        @selection-change="handleSelectionChangeDialog"
        @current-change="currentChange"
        @size-change="sizeChange"
      >
      </tr-table>
      <el-dialog width="50%" title="补填设置" :visible.sync="innerVisible" append-to-body>
        <el-form ref="formname" :model="dialogData" label-width="120px" class="demo-ruleForm">
          <el-form-item label="截止填报时间" prop="fillDeadline" :rules="[{ required: true, message: '补填截止时间不能为空' }]">
            <el-date-picker
              v-model="dialogData.fillDeadline"
              :picker-options="pickerOptions"
              value-format="yyyy-MM-dd HH:mm:ss"
              type="datetime"
              placeholder="选择日期时间"
            >
            </el-date-picker>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
          <el-button @click="innerVisible = false">取 消</el-button>
          <el-button type="primary" @click="checkbt">确 定</el-button>
        </span>
      </el-dialog>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">关 闭</el-button>
      </span>
    </el-dialog>

    <!-- <article-loan ref="articleLoanRef"></article-loan> -->
  </div>
</template>

<script>
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'knowledge-list',
  components: {},
  data() {
    const _state = Object.assign(
      ...getDictionaryListFromType('ReportRecordState').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      defaultIcon: require('./reporeicon/process_icon.png'),
      dialogData: {
        fillDeadline: this.getNextDay(),
        pageNum: 1,
        pageSize: 10
      },
      pickerOptions: {
        disabledDate(time) {
          // 获取当前日期和时间
          const now = new Date()
          // 将时间转换为Date对象进行比较
          return time.getTime() < now.getTime() - 8.64e7
        }
      },
      dialogTable: {
        table: {
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          total: 0,

          // 当前页
          data: []
        },
        columns: [
          {
            label: '姓名',
            align: 'center',
            prop: 'userName'
          },
          {
            label: '单位',
            align: 'center',
            prop: 'userDeptName'
          }
        ]
      },
      dialogVisible: false,
      filterTextAll: '',
      formConfig: {},
      innerVisible: false,
      optionList: [],
      orgList: [],
      selectionList: [],
      selectionListDialog: [],
      treeData: [],
      icon1: require('./reporeicon/1.png'),
      icon2: require('./reporeicon/2.png'),
      icon3: require('./reporeicon/3.png'),
      icon4: require('./reporeicon/4.png'),
      icon5: require('./reporeicon/5.png'),
      icon6: require('./reporeicon/6.png'),
      icon7: require('./reporeicon/7.png'),
      parentId: null,
      favorList: [],
      defaultProps: {
        children: 'children',
        label: 'templateName'
      },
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
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonsConfig: {
            label: '操作',
            minWidth: 220 // minWidth/width
          }
        },

        columns: [
          {
            label: '汇报模板',
            align: 'center',
            prop: 'templateName'
          },
          {
            label: '汇报周期',
            align: 'center',
            prop: 'fillCycle'
          },
          {
            label: '已提交',
            align: 'center',
            prop: 'submitCount'
          },
          {
            label: '未提交',
            align: 'center',
            prop: 'notSubmitCount',
            render: (text, row) => {
              return (
                <span onClick={event => this.dialog(row)} style="cursor:pointer;color:red">
                  {text}
                </span>
              )
            }
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '汇报时间段',
            prop: 'cycleTime',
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
        ],

        listTypes: {
          stateList: getDictionaryListFromType('ReportRecordState')
        }
      },
      dialogSF: {
        formData: {},
        formItems: [
          {
            label: '姓名:',
            prop: 'userName',
            type: 'input'
          }
        ]
      },
      selectRow: {}
    }
  },
  watch: {
    filterTextAll(val) {
      this.$refs.allTree.filter(val)
    }
  },
  created() {},
  mounted() {
    this.loadTree()
  },
  methods: {
    checkbt() {
      this.$refs['formname'].validate(valid => {
        if (valid) {
          const param = {
            fillCycle: this.diallogParam.fillCycle,
            fillDeadline: this.dialogData.fillDeadline,
            fillUserIdList: this.selectionListDialog,
            reportTemplateId: this.diallogParam.reportTemplateId
          }
          this.$commonPost('workReport', 'fillSave', param).then(res => {
            if (res.code === 200) {
              this.$message.success('操作成功')
              this.innerVisible = false
            }
          })
        }
      })
    },
    fill() {
      if (!this.selectionListDialog.length) {
        this.$message.warning('请选择人员')
        return
      }
      this.innerVisible = true
    },
    open() {
      if (!this.selectionListDialog.length) {
        this.$message.warning('请选择人员')
        return
      }
      this.$confirm(`【工作汇报】人工提醒：您有一条【${this.diallogParam.templateName}】任务还未提交,请尽快提交?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        title: '提醒内容',
        type: 'warning'
      })
        .then(() => {
          this.addRemind()
        })
        .catch(() => {})
    },
    addRemind() {
      const param = {
        fillCycle: this.diallogParam.fillCycle,
        reportTemplateId: this.diallogParam.reportTemplateId,
        fillUserIdList: this.selectionListDialog,
        remindContent: `【工作汇报】人工提醒：您有一条【${this.diallogParam.templateName}】任务还未提交,请尽快提交!`
      }
      this.$commonPost('workReport', 'addRemind', param).then(res => {
        if (res.code == 200) {
          this.$message.success('发送成功')
        }
      })
    },
    handleClose() {
      this.dialogVisible = false
    },
    dialog(row) {
      this.diallogParam = {
        fillCycle: row.fillCycle,
        templateName: row.templateName,
        reportTemplateId: row.reportTemplateId
      }
      this.dialogVisible = true
      this.pageNoFillRecord(row)
    },
    getNextDay() {
      const now = new Date()
      now.setDate(now.getDate() + 1) // 将当前天数加1
      const year = now.getFullYear() // 获取年份
      let month = now.getMonth() + 1 // 获取月份，需要+1因为getMonth()返回的月份从0开始
      let day = now.getDate() // 获取当前天数
      let hours = now.getHours() // 获取小时
      let minutes = now.getMinutes() // 获取分钟
      let seconds = now.getSeconds() // 获取秒钟

      // 格式化月份、日期、小时、分钟和秒
      month = month < 10 ? '0' + month : month
      day = day < 10 ? '0' + day : day
      hours = hours < 10 ? '0' + hours : hours
      minutes = minutes < 10 ? '0' + minutes : minutes
      seconds = seconds < 10 ? '0' + seconds : seconds

      return year + '-' + month + '-' + day + ' ' + hours + ':' + minutes + ':' + seconds
    },
    pageNoFillRecord(row) {
      this.selectRow = row
      const param = {
        pageNum: this.dialogData.pageNum,
        pageSize: this.dialogData.pageSize,
        reportTemplateId: row.reportTemplateId,
        fillCycle: row.fillCycle,
        userName: this.dialogSF.formData.userName
      }
      this.$commonGet('workReport', 'pageNoFillRecord', param).then(res => {
        if (res.code === 200) {
          this.dialogTable.table.data = res?.result?.rows ?? []
          this.dialogTable.table.total = res?.result?.total ?? 0
        }
      })
    },

    renderContent(h, { node, data }) {
      return (
        <div>
          <img src={data.templateIcon} style="margin-right: 5px; width: 16px; height: 16px;    vertical-align: top;" />
          <span style="font-size:14px"> {node.label}</span>
        </div>
      )
    },
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
    },
    handleSelectionChangeDialog(row, val) {
      this.selectionListDialog = row.map(item => {
        return item.userId
      })
    },
    currentChange(val) {
      this.dialogData.pageNum = val
      this.pageNoFillRecord(this.selectRow)
    },
    sizeChange(val) {
      this.dialogData.pageSize = val
      this.dialogData.pageNum = 1
      this.pageNoFillRecord(this.selectRow)
    },
    loadTree(val) {
      this.$commonGet('workReport', 'listMyReceiveTemplate').then(res => {
        if (res.code == 200) {
          this.treeData = res?.result ?? []

          if (res.result.length) {
            // this.loadData(res.result)
            this.$nextTick(() => {
              this.$refs.allTree.setCurrentKey(this.parentId)
            })
          }
        }
      })
    },

    detail(val) {
      this.$router.push({
        path: '/workReport/reportAddform',
        query: {
          type: 'view',
          id: val.reportTemplateId,
          reportTemplateId: val.id
        }
      })
    },
    loadFavorList() {
      this.$commonGet('knowledge', 'favorCatalogyList').then(res => {
        if (res.code == 200) {
          this.favorList = res?.result ?? []
        }
      })
    },

    checkTree(val) {
      this.parentId = val.id
      this.loadData(val.id)
    },
    loadData() {
      const formData = this.getParam()
      this.$commonGet('workReport', 'pageQueryStatistic', formData).then(res => {
        if (res.code == 200) {
          this.tableOption.table.data = res?.result?.rows ?? []
          this.tableOption.table.total = res?.result?.total ?? 0
        }
      })
    },
    getParam() {
      let params = {}
      params = Object.assign(params, this.formOption.formData)
      params.reportTemplateId = this.parentId
      params.pageNum = this.tableOption.table.pageNum
      params.pageSize = this.tableOption.table.pageSize
      delete params.cycleTime
      return params
    },
    handleClick(tab, event) {
      console.log(tab, event)
      this.loadData(this.parentId)
    },
    filterNode(value, data) {
      if (!value) return true
      return data.templateName.indexOf(value) !== -1
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      if (!this.parentId) {
        this.$message.warning('请选择模板')
        return
      }
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClickSF() {
      this.dialogTable.table.pageNum = 1
      this.pageNoFillRecord(this.selectRow)
    },
    formResetClickSF() {
      this.dialogSF.formData = {}
      this.dialogTable.table.pageNum = 1
      this.pageNoFillRecord(this.selectRow)
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.loadData()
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
.container {
  display: flex;
  .actionItem {
    display: flex;
    gap: 5px;
    justify-content: space-between;
    align-items: center;
    padding: 6px 5px;
    &:hover {
      background-color: #f5f7fa;
      cursor: pointer;
      .actionItemRemove {
        display: inline;
      }
    }
    .actionItemRemove {
      font-size: 12px;
      min-width: 60px;
      color: #409eff;
      display: none;
    }
    .actionItemLabel {
      flex: 1;
      font-size: 14px;
      color: #606266;
      overflow: hidden; /* 隐藏溢出内容 */
      text-overflow: ellipsis; /* 对于文本，显示省略号 */
      white-space: nowrap; /* 防止文本换行 */
    }
  }
  .selected {
    background-color: #f0f7ff;
  }
  .left {
    width: 250px;
    // font-size: 14px;
    ::v-deep.el-tabs__content {
      overflow: auto;
      overflow-x: hidden;
    }
  }
  .right {
    padding-bottom: 0 !important;
    flex: 1;
    border-top: none;
    height: calc(100vh - 180px);
    border-bottom: none;
    border-right: none;
  }
  .half {
    width: calc(100vw - 400px - 120px);
  }
  .all {
    width: calc(100vw - 380px);
  }
  .item-title {
    color: #3ba8f9;
    cursor: pointer;
  }
  .custom-tree-node {
    flex: 1;
    // display: flex;
    display: grid;
    grid-template-columns: 1fr 0px; /* 1fr 表示可用空间的1份，50px 是右边固定列的宽度 */
    gap: 5px;
    align-items: center;
    justify-content: space-between;
    position: relative;
    width: calc(100% - 30px);
    &:hover {
      grid-template-columns: 1fr 50px; /* 1fr 表示可用空间的1份，50px 是右边固定列的宽度 */
    }
    .labelSpan {
      // flex: 1;
      // max-width: calc(100% - 70px);
      font-size: 14px;
      line-height: 20px;
      overflow: hidden; /* 隐藏溢出内容 */
      text-overflow: ellipsis; /* 对于文本，显示省略号 */
      white-space: nowrap; /* 防止文本换行 */
    }
    .buttonSpan {
      display: none;
      width: 50px;
      text-align: end;
    }
    &:hover {
      .buttonSpan {
        display: inline;
      }
    }
  }
}
.border-card {
  min-height: calc(100vh - 180px);
}
::v-deep .el-icon-caret-right {
  display: none;
}
.ellipsis-label {
  display: inline-block;
  max-width: 220px; /* 根据实际宽度调整 */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}
</style>
