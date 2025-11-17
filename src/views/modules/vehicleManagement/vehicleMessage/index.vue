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

    <approve-dialog ref="approve-dialog"></approve-dialog>
    <el-dialog title="设置状态" :visible.sync="dialogVisible" width="500px" :close-on-click-modal="false">
      <el-form ref="formName" label-position="right" label-width="80px" :rules="rules" :model="form">
        <el-form-item label="车牌号" prop="carNumber">
          <el-input v-model="form.carNumber" maxlength="32" style="width: 80%" disabled></el-input>
        </el-form-item>
        <el-form-item label="设置状态" prop="vehicleState">
          <el-select v-model="form.vehicleState" filterable placeholder="请选择" style="width: 80%">
            <el-option v-for="item in formOption.listTypes.stateList" :key="item.value" :label="item.label" :value="item.value">
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="diacancel">取 消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
import filters from '@/utils/filters'
import approveDialog from '../approveDialog'
import TrTableDialog from '@/components/TrTableDialog'
export default {
  name: 'report-template',
  components: { TrTableDialog, approveDialog },
  data() {
    const _carType = Object.assign(
      ...getDictionaryListFromType('vehicle_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _stateType = Object.assign(
      ...getDictionaryListFromType('vehicle_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    const _operateType = Object.assign(
      ...getDictionaryListFromType('vehicle_operatelog_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      form: {
        carNumber: '',
        id: ''
      },
      rules: {
        vehicleState: [{ required: true, message: '请选择状态', trigger: 'blur' }]
      },
      listTypes: {},
      dialogVisible: false,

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
            minWidth: 160 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '新增车辆',
            title: '新增车辆',
            type: 'primary',
            func: () => {
              this.$router.push({ path: '/vehicleManagement/vehicleMessage/add' })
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
              this.$refs['approve-dialog'].show('cl', 'vehiclePageQueryLog')
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',

            func: (row, index, tableData) => {
              this.$router.push({ path: '/vehicleManagement/vehicleMessage/add', query: { id: row.id } })
            }
          },
          {
            name: '删除',
            func: (row, index, tableData) => {
              this.delClass(row)
            }
          },
          {
            name: '设置状态',
            title: '审配车辆',
            func: (row, index, tableData) => {
              this.form.carNumber = row.carNumber
              this.form.id = row.id
              this.dialogVisible = true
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
                    this.$router.push({ path: '/vehicleManagement/vehicleMessage/view', query: { id: item.id } })
                  }}
                >
                  {number}
                </span>
              )
            }
          },
          {
            label: '品牌',
            minWidth: 100,
            align: 'center',
            prop: 'brandName'
          },
          {
            label: '所属组织',
            minWidth: 100,
            align: 'center',
            prop: 'ownerOrgName'
          },
          {
            label: '车辆类型',
            minWidth: 100,
            align: 'center',
            prop: 'vehicleType',
            render: row => {
              return <span>{_carType[row]}</span>
            }
          },
          {
            label: '车辆型号',
            minWidth: 180,
            align: 'center',
            prop: 'vehicleModel'
          },
          {
            label: '车辆颜色',
            minWidth: 180,
            align: 'center',
            prop: 'vehicleColor'
          },
          {
            label: '车辆状态',
            minWidth: 180,
            align: 'center',
            prop: 'vehicleState',
            render: row => {
              return <span>{_stateType[row]}</span>
            }
          },

          {
            label: '车辆识别码',
            minWidth: 120,
            align: 'center',
            prop: 'vin'
          },
          {
            label: '车辆里程数',
            align: 'center',
            minWidth: 120,

            prop: 'totalMileage'
          },

          {
            label: '下次年检时间',
            align: 'center',
            minWidth: 180,
            prop: 'nextAnnualInspectionDate'
          },
          {
            label: '保险时间',
            align: 'center',
            minWidth: 180,
            prop: 'insuranceEndDate'
          },
          {
            label: '创建时间',
            minWidth: 180,
            align: 'center',
            prop: 'createTime'
          },
          {
            label: '更新时间',
            minWidth: 180,
            align: 'center',
            prop: 'updateTime'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          sysCodeList: [],
          typeList: getDictionaryListFromType('vehicle_type'),
          stateList: getDictionaryListFromType('vehicle_state')
        },
        formItems: [
          {
            label: '车牌号',
            prop: 'carNumber',
            type: 'input'
          },
          {
            label: '品牌',
            prop: 'brandName'
          },
          {
            label: '所属组织',
            prop: 'ownerOrgId ',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织',
              clearable: true
            }
          },
          {
            label: '车辆类型',
            prop: 'vehicleType',
            type: 'select',
            listTypeName: 'typeList'
          },
          {
            label: '车辆状态',
            prop: 'vehicleState',
            type: 'select',
            listTypeName: 'stateList'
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
          },
          {
            label: '更新时间',
            prop: 'updateTime',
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
    this.getListBySysCodeList()
  },
  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['vehicle_message'] }).then(res => {
        if (res.code === 200) {
          this.formOption.listTypes.sysCodeList = res.result
        }
      })
    },
    isSelectable({ state }) {
      console.log(state, 1212)
      return false
    },

    export() {
      const param = {
        formCode: this.treeCode
      }
      this.$commonGet('vehicle', 'exportVehicleInfo', param, {
        responseType: 'blob'
      }).then(res => {
        if (res.data) {
          filters.downloadFn(res.data, '车辆数据.xlsx')
        }
      })
    },
    diacancel() {
      this.dialogVisible = false
      this.form = {
        carNumber: '',
        id: '',
        vehicleState: ''
      }
    },
    submitForm() {
      this.$refs['formName'].validate(valid => {
        if (valid) {
          this.$commonPost('vehicle', 'setVehicleState', this.form).then(res => {
            if (res.code == 200) {
              this.$message.success('设置成功')
              this.dialogVisible = false
              this.loadData()
              this.form = {
                carNumber: '',
                id: '',
                vehicleState: ''
              }
            } else {
              this.$message.error('设置失败')
            }
          })
        }
      })
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('vehicle', 'vehiclePageQuery', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },

    //删除分类
    delClass(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('vehicle', 'deleteVehicleInfo', { id: val.id }).then(res => {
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

    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.updateTime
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
</style>
