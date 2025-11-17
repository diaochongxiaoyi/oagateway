<template>
  <card-title-new title="督办清单">
    <div class="contain">
      <el-tabs v-model="inspectListTypeId" @tab-click="handleClick">
        <el-tab-pane v-for="item in tabList" :key="item.value" :label="item.label" :name="item.value + ''"></el-tab-pane>
      </el-tabs>
      <div>
        <el-tabs v-model="stateList" @tab-click="handleClick2">
          <el-tab-pane label="进行中" name="draft,task_split,fill_time,wait_issue,progress,submitted"></el-tab-pane>
          <el-tab-pane label="已完成" name="exempt,finish"></el-tab-pane>
        </el-tabs>
        <div>
          <tr-search-form
            ref="searchForm"
            :form-items="formOption.formItems"
            :data="formOption.formData"
            :list-types="formOption.listTypes"
            @reset="formResetClick"
            @search="formSearchClick"
          />
        </div>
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
        >
        </tr-table>
      </div>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle.vue'
import { getDictionaryListFromType } from '@/utils'

export default {
  name: 'index',
  components: { CardTitleNew },
  data() {
    return {
      formOption: {
        formData: {},
        listTypes: {
          inspectStateList: getDictionaryListFromType('inspect_item_state'),
          inspectFeedbackStateList: getDictionaryListFromType('inspect_item_feedback_state')
        },
        formItems: [
          {
            label: '事项状态',
            prop: 'state',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'inspectStateList',
            labelWidth: '70px'
          },
          {
            label: '反馈状态',
            prop: 'feedbackState',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'inspectFeedbackStateList',
            labelWidth: '70px'
          },
          {
            label: '事项内容',
            prop: 'content',
            type: 'input'
          }
        ]
      },
      inspectListTypeId: '-1',
      stateList: 'draft,task_split,fill_time,wait_issue,progress,submitted',
      feedBackState: getDictionaryListFromType('inspect_item_feedback_state'),
      state: getDictionaryListFromType('inspect_item_state'),
      tabList: [
        {
          label: '全部',
          value: '-1'
        }
      ],
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {},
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
            name: '批量提交反馈',
            title: '批量提交反馈',
            type: 'primary', // 按钮类型
            func: () => {}
          },
          {
            name: '批量提交审批',
            title: '批量提交审批',
            type: 'primary', // 按钮类型
            func: () => {}
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '查看',
            title: '查看',
            disabled: row => {},
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/superviseManage/matterDetail',
                query: {
                  id: row.id,
                  inspectListId: row.inspectListId,
                  type: 'view'
                }
              })
            }
          },
          {
            name: '任务措施分解',
            title: '任务措施分解',
            disabled: row => {},
            show: row => {
              return row.state === 'task_split'
            },
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/superviseManage/specificMeasures',
                query: {
                  id: row.id,
                  inspectListId: row.inspectListId
                }
              })
            }
          },
          {
            name: '事项完成时间',
            title: '事项完成时间',
            disabled: row => {},
            show: row => {
              return row.state === 'fill_time'
            },
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/superviseManage/finishTime',
                query: {
                  id: row.id,
                  inspectListId: row.inspectListId
                }
              })
            }
          },
          {
            name: '反馈',
            title: '反馈',
            disabled: row => {},
            show: row => {
              return row.state !== 'fill_time' && row.state !== 'task_split'
            },
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/superviseManage/matterDetail',
                query: {
                  id: row.id,
                  inspectListId: row.inspectListId,
                  type: 'feedback'
                }
              })
            }
          },
          {
            name: '结项',
            title: '结项',
            disabled: row => {},
            show: row => {
              return row.state !== 'fill_time' && row.state !== 'task_split'
            },
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/superviseManage/matterDetail',
                query: {
                  id: row.id,
                  inspectListId: row.inspectListId,
                  type: 'closure'
                }
              })
            }
          }
        ],

        columns: [
          {
            label: '事项内容',
            minWidth: 180,
            align: 'center',
            prop: 'content'
          },
          {
            label: '督办清单',
            minWidth: 180,
            align: 'center',
            prop: 'inspectListName'
          },
          {
            label: '事项状态',
            minWidth: 180,
            align: 'center',
            prop: 'stateName'
          },
          {
            label: '反馈机制',
            minWidth: 180,
            align: 'center',
            prop: 'feedbackTypeName'
          },
          {
            label: '当前周期反馈状态',
            minWidth: 180,
            align: 'center',
            prop: 'feedbackStateName'
          },
          {
            label: '预计完成时间',
            minWidth: 180,
            align: 'center',
            prop: 'deadlineTime'
          }
        ]
      }
    }
  },
  mounted() {
    this.getTableList()
    console.log(this.state.map(item => item.value))
  },
  methods: {
    getTableList() {
      this.$commonGet('superviseManage', 'getItemTypeListOwnerList').then(res => {
        if (res.code === 200) {
          const _arr = res.result.map((item, index) => {
            return {
              label: item.name,
              value: item.id
            }
          })
          this.tabList = this.tabList.concat(_arr)
          this.loadData()
        }
      })
    },
    handleClick(val) {
      this.inspectListTypeId = val.name + ''
      this.loadData()
    },
    handleClick2(val) {
      this.stateList = val.name
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    getQueryParams() {
      return { pageNum: this.tableOption.table.pageNum, pageSize: this.tableOption.table.pageSize, ...this.formOption.formData }
    },
    loadData(val) {
      const params = this.getQueryParams()
      if (this.inspectListTypeId !== '-1') {
        params.inspectListTypeId = this.inspectListTypeId
      }
      params.stateList = this.stateList.split(',')
      this.$commonPost('superviseManage', 'getInspectItemOwnerList', params).then(res => {
        if (res.code === 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.contain {
  padding: 10px 20px;
}
</style>
