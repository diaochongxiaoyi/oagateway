<template>
  <card-title-new title="督办清单">
    <div class="contain">
      <div>
        <el-tabs v-model="state" @tab-click="handleClick2">
          <el-tab-pane label="待审批" name="under_review"></el-tab-pane>
          <el-tab-pane label="已审批" name="approve,not_approve"></el-tab-pane>
        </el-tabs>
        <tr-search-form
          ref="searchForm"
          :form-items="formOption.formItems"
          :data="formOption.formData"
          :list-types="formOption.listTypes"
          @reset="formResetClick"
          @search="formSearchClick"
        />
      </div>

      <div class="tableBox">
        <tr-table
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
          @current-change="_pageChange"
          @size-change="_sizeChange"
          @selection-change="selectionItem"
        >
        </tr-table>
      </div>
      <all-approve ref="allApprove" @submitInfo="submitAllApprove"></all-approve>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle.vue'
import { getDictionaryListFromType } from '@/utils'
import allApprove from './components/allApprove.vue'

export default {
  name: 'index',
  components: { CardTitleNew, allApprove },
  data() {
    return {
      selectionList: [],
      inspectListTypeId: -1,
      feedBackState: getDictionaryListFromType('inspect_item_feedback_state'),
      state: 'under_review',
      tabList: [
        {
          label: '全部',
          value: -1
        }
      ],
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {
            type: 'selection',
            width: '50',
            label: '',
            fixed: true
          },
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 9,
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作',
            minWidth: 180 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '批量审批',
            title: '批量审批',
            type: 'primary', // 按钮类型
            func: () => {
              if (this.selectionList.length > 0) {
                this.$refs.allApprove.show()
              } else {
                this.$message.warning('请选择审批记录')
              }
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '审批',
            title: '审批',
            show: true,
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/superviseManage/finishTimeApprove',
                query: {
                  id: row.id,
                  inspectItemId: row.inspectItemId,
                  inspectListId: row.inspectListId,
                  category: row.category
                }
              })
            }
          },
          {
            name: '详情',
            title: '详情',
            show: false,
            func: (row, index, tableData) => {}
          }
        ],

        columns: [
          {
            label: '审批类型',
            minWidth: 180,
            align: 'center',
            prop: 'categoryName'
          },
          {
            label: '督办清单',
            minWidth: 180,
            align: 'center',
            prop: 'inspectListName'
          },
          {
            label: '督办事项',
            minWidth: 180,
            align: 'center',
            prop: 'inspectItemName'
          },
          {
            label: '审批内容',
            minWidth: 180,
            align: 'center',
            prop: 'approveContent'
          },
          {
            label: '发起人',
            minWidth: 180,
            align: 'center',
            prop: 'applyUserName'
          },
          {
            label: '发起时间',
            minWidth: 180,
            align: 'center',
            prop: 'applyTime'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          approveTypeList: getDictionaryListFromType('inspect_approve_category')
        },
        formItems: [
          {
            label: '督办事项',
            prop: 'inspectItemName',
            type: 'input'
          },
          {
            label: '督办清单',
            prop: 'inspectListName',
            type: 'input'
          },
          {
            label: '申请审批时间',
            prop: 'applyTime',
            type: 'timerange'
          },
          {
            label: '审批类型',
            prop: 'category',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'approveTypeList',
            labelWidth: '70px'
          }
        ]
      }
    }
  },
  mounted() {
    this.getTableList()
    console.log(this.formOption.listTypes.approveTypeList)
  },
  methods: {
    _pageChange(e) {
      this.tableOption.table.pageNum = e
      this.getTableList()
    },
    _sizeChange(e) {
      this.tableOption.table.pageSize = e
      this.tableOption.table.pageNum = 1
      this.getTableList()
    },
    formResetClick() {},
    formSearchClick() {},
    getTableList() {
      const params = this.getQueryParams()
      this.$commonPost('superviseManage', 'getInspectApproveList', params).then(res => {
        if (res.code === 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },
    handleClick(val, row) {
      this.inspectListTypeId = val
    },
    handleClick2(tab, event) {
      this.state = tab.name
      this.getTableList()
    },
    getQueryParams() {
      return {
        ...this.formOption.formData,
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        state: this.state
      }
    },
    submitAllApprove(val) {
      const _params = {
        ...val,
        idList: this.selectionList.map(item => item.id)
      }
      this.$commonPost('superviseManage', 'auditInspectApprove', _params).then(res => {
        if (res.code === 200) {
          this.$message.success('审批成功')
          this.getTableList()
          this.$refs.allApprove.close()
        }
      })
    },
    selectionItem(item) {
      this.selectionList = item
    }
  }
}
</script>

<style scoped lang="scss">
.contain {
  padding: 10px 20px;
}
</style>
