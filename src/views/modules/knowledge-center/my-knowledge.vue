<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div class="container">
    <div class="top-title">
      <span class="span-title">我的知识</span>
    </div>
    <el-tabs v-model="activeTab" style="padding-bottom: 0" class="paddinglr30" @tab-click="handleClick">
      <el-tab-pane label="我的发布" name="mySubmit"> </el-tab-pane>
      <el-tab-pane label="我的收藏" name="myFavorite"> </el-tab-pane>
      <el-tab-pane label="我的借阅" name="myBorrow"> </el-tab-pane>
      <el-tab-pane label="我的草稿" name="myDraft"> </el-tab-pane>
      <el-tab-pane label="分享给我的" name="shareToMe"> </el-tab-pane>
    </el-tabs>
    <tr-search-form
      ref="searchForm"
      style="padding-top: 0"
      label-width="80px"
      :form-items="activeFormItems"
      :list-types="formOption.listTypes"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <tr-table
      :class="$parent.isCollapse ? 'all' : 'half'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="activeColumns"
      :top-buttons="activeTopButtons"
      :row-buttons="activeRowButtons"
      :row-button-size="tableOption.table.rowButtonSize"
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
      <template #nameSlot="{ scope: scope }">
        <div class="item-title" @click="toDetail(scope.row, 'details')">
          <span>{{ scope.row.name }} </span>
        </div>
      </template>
      <template #myFavor="{ scope: scope }">
        <div
          :class="{ 'item-title': scope.row.operateRole == 'view_download' || scope.row.operateRole == 'view' }"
          @click="
            scope.row.operateRole == 'view_download' || scope.row.operateRole == 'view'
              ? toDetail(scope.row, 'details', 'knowledgeId')
              : () => {}
          "
        >
          <span>{{ scope.row.knowledgeName }} </span>
        </div>
      </template>

      <template #nameSlotShareMe="{ scope: scope }">
        <div
          :class="{ 'item-title': scope.row.operateRole == 'view' || scope.row.operateRole == 'view_download' }"
          @click="scope.row.operateRole == 'view' || scope.row.operateRole == 'view_download' ? toDetail(scope.row, 'details') : () => {}"
        >
          <span>{{ scope.row.name }} </span>
        </div>
      </template>
      <template #stateSlot="{ scope: scope }">
        <span>
          {{
            formOption.listTypes.submitStateList.find(i => i.type == scope.row.state)
              ? formOption.listTypes.submitStateList.find(i => i.type == scope.row.state).label
              : '未获取状态'
          }}
        </span>
      </template>
      <template #stateSlotBorrow="{ scope: scope }">
        <span>
          {{
            formOption.listTypes.submitStateList.find(i => i.type == scope.row.knowledgeState)
              ? formOption.listTypes.submitStateList.find(i => i.type == scope.row.knowledgeState).label
              : '未获取状态'
          }}
        </span>
      </template>
      <template #borrowStateSlot="{ scope: scope }">
        <span>
          {{
            formOption.listTypes.borrowStateList.find(i => i.type == scope.row.borrowState)
              ? formOption.listTypes.borrowStateList.find(i => i.type == scope.row.borrowState).label
              : '未获取状态'
          }}
        </span>
      </template>
      <template #borrowTimeSlot="{ scope: scope }">
        <span>
          {{ borrowPeriod(scope.row) }}
        </span>
      </template>
      <template #operationAuthoritySlot="{ scope: scope }">
        <span>
          {{
            formOption.listTypes.operationAuthorityList.find(i => i.type == scope.row.operateRole)
              ? formOption.listTypes.operationAuthorityList.find(i => i.type == scope.row.operateRole).label
              : '未获取状态'
          }}
        </span>
      </template>
    </tr-table>
    <article-loan ref="articleLoanRef" type="second"></article-loan>
    <change-history ref="changeHistoryRef"></change-history>
  </div>
</template>

<script>
import knowledge from '@/apis/modules/knowledge'
import articleLoan from './compoent/articleLoan.vue'
import changeHistory from './compoent/changeHistory.vue'
export default {
  name: 'my-knowledge',
  components: {
    articleLoan,
    changeHistory
  },
  data() {
    return {
      activeTab: this.$route.query.tab ? this.$route.query.tab : 'mySubmit',
      orgParentIds: this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds,
      selectionList: [],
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
          data: [
            {
              id: 1,
              name: '测试',
              knowState: 0,
              loanState: 0,
              operationAuthority: 1
            },
            {
              id: 2,
              name: '测试1',
              knowState: 1,
              loanState: 0,
              operationAuthority: 0
            },
            {
              id: 3,
              name: '测试2',
              knowState: 2,
              loanState: 1,
              operationAuthority: 2
            }
          ],
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 5,
          rowButtonsConfig: {
            label: '操作栏',
            width: 200
          }
        },
        // 顶部操作按钮
        topButtons: [
          {
            name: '批量下架',
            title: '批量下架',
            type: 'primary', // 按钮类型
            func: () => {
              this.offBatch()
            }
          },
          {
            name: '批量删除',
            title: '批量删除',
            type: 'primary', // 按钮类型
            func: () => {
              this.delFlagBatch()
            }
          }
        ],
        topButtons2: [
          {
            name: '批量删除',
            title: '批量删除',
            type: 'primary', // 按钮类型
            func: () => {
              this.delFlagBatch()
            }
          }
        ],
        rowButtons: [
          {
            name: '取回',
            title: '取回',
            show: row => {
              return row.state == 'under_review'
            },
            func: (row, index, tableData) => {
              this.retrieve(row)
            }
          },
          {
            name: '编辑',
            title: '编辑',
            show: row => {
              return row.state == 'published' || row.state == 'delisted'
            },
            func: (row, index, tableData) => {
              this.updateById(row)
            }
          },
          {
            name: '下架',
            title: '下架',
            show: row => {
              return row.state == 'published'
            },
            func: (row, index, tableData) => {
              this.offById(row)
            }
          },
          {
            name: '修改历史',
            title: '修改历史',
            show: row => {
              return row.state == 'published' || row.state == 'delisted'
            },
            func: (row, index, tableData) => {
              this.$refs.changeHistoryRef.open(row)
            }
          },
          {
            name: '删除',
            title: '删除',
            show: row => {
              return row.state == 'published' || row.state == 'delisted'
            },
            func: (row, index, tableData) => {
              this.delFlagById(row)
            }
          }
        ],
        rowButtons2: [
          {
            name: '取消收藏',
            title: '取消收藏',
            func: (row, index, tableData) => {
              // this.toDetail(row)
              this.cancelFavor(row)
            }
          }
        ],
        rowButtons3: [
          {
            name: '再次借阅',
            title: '再次借阅',
            show: row => {
              return row.borrowState == 'expired'
            },
            func: (row, index, tableData) => {
              this.$refs.articleLoanRef.open(row)
            }
          }
        ],
        rowButtons4: [
          {
            name: '修改',
            title: '修改',
            func: (row, index, tableData) => {
              this.updateById(row)
            }
          },
          {
            name: '删除',
            title: '删除',
            func: (row, index, tableData) => {
              this.delFlagById(row)
            }
          }
        ],
        rowButtons5: [
          {
            name: '借阅',
            title: '借阅',
            show: row => {
              return row.operateRole == 'borrow'
            },
            func: (row, index, tableData) => {
              this.$refs.articleLoanRef.open(row)
            }
          },
          {
            name: '查看',
            title: '查看',
            show: row => {
              return row.operateRole == 'view_download' || row.operateRole == 'view'
            },
            func: (row, index, tableData) => {
              this.toDetail(row, 'view', 'knowledgeId')
            }
          }
        ],
        columns: [
          {
            label: '标题',
            minWidth: 240,
            align: 'center',
            prop: 'name',
            slotName: 'nameSlot'
          },
          {
            label: '编号',
            minWidth: 180,
            align: 'center',
            prop: 'code'
          },

          {
            label: '所属目录',
            minWidth: 200,
            align: 'center',
            prop: 'catalogyIsnName'
          },
          {
            label: '发布时间',
            align: 'center',
            minWidth: 180,
            prop: 'publishTime',
            render: (column, row, index) => {
              return <span>{row.state !== 'under_review' ? row.publishTime : '-'}</span>
            }
          },
          {
            label: '知识状态',
            minWidth: 100,
            align: 'center',
            prop: 'state',
            slotName: 'stateSlot'
          },
          {
            label: '审批人',
            minWidth: 100,
            align: 'center',
            prop: 'approveUserName'
          },
          {
            label: '审批决策',
            minWidth: 100,
            align: 'center',
            prop: 'approveOption',
            render: (column, row, index) => {
              return <span>{row.approveOption === 0 ? '同意' : row.approveOption === 1 ? '不同意' : '-'}</span>
            }
          },
          {
            label: '审批意见',
            minWidth: 200,
            align: 'center',
            prop: 'approveContent'
          }
        ],
        columns2: [
          {
            label: '标题',
            minWidth: 300,
            align: 'center',
            prop: 'knowledgeName',
            slotName: 'myFavor'
          },
          {
            label: '编号',
            minWidth: 180,
            align: 'center',
            prop: 'knowledgeCode'
          },
          {
            label: '所属目录',
            minWidth: 200,
            align: 'center',
            prop: 'catalogyIsnName'
          },
          {
            label: '发布人',
            align: 'center',
            minWidth: 100,
            prop: 'publishByName'
          },
          {
            label: '发布时间',
            align: 'center',
            minWidth: 180,
            prop: 'publishTime'
          }
        ],
        columns3: [
          {
            label: '标题',
            minWidth: 300,
            align: 'center',
            prop: 'knowledgeName',
            slotName: 'myFavor'
          },
          {
            label: '编号',
            minWidth: 180,
            align: 'center',
            prop: 'knowledgeCode'
          },
          {
            label: '所属目录',
            minWidth: 200,
            align: 'center',
            prop: 'catalogyIsnName'
          },
          {
            label: '发布时间',
            align: 'center',
            minWidth: 180,
            prop: 'publishTime'
          },
          {
            label: '发布人',
            align: 'center',
            minWidth: 100,
            prop: 'publishByName'
          },
          {
            label: '状态',
            align: 'center',
            minWidth: 100,
            prop: 'knowledgeState',
            slotName: 'stateSlotBorrow'
          },
          {
            label: '借阅状态',
            align: 'center',
            minWidth: 100,
            prop: 'borrowState',
            slotName: 'borrowStateSlot'
          },
          {
            label: '借阅时间',
            align: 'center',
            minWidth: 180,
            prop: 'borrowTime'
          },
          {
            label: '借阅期限',
            align: 'center',
            minWidth: 200,
            prop: 'borrowEndTime',
            slotName: 'borrowTimeSlot'
          },
          {
            label: '审批决策',
            minWidth: 100,
            align: 'center',
            prop: ' approveOption',
            render: (column, row, index) => {
              return <span>{row.approveOption === 0 ? '同意' : row.approveOption === 1 ? '不同意' : '-'}</span>
            }
          },
          {
            label: '审批意见',
            minWidth: 200,
            align: 'center',
            prop: 'approveContent'
          }
        ],
        columns4: [
          {
            label: '标题',
            minWidth: 300,
            align: 'center',
            prop: 'name',
            slotName: 'nameSlot'
          },
          {
            label: '编号',
            minWidth: 180,
            align: 'center',
            prop: 'code'
          },
          {
            label: '所属目录',
            minWidth: 200,
            align: 'center',
            prop: 'catalogyIsnName'
          },
          {
            label: '创建时间',
            align: 'center',
            minWidth: 180,
            prop: 'createTime'
          },
          {
            label: '审批人',
            minWidth: 100,
            align: 'center',
            prop: 'approveUserName'
          },
          {
            label: '审批决策',
            minWidth: 100,
            align: 'center',
            prop: 'approveOption',
            render: (column, row, index) => {
              return <span>{row.approveOption === 0 ? '同意' : row.approveOption === 1 ? '不同意' : '-'}</span>
            }
          },
          {
            label: '审批意见',
            minWidth: 200,
            align: 'center',
            prop: 'approveContent'
          }
        ],
        columns5: [
          {
            label: '标题',
            minWidth: 300,
            align: 'center',
            prop: 'knowledgeName',
            slotName: 'myFavor'
          },
          {
            label: '编号',
            minWidth: 180,
            align: 'center',
            prop: 'knowledgeCode'
          },
          {
            label: '所属目录',
            minWidth: 200,
            align: 'center',
            prop: 'catalogyIsnName'
          },
          {
            label: '分享人',
            minWidth: 100,
            align: 'center',
            prop: 'shareUserName'
          },
          {
            label: '分享时间',
            align: 'center',
            minWidth: 180,
            prop: 'shareTime'
          },
          {
            label: '发布人',
            minWidth: 100,
            align: 'center',
            prop: 'publishByName'
          },
          {
            label: '发布时间',
            align: 'center',
            minWidth: 180,
            prop: 'publishTime'
          },
          {
            label: '最近修改时间',
            minWidth: 180,
            align: 'center',
            prop: 'updateTime'
          },
          {
            label: '操作权限',
            minWidth: 150,
            align: 'center',
            prop: 'operateRole',
            slotName: 'operationAuthoritySlot'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '知识标题',
            prop: 'name',
            type: 'input'
          },
          {
            label: '发布时间',
            prop: 'publishTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          },
          {
            label: '知识状态',
            prop: 'state',
            type: 'select',
            listTypeName: 'submitStateListWithoutInit',
            labelKey: 'label',
            valueKey: 'type'
          }
        ],
        formItems2: [
          {
            label: '知识标题',
            prop: 'name',
            type: 'input'
          },
          {
            label: '发布时间',
            prop: 'publishTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        formItems3: [
          {
            label: '知识标题',
            prop: 'name',
            type: 'input'
          },
          {
            label: '借阅时间',
            prop: 'borrowTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        formItems4: [
          {
            label: '知识标题',
            prop: 'name',
            type: 'input'
          }
        ],
        formItems5: [
          {
            label: '知识标题',
            prop: 'name',
            type: 'input'
          },
          {
            label: '分享人',
            prop: 'shareUserName',
            type: 'input'
          },
          {
            label: '分享时间',
            prop: 'shareTime',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        listTypes: {
          submitStateList: [
            { type: 'under_review', label: '待审核' },
            { type: 'published', label: '已发布' },
            { type: 'delisted', label: '已下架' },
            { type: 'init', label: '新建' }
          ],
          submitStateListWithoutInit: [
            { type: 'under_review', label: '待审核' },
            { type: 'published', label: '已发布' },
            { type: 'delisted', label: '已下架' }
          ],
          draftStateList: [{ type: 'init', label: '新建' }],
          borrowStateList: [
            { type: 'under_review', label: '待审批' },
            { type: 'approve', label: '审批通过' },
            { type: 'not_approve', label: '审批驳回' },
            { type: 'expired', label: '已到期' }
          ],
          operationAuthorityList: [
            { type: 'borrow', label: '可借阅' },
            { type: 'view_download', label: '可查看|可下载' },
            { type: 'view', label: '可查看' },
            { type: 'no_role', label: '无权限' }
          ]
        }
      }
    }
  },
  computed: {
    activeColumns() {
      if (this.activeTab === 'mySubmit') {
        return this.tableOption.columns
      } else if (this.activeTab === 'myFavorite') {
        return this.tableOption.columns2
      } else if (this.activeTab === 'myBorrow') {
        return this.tableOption.columns3
      } else if (this.activeTab === 'myDraft') {
        return this.tableOption.columns4
      } else {
        return this.tableOption.columns5
      }
    },
    activeFormItems() {
      if (this.activeTab === 'mySubmit') {
        return this.formOption.formItems
      } else if (this.activeTab === 'myFavorite') {
        return this.formOption.formItems2
      } else if (this.activeTab === 'myBorrow') {
        return this.formOption.formItems3
      } else if (this.activeTab === 'myDraft') {
        return this.formOption.formItems4
      } else {
        return this.formOption.formItems5
      }
    },
    activeRowButtons() {
      if (this.activeTab === 'mySubmit') {
        return this.tableOption.rowButtons
      } else if (this.activeTab === 'myFavorite') {
        return this.tableOption.rowButtons2
      } else if (this.activeTab === 'myBorrow') {
        return this.tableOption.rowButtons3
      } else if (this.activeTab === 'myDraft') {
        return this.tableOption.rowButtons4
      } else {
        return this.tableOption.rowButtons5
      }
    },
    activeTopButtons() {
      if (this.activeTab === 'mySubmit') {
        return this.tableOption.topButtons
      } else if (this.activeTab === 'myDraft') {
        return this.tableOption.topButtons2
      } else {
        return []
      }
    }
  },
  watch: {
    activeTab: {
      handler(val) {
        this.tableOption.table.data = []
        this.tableOption.table.total = 0
        this.tableOption.table.pageNum = 1
        this.loadData()
      },
      immediate: true
    }
  },
  methods: {
    handleClick(tab) {
      if (tab.name === 'mySubmit' || tab.name === 'myDraft') {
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
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    loadData() {
      const formData = this.getParam()
      console.log('formData', formData)
      let url = ''
      if (this.activeTab === 'mySubmit' || this.activeTab === 'myDraft') {
        url = 'selfPageQuery'
      } else if (this.activeTab === 'myFavorite') {
        url = 'selfFavorPageQuery'
      } else if (this.activeTab === 'myBorrow') {
        url = 'selfBorrowPageQuery'
      } else if (this.activeTab === 'shareToMe') {
        url = 'shareSelfPageQuery'
      }
      if (url) {
        this.$commonPost('knowledge', url, formData).then(res => {
          if (res.code == 200) {
            this.tableOption.table.data = res?.result?.rows ?? []
            this.tableOption.table.total = res?.result?.total ?? 0
            console.log(res)
          }
        })
      }
    },
    getParam() {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      formData.pageNum = this.tableOption.table.pageNum
      formData.pageSize = this.tableOption.table.pageSize
      formData.orgParentIds = this.orgParentIds
      if (formData.publishTime) {
        formData.publishStartTime = formData.publishTime ? formData.publishTime[0] : null
        formData.publishEndTime = formData.publishTime ? formData.publishTime[1] : null
        delete formData.publishTime
        delete formData.publishTimeBegin
        delete formData.publishTimeEnd
      }
      if (formData.borrowTime) {
        formData.borrowStartTime = formData.borrowTime ? formData.borrowTime[0] : null
        formData.borrowEndTime = formData.borrowTime ? formData.borrowTime[1] : null
        delete formData.borrowTime
        delete formData.borrowTimeBegin
        delete formData.borrowTimeEnd
      }
      if (formData.shareTime) {
        formData.shareStartTime = formData.shareTime ? formData.shareTime[0] : null
        formData.shareEndTime = formData.shareTime ? formData.shareTime[1] : null
        delete formData.shareTime
        delete formData.shareTimeBegin
        delete formData.shareTimeEnd
      }
      if (this.activeTab === 'mySubmit') {
        formData.stateList = this.formOption.listTypes.submitStateListWithoutInit.map(i => i.type)
      } else if (this.activeTab === 'myFavorite') {
        //
      } else if (this.activeTab === 'myBorrow') {
        //
      } else if (this.activeTab === 'myDraft') {
        formData.state = this.formOption.listTypes.draftStateList.map(i => i.type).join(',')
      } else {
        //
      }
      return formData
    },
    //取回
    retrieve(row) {
      this.$confirm('是否取回?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonGet('knowledge', 'retrieve', { id: row.id }).then(res => {
            if (res.code == 200) {
              this.$message.success('取回成功')
              this.loadData()
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消取回'
          })
        })
    },
    //下架
    offById(row) {
      this.$confirm('确定将下架此知识下架?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('knowledge', 'offById', { id: row.id }).then(res => {
            if (res.code == 200) {
              this.$message.success('下架成功')
              this.loadData()
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消下架'
          })
        })
    },
    //删除
    delFlagById(row) {
      this.$confirm('是否确定删除该知识?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('knowledge', 'delFlagById', { id: row.id }).then(res => {
            if (res.code == 200) {
              this.$message.success('删除成功')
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
    //批量删除
    delFlagBatch() {
      if (this.selectionList && Array.isArray(this.selectionList) && this.selectionList.length) {
        this.$confirm('是否确定批量删除所选的知识?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            this.$commonPost('knowledge', 'delFlagBatch', this.selectionList).then(res => {
              if (res.code == 200) {
                this.$message.success('批量删除成功')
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
      } else {
        this.$message.warning('未勾选知识')
      }
    },
    //修改
    updateById(row) {
      const query = {
        knowledgeId: row.id,
        type: 'change',
        tab: this.activeTab
      }
      this.$router.push({
        path: '/knowledgeCenter/newKnowledge',
        query: query
      })
    },
    //批量下架
    offBatch() {
      if (this.selectionList && Array.isArray(this.selectionList) && this.selectionList.length) {
        this.$confirm('是否批量下架?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(() => {
            this.$commonPost('knowledge', 'offBatch', this.selectionList).then(res => {
              if (res.code == 200) {
                this.$message.success('批量下架成功')
                this.loadData()
              }
            })
          })
          .catch(() => {
            this.$message({
              type: 'info',
              message: '已取消下架'
            })
          })
      } else {
        this.$message.warning('未勾选知识')
      }
    },
    //取消收藏
    cancelFavor(row) {
      if (row.knowledgeId) {
        this.$commonPost('knowledge', 'cancelFavor', [row.knowledgeId]).then(res => {
          if (res.code == 200) {
            this.$message.success('取消收藏成功')
            this.loadData()
          }
        })
      } else {
        this.$message.warning('未获取到当前知识Id')
      }
    },
    handleSelectionChange(row, val) {
      this.selectionList = row.map(item => {
        return item.id
      })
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
    borrowPeriod(row) {
      // <el-radio label="permanent">永久借阅</el-radio>
      //       <el-radio label="one_month">一个月</el-radio>
      //       <el-radio label="one_year">一年</el-radio>
      //       <div style="display: flex; gap: 5px; align-items: center">
      //         <el-radio label="custom">自定义时间</el-radio>
      if (row.borrowPeriod == 'permanent') return '永久借阅'
      else if (row.borrowPeriod == 'one_month') return '一个月'
      else if (row.borrowPeriod == 'one_year') return '一年'
      else if (row.borrowPeriod == 'custom') return row.borrowStartTime + '-' + row.borrowEndTime
      else return '-'
    },
    //跳转事项详情
    toDetail(val, type, idMode) {
      const query = {
        id: idMode && idMode == 'knowledgeId' ? val.knowledgeId : val.id,
        type: type,
        tab: this.activeTab
      }
      // if (this.activeTab === 'myDraft') query.noAddRead = true
      this.$router.push({
        path: '/knowledgeCenter/knowledgeView',
        query: query
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.item-title {
  color: #3ba8f9;
  cursor: pointer;
}
</style>
