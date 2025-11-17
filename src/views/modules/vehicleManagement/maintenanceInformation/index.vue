<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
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
    <el-dialog title="设置状态" :visible.sync="dialogVisible" width="500px" :close-on-click-modal="false">
      <el-form ref="formName" label-position="right" label-width="80px" :rules="rules" :model="form">
        <el-form-item label="设置状态" prop="name">
          <el-input v-model="form.name" maxlength="32" style="width: 80%" disabled></el-input>
        </el-form-item>
        <el-form-item label="设置状态" prop="name">
          <el-select v-model="form.categoryName" filterable placeholder="请选择" style="width: 80%">
            <el-option v-for="item in listTypes.typeList" :key="item.id" :label="item.name" :value="item.name"> </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
import filters from '@/utils/filters'
import TrTableDialog from '@/components/TrTableDialog'
export default {
  name: 'report-template',
  components: { TrTableDialog },
  data() {
    const _planType = Object.assign(
      ...getDictionaryListFromType('news_operate_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _maintenanceType = Object.assign(
      ...getDictionaryListFromType('vehicle_maintenance_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _operateType = Object.assign(
      ...getDictionaryListFromType('vehicle_maintenance_operatelog_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      form: {},
      rules: {},
      listTypes: {},
      dialogVisible: false,
      dialogOption: {
        formData: {},
        listTypes: {
          operationTypeList: getDictionaryListFromType('vehicle_maintenance_operatelog_type'),
          maintenanceTypeList: getDictionaryListFromType('vehicle_maintenance_type')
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
            label: '车牌号',
            prop: 'carNumber',
            bind: { placeholder: '请输入车牌号' }
          },
          {
            label: '维保类型',
            type: 'select',
            prop: 'maintenanceType',
            listTypeName: 'maintenanceTypeList',
            bind: { placeholder: '请选择维保类型' }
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
            label: '车牌号',
            align: 'center',
            prop: 'carNumber'
          },
          {
            label: '维保类型',
            align: 'center',
            prop: 'maintenanceType',
            render: row => {
              return <span>{_maintenanceType[row]}</span>
            }
          },
          {
            label: '操作类型',
            align: 'center',
            prop: 'operateType',
            minWidth: 180,

            render: row => {
              return <span>{_operateType[row]}</span>
            }
          }
        ],
        table: {},
        width: ''
      },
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
            minWidth: 120 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '添加记录',
            title: '添加记录',
            type: 'primary',
            func: () => {
              this.$router.push({ path: '/vehicleManagement/maintenanceInformation/add' })
            }
          },
          {
            name: '导出',
            title: '导出',
            func: () => {
              this.export()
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
            name: '编辑',
            title: '编辑',
            func: (row, index, tableData) => {
              this.$router.push({ path: '/vehicleManagement/maintenanceInformation/add', query: { id: row.id } })
            }
          },
          {
            name: '删除',
            func: (row, index, tableData) => {
              this.delClass(row)
            }
          }
        ],

        columns: [
          {
            label: '车牌号',
            minWidth: 200,
            align: 'center',
            prop: 'carNumber',
            render: (number, item, index) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({ path: '/vehicleManagement/maintenanceInformation/view', query: { id: item.id } })
                  }}
                >
                  {number}
                </span>
              )
            }
          },
          {
            label: '维保开始时间',
            minWidth: 180,
            align: 'center',
            prop: 'maintenanceStartTime'
          },
          {
            label: '维保结束时间',
            minWidth: 180,
            align: 'center',
            prop: 'maintenanceEndTime'
          },
          {
            label: '送修人员',
            minWidth: 180,
            align: 'center',
            prop: 'deliveryUserName'
          },

          {
            label: '维保类型',
            minWidth: 180,
            align: 'center',
            prop: 'maintenanceType',
            render: row => {
              return <span>{_maintenanceType[row]}</span>
            }
          },

          {
            label: '金额',
            minWidth: 120,
            align: 'center',
            prop: 'amount'
          },
          {
            label: '维修内容',
            align: 'center',
            minWidth: 120,
            prop: 'maintenanceContent'
          },

          {
            label: '详细描述',
            align: 'center',
            minWidth: 180,
            prop: 'maintenanceDetail'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          maintenanceTypeList: getDictionaryListFromType('vehicle_maintenance_type')
        },
        formItems: [
          {
            label: '车牌号',
            prop: 'carNumber',
            type: 'input'
          },
          {
            label: '维保类型',
            prop: 'maintenanceType',
            type: 'select',
            listTypeName: 'maintenanceTypeList'
          },
          {
            label: '送修人员',
            prop: 'deliveryUserName',
            type: 'input'
          },
          {
            label: '维保开始时间',
            prop: 'maintenanceStartTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          },
          {
            label: '维保结束时间',
            prop: 'maintenanceEndTime',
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
    export() {
      const param = {
        formCode: this.treeCode
      }
      this.$commonGet('vehicle', 'exportMaintainInfo', param, {
        responseType: 'blob'
      }).then(res => {
        if (res.data) {
          filters.downloadFn(res.data, '维保数据.xlsx')
        }
      })
    },
    submitForm() {
      this.dialogVisible = false
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('vehicle', 'maintainList', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },

    dialogCancel() {
      this.dialogOption.formData = {}
    },
    dialogReset() {
      this.dialogOption.formData = {}
      setTimeout(() => {
        this.$refs['tr-table-dialog'].loadData(null, null, {})
      }, 0)
    },
    async chooseLoadFunc(pageNum, pageSize, params) {
      const param = JSON.parse(JSON.stringify(params))

      const resp = await this.doGetContractByPage({ pageNum, pageSize, ...param })
      return resp
    },
    async doGetContractByPage(params) {
      const resp = await this.$commonGet('vehicle', 'maintainPageQueryLog', {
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
    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.maintenanceStartTime
      delete params.maintenanceEndTime
      return params
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    //删除分类
    delClass(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('vehicle', 'deleteMaintainInfo', { id: val.id }).then(res => {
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
</style>
