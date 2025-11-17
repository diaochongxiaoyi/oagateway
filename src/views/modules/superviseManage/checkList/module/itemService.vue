<template>
  <card-title-new title="督办清单-事项维护">
    <div class="container">
      <div class="top">
        <div class="itemTitle"></div>
        <div class="itemContent">
          <base-tr-block-form ref="itemType" :span-size="3" :form-items="formItems" :data="formData" />
        </div>
      </div>
      <tr-card-title title="督办事项" :collapse="true">
        <el-row type="flex" justify="flex-end" style="margin-top: 10px">
          <el-col :span="18">
            <el-button
              v-for="(item, index) in topButton"
              :key="index"
              :type="item.type"
              :title="item.title"
              :disabled="(typeof item.disabled === 'function' ? item.disabled() : item.disabled) || formDisabled"
              @click="item.func && item.func()"
            >
              {{ item.name }}</el-button
            >
          </el-col>
        </el-row>
        <el-table :data="tableOption.data" border :span-method="objectSpanMethod" style="width: 100%; margin-top: 10px">
          <el-table-column prop="index" label="序号" width="50"></el-table-column>
          <el-table-column prop="bigCategory" label="事项大类" width="250"></el-table-column>
          <el-table-column prop="smallCategory" label="事项小类" width="150"></el-table-column>
          <el-table-column prop="content" label="督办事项" width="200"></el-table-column>
          <el-table-column prop="taskName" label="目标任务和具体措施" width="200"></el-table-column>
          <el-table-column prop="taskUnit" label="责任落实部室" width="150"></el-table-column>
          <el-table-column prop="deadlineTime" label="预计完成时间" width="120"></el-table-column>
          <el-table-column prop="dutyLeaders" label="牵头领导" width="180"></el-table-column>
          <el-table-column fixed="right" label="操作" width="120">
            <template slot-scope="scope">
              <el-button type="text" size="small" @click.native.prevent="editRow(scope.row, scope.$index, tableOption.data)">
                编辑
              </el-button>
              <el-button type="text" size="small" @click.native.prevent="addItemService(scope.row, scope.$index, tableOption.data)">
                下方添加事项
              </el-button>
              <el-button type="text" size="small" @click.native.prevent="deleteRow(scope.row, scope.$index, tableOption.data)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </tr-card-title>
      <div class="buttonGroup">
        <el-button @click="goBack">返回</el-button>
        <div v-if="type === 'service'">
          <el-button style="margin: 0 20px" type="primary" @click="submitInspectListMethod">提交审批</el-button>
          <el-button style="margin: 0 20px" type="primary" @click="splitInspectListMethod">举措分解</el-button>
          <el-button type="primary" @click="executeInspectListMethod">下发执行</el-button>
        </div>
      </div>
      <supvise-type-table-dialog
        ref="typeTable"
        :inspect-list-id="$route.query.id"
        @updateSuccess="updateInspectItem"
      ></supvise-type-table-dialog>
      <inspect-item-table-dialog
        ref="inspectTable"
        :field-list="fieldList"
        :inspect-list-id="$route.query.id"
        @close="closeInspectItemTable"
        @submitSuccess="getItemInfo"
      ></inspect-item-table-dialog>
      <inspect-approve ref="inspectApprove" @submitInfo="submitInfo"></inspect-approve>
      <split-inspect-dialog ref="splitInspect" @submitInfo="splitInspectInfo"></split-inspect-dialog>
    </div>
  </card-title-new>
</template>

<script>
import CardTitleNew from '@/components/CardTitleNewStyle.vue'
import baseTrBlockForm from '@/components/base/baseTrBlockForm/index.vue'
import supviseTypeTableDialog from '../components/supviseTypeTableDialog.vue'
import inspectItemTableDialog from '../components/inspectItemTableDialog.vue'
import inspectApprove from '../../matters/components/inspectApprove.vue'
import splitInspectDialog from '../components/splitInspectDialog.vue'
import filters from '@/utils/filters'

export default {
  name: 'item-service',
  components: { inspectApprove, baseTrBlockForm, CardTitleNew, supviseTypeTableDialog, inspectItemTableDialog, splitInspectDialog },
  data() {
    return {
      type: this.$route.query.type,
      fieldList: '',
      topButton: [
        {
          name: '添加事项',
          title: '添加事项',
          type: 'primary', // 按钮类型
          func: () => {
            this.$refs.inspectTable.show()
          }
        },
        {
          name: '事项分类',
          title: '事项分类',
          type: 'primary', // 按钮类型
          func: () => {
            this.$refs.typeTable.show()
          }
        },
        {
          name: '导出',
          title: '导出',
          type: 'primary', // 按钮类型
          func: () => {
            this.exportItemService()
          }
        }
      ],
      formData: {},
      formItems: [
        {
          label: '清单类型',
          prop: 'inspectListTypeName',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '年度',
          prop: 'belongYear',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '督办所属单位',
          prop: 'ownerOrgName',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '督办发起人',
          prop: 'startUserName',
          type: 'input',
          bind: {
            readonly: true
          }
        },
        {
          label: '督办发起部门',
          prop: 'startUnitName',
          type: 'input',
          bind: {
            readonly: true
          }
        }
      ],
      originalData: [],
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
            name: '添加事项',
            title: '添加事项',
            type: 'primary', // 按钮类型
            func: () => {}
          },
          {
            name: '事项分类',
            title: '事项分类',
            type: 'primary', // 按钮类型
            func: () => {}
          },
          {
            name: '导出',
            title: '导出',
            type: 'primary', // 按钮类型
            func: () => {
              this.exportItemService()
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',
            disabled: row => {},
            func: (row, index, tableData) => {}
          },
          {
            name: '事项维护',
            title: '事项维护',
            func: row => {
              this.$router.push({
                path: '/superviseManage/itemService',
                query: {
                  id: row.id
                }
              })
            }
          },
          {
            name: '办结',
            title: '办结',
            func: () => {}
          },
          {
            name: '督办通知及报告',
            title: '督办通知及报告',
            func: row => {
              debugger
              this.inspectListId = row.id
              this.$refs.inspectListDialog.show()
            }
          },
          {
            name: '删除',
            title: '删除',
            func: () => {}
          }
        ],

        columns: [
          {
            label: '事项大类',
            minWidth: 180,
            align: 'center',
            prop: 'bigCategory'
          },
          {
            label: '事项小类',
            minWidth: 180,
            align: 'center',
            prop: 'smallCategory'
          },
          {
            label: '督办事项',
            minWidth: 180,
            align: 'center',
            prop: 'content'
          },
          {
            label: '目标任务和具体举措',
            minWidth: 180,
            align: 'center',
            prop: 'taskName'
          },
          {
            label: '责任落实部室',
            minWidth: 180,
            align: 'center',
            prop: 'taskUnit'
          },
          {
            label: '预计完成时间',
            minWidth: 180,
            align: 'center',
            prop: 'deadlineTime'
          },
          {
            label: '牵头领导',
            minWidth: 180,
            align: 'center',
            prop: 'taskLeader'
          }
        ]
      },
      spanArr: {
        bigCategory: [],
        smallCategory: [],
        dutyLeaders: [],
        dutyUnits: [],
        content: []
      },
      position: {
        bigCategory: 0,
        smallCategory: 0,
        dutyLeaders: 0,
        content: 0
      }
    }
  },
  mounted() {
    this.getItemInfo()
  },
  methods: {
    exportItemService() {
      const param = {
        inspectListId: this.$route.query.id
      }
      this.$commonPost('superviseManage', 'exportInspectListId', param, { responseType: 'blob' }).then(res => {
        filters.downloadFn(res.data, '督办清单.xlsx')
      })
    },
    init() {
      if (this.type === 'view') {
        this.topButton = [
          {
            name: '导出',
            title: '导出',
            type: 'primary', // 按钮类型
            func: () => {}
          }
        ]
      } else {
        this.topButton = [
          {
            name: '添加事项',
            title: '添加事项',
            type: 'primary', // 按钮类型
            func: () => {
              this.$refs.inspectTable.show()
            }
          },
          {
            name: '事项分类',
            title: '事项分类',
            type: 'primary', // 按钮类型
            func: () => {
              this.$refs.typeTable.show()
            }
          }
        ]
      }
    },
    closeInspectItemTable() {
      this.getItemInfo()
    },
    deleteRow() {},
    editRow() {},
    addItemService() {},
    formatTableData() {
      this.tableOption.data = []
      this.originalData.forEach(item => {
        item?.taskMeasuresList.forEach((task, index) => {
          this.tableOption.data.push({
            ...item,
            taskName: task.solution,
            taskUnit: task.dutyOrgName,
            deadlineTime: task.deadlineTime,
            rowKey: `${item.content}_${index}`
          })
        })
      })
    },

    // 计算需要合并的行数
    calculateSpan() {
      // 初始化合并配置
      Object.keys(this.spanArr).forEach(key => {
        this.spanArr[key] = new Array(this.tableOption.data.length).fill(0)
        this.position[key] = 0
        this.spanArr[key][0] = 1
      })

      for (let i = 1; i < this.tableOption.data.length; i++) {
        // 检查当前行与上一行是否需要合并
        Object.keys(this.spanArr).forEach(key => {
          if (this.tableOption.data[i][key] === this.tableOption.data[i - 1][key]) {
            this.spanArr[key][this.position[key]]++
            this.spanArr[key][i] = 0
          } else {
            this.spanArr[key][i] = 1
            this.position[key] = i
          }
        })
      }
    },

    // 合并单元格方法
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      const columnMap = {
        bigCategory: 0,
        smallCategory: 1,
        content: 2,
        dutyLeaders: 6
      }

      const columnKey = Object.keys(columnMap).find(key => columnMap[key] === columnIndex)

      if (columnKey) {
        const rowSpan = this.spanArr[columnKey][rowIndex]
        return rowSpan > 0 ? { rowspan: rowSpan, colspan: 1 } : { rowspan: 0, colspan: 0 }
      }

      // 其他列不合并
      return { rowspan: 1, colspan: 1 }
    },
    getItemInfo() {
      const _params = {
        id: this.$route.query.id
      }
      this.$commonGet('superviseManage', 'getInspectTypeItem', _params).then(res => {
        this.formData = res.result
        this.originalData = res.result?.itemVoList || []
        this.fieldList = res.result.fieldList
          .map(item => {
            return item.fieldCode
          })
          .join(',')
        if (this.originalData.length > 0) {
          this.formatTableData()
          this.calculateSpan()
        }
      })
    },
    // 下发
    executeInspectListMethod() {
      const _params = {
        id: this.$route.query.id
      }
      this.$commonGet('superviseManage', 'executeInspectList', _params).then(res => {
        if (res.code === 200) {
          this.$message.success('下发成功')
          this.$router.go(-1)
        }
      })
    },
    // 提交审批
    submitInspectListMethod() {
      this.$refs.inspectApprove.show()
    },
    submitInfo(val) {
      const params = {
        ...val,
        id: this.$route.query.id
      }
      this.$commonPost('superviseManage', 'submitInspectList', params).then(res => {
        if (res.code === 200) {
          this.$message.success('提交成功')
          this.$router.go(-1)
        }
      })
    },
    splitInspectListMethod() {
      this.$refs.splitInspect.show()
    },
    splitInspectInfo(val) {
      const params = {
        ...val,
        id: this.$route.query.id
      }
      this.$commonPost('superviseManage', 'splitInspectList', params).then(res => {
        debugger
        if (res.code === 200) {
          this.$message.success('提交成功')
          this.$router.go(-1)
        }
      })
    },
    updateInspectItem() {
      if (this.fieldList.includes('big_category')) {
        this.$refs.inspectTable.bigCategoryChange()
      }
    },
    goBack() {
      this.$router.go(-1)
    }
  }
}
</script>

<style scoped lang="scss">
.container {
  padding: 0px 10px;
  .buttonGroup {
    margin-top: 30px;
    display: flex;
    justify-content: center;
  }
}
</style>
