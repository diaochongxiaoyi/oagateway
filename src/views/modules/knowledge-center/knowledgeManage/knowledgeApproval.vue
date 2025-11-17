<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">知识审批</span>
    </div>
    <el-tabs v-model="activeName" class="paddinglr30" @tab-click="handleClick">
      <el-tab-pane :label="'待审批（' + noApprovalNum + '）'" name="all"> </el-tab-pane>
      <el-tab-pane label="已审批" name="0"></el-tab-pane>
      <tr-search-form
        ref="searchForm"
        label-width="80px"
        :form-items="activeName === 'all' ? formOption.formItems : formOption.formItems1"
        :data="formOption.formData"
        :list-types="formOption.listTypes"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <tr-table
        ref="table"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="activeName === 'all' ? tableOption.columns : tableOption.columns1"
        :top-buttons="activeName === 'all' ? tableOption.topButtons : []"
        :row-buttons="activeName === 'all' ? tableOption.rowButtons : []"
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
    <el-dialog title="批量审批" :visible.sync="approveDialog" width="50%" :before-close="beforeClose">
      <el-form ref="form1" :model="formData" label-width="100px" class="demo-ruleForm">
        <el-form-item label="审批决策" prop="approveOption" :rules="[{ required: true, message: '请输入审批决策' }]">
          <el-radio-group v-model="formData.approveOption">
            <el-radio label="0">同意</el-radio>
            <el-radio label="1">不同意</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="审批意见"
          prop="approveContent"
          :rules="[{ required: formData.approveOption === '1', message: '请输入审批决策' }]"
        >
          <el-input v-model.number="formData.approveContent" type="textarea" :autosize="{ minRows: 4 }"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="approveDialog = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<config>
    {
        "keepAlive": true
    }
  </config>
<script>
import CardTitle from '@/components/CardTitle'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'knowledge-approval',
  components: {
    CardTitle,
    AccessoryUpload
  },
  data() {
    return {
      fileList: [],
      approveDialog: false,
      activeName: 'all',
      selectionList: [],
      userid: null,
      formData: {},
      //待审批数目
      noApprovalNum: 0,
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
        rowButtons: [
          {
            name: '审批',
            title: '审批',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/knowledgeCenter/knowledgeApprovalDetail',
                query: {
                  type: row.type,
                  id: row.id
                }
              })
            }
          }
        ],
        topButtons: [
          {
            name: '批量审批', // 按钮名称
            type: 'primary',
            func: (row, index, tableData) => {
              // 按钮点击事件

              this.approve()
            }
          }
        ],
        columns: [
          {
            label: '审批类型',
            align: 'center',
            prop: 'type',
            render: (text, row) => {
              return <span>{text === 0 ? '知识发布' : '知识借阅'}</span>
            }
          },
          {
            label: '申请人',
            align: 'center',
            minWidth: 70,
            prop: 'applyUserName'
          },
          {
            label: '知识标题',
            align: 'center',
            minWidth: 180,
            prop: 'knowledgeName'
          },
          {
            label: '知识编码',
            align: 'center',
            minWidth: 150,
            prop: 'knowledgeCode'
          },
          {
            label: '所属目录',
            align: 'center',
            minWidth: 150,
            prop: 'catalogyIsnName'
          },
          {
            label: '申请时间',
            align: 'center',
            minWidth: 150,
            prop: 'applyTime'
          },

          {
            label: '借阅信息',
            align: 'center',
            prop: 'knowledgeBorrowInfo'
          }
        ],
        columns1: [
          {
            label: '审批类型',
            align: 'center',
            prop: 'type',
            render: (text, row) => {
              return <span>{text === 0 ? '知识发布' : '知识借阅'}</span>
            }
          },
          {
            label: '申请人',
            align: 'center',
            minWidth: 150,
            prop: 'applyUserName'
          },
          {
            label: '知识标题',
            align: 'center',
            minWidth: 100,
            prop: 'knowledgeName'
          },
          {
            label: '知识编码',
            align: 'center',
            minWidth: 150,
            prop: 'knowledgeCode'
          },
          {
            label: '所属目录',
            align: 'center',
            minWidth: 150,
            prop: 'catalogyIsnName'
          },
          {
            label: '申请时间',
            align: 'center',
            minWidth: 150,
            prop: 'applyTime'
          },

          {
            label: '借阅信息',
            align: 'center',
            prop: 'knowledgeBorrowInfo'
          },
          {
            label: '审批决策',
            align: 'center',
            prop: 'approveOptionStr'
          },
          {
            label: '审批意见',
            align: 'center',
            prop: 'approveContent'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          type: [
            { label: '知识发布', value: 0 },
            { label: '知识借阅', value: 1 }
          ],
          approveOptionList: [
            { label: '同意', value: '0' },
            { label: '不同意', value: '1' }
          ]
        },
        formItems: [
          {
            label: '审批类型',
            prop: 'type',
            type: 'select',
            listTypeName: 'type'
          },
          {
            label: '申请人',
            prop: 'applyUserName',
            type: 'input'
          },
          {
            label: '知识标题',
            prop: 'knowledgeName',
            type: 'input'
          }
        ],
        formItems1: [
          {
            label: '审批类型',
            prop: 'type',
            type: 'select',
            listTypeName: 'type'
          },
          {
            label: '知识标题',
            prop: 'knowledgeName',
            type: 'input'
          },
          {
            label: '审批决策',
            prop: 'approveOption',
            type: 'select',
            listTypeName: 'approveOptionList'
          }
        ]
      }
    }
  },
  watch: {
    approveDialog: {
      handler: function (val) {
        this.formData = {}
      },
      immediate: true
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    handleClick(val) {
      this.tableOption.table.data = []
      this.loadData()
      if (this.activeName === 'all') {
        this.tableOption.table.firstColumn = {
          keyField: 'id',
          type: 'selection', // type 类型 index radio selection
          width: '80', // width 对应列的宽度 string
          label: '序号', // label 显示的标题 string
          fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
          align: 'center' // align 对齐方式 string  left/center/right
        }
      } else {
        this.tableOption.table.firstColumn = null
      }
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    approve() {
      if (!this.selectionList.length) {
        this.$message.warning('至少选中一条数据')
      } else {
        // this.$refs['form'].$refs['tr-block-form'].clearValidate()

        this.approveDialog = true
        this.$refs['form1'].clearValidate()
      }
    },
    submitForm() {
      this.$refs['form1'].validate(valid => {
        if (valid) {
          this.formData.idList = this.selectionList
          this.$commonPost('knowledge', 'knowledgeAppIdList', this.formData).then(res => {
            if (res.code == 200) {
              this.$message.success('审批成功')
              this.approveDialog = false
              this.loadData()
            }
          })
        }
      })
    },
    beforeClose() {
      this.approveDialog = false
    },
    loadData(val) {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      formData.pageNum = this.tableOption.table.pageNum
      formData.pageSize = this.tableOption.table.pageSize
      formData.stateList = this.activeName === 'all' ? ['under_review'] : ['approve', 'not_approve']
      this.$commonPost('knowledge', 'approvePageQuery', formData).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result?.rows ?? []
          this.tableOption.table.total = res.result?.total ?? 0
          if (this.activeName == 'all') this.noApprovalNum = res.result?.total ?? 0
          this.tableOption.table.data.map(item => {
            item.approveOptionStr = item.approveOption === 0 ? '同意' : '不同意'
          })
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
}
</style>
