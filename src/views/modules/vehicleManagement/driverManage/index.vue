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

    <el-dialog title="分配司机" :visible.sync="dialogVisible" width="550px" :close-on-click-modal="false">
      <el-form ref="formName" label-position="right" label-width="80px" :rules="rules" :model="form">
        <el-form-item label="司机姓名" prop="name">
          <el-input v-model="form.deiverName" disabled></el-input>
        </el-form-item>
        <el-form-item label="设置状态" prop="driverState">
          <el-select v-model="form.driverState" filterable placeholder="请选择" style="width: 100%">
            <el-option v-for="item in formOption.listTypes.stateList" :key="item.id" :label="item.label" :value="item.value"> </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围" prop="stateTime" style="width: 100%">
          <el-date-picker
            v-model="form.stateTime"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd HH:mm"
            format="yyyy-MM-dd HH:mm"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" maxlength="255" :autosize="{ minRows: 3, maxRows: 6 }"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="diacancel">取消</el-button>
        <el-button type="primary" @click="submitForm">提 交</el-button>
      </div>
    </el-dialog>

    <approve-dialog ref="approve-dialog"></approve-dialog>
  </div>
</template>

<script>
import { getDictionaryListFromType } from '@/utils'
import filters from '@/utils/filters'
import TrTableDialog from '@/components/TrTableDialog'
import approveDialog from '../approveDialog'

export default {
  name: 'report-template',
  components: { TrTableDialog, approveDialog },
  data() {
    const _statusType = Object.assign(
      ...getDictionaryListFromType('vehicle_driver_state').map(item => {
        return { [item.value]: item.label }
      })
    )

    return {
      form: {
        deiverName: '',
        driverUserId: '',
        remark: '',
        driverState: '',
        stateTime: []
      },
      listTypes: {},
      deiverName: '',
      dialogVisible: false,
      rules: {
        driverState: [{ required: true, message: '请选择状态', trigger: 'change' }],
        stateTime: [{ required: false, message: '请选择时间', trigger: 'change' }]
      },
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {},
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 9,
          rowButtonsConfig: {
            label: '操作',
            minWidth: 160
          }
        },
        topButtons: [
          {
            name: '新增司机',
            title: '新增司机',
            type: 'primary',
            func: () => {
              this.$router.push({ path: '/vehicleManagement/driverManage/add' })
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
              this.$refs['approve-dialog'].show('sj', 'driverLogPageQuery')
            }
          }
        ],
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',
            func: (row, index, tableData) => {
              this.$router.push({ path: '/vehicleManagement/driverManage/add', query: { id: row.id } })
            }
          },
          {
            name: '设置状态',
            title: '设置状态',
            func: (row, index, tableData) => {
              this.form.deiverName = row.driverUserName
              this.form.driverUserId = row.driverUserId
              this.dialogVisible = true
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
            label: '司机姓名',
            minWidth: 200,
            align: 'center',
            prop: 'driverUserName',
            render: (number, item, index) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({ path: '/vehicleManagement/driverManage/view', query: { id: item.id } })
                  }}
                >
                  {number}
                </span>
              )
            }
          },
          {
            label: '所属组织',
            minWidth: 100,
            align: 'center',
            prop: 'ownerOrgName'
          },
          {
            label: '联系方式',
            minWidth: 180,
            align: 'center',
            prop: 'phoneNo'
          },
          {
            label: '性别',
            minWidth: 180,
            align: 'center',
            prop: 'gender'
          },
          {
            label: '年龄',
            minWidth: 180,
            align: 'center',
            prop: 'age',
            render: (text, row) => {
              return (
                <div>
                  <el-tooltip class="item" effect="dark" content={row.birthDate} placement="top-start">
                    <span>{text}</span>
                  </el-tooltip>
                </div>
              )
            }
          },
          {
            label: '司机状态',
            minWidth: 180,
            align: 'center',
            prop: 'driverState',
            render: row => {
              return <span>{_statusType[row]}</span>
            }
          },
          {
            label: '准驾车型',
            minWidth: 180,
            align: 'center',
            prop: 'permitDrivingType'
          },
          {
            label: '驾照领证时间',
            minWidth: 180,
            align: 'center',
            prop: 'firstDrivingLicenseDate'
          },
          {
            label: '驾照有效期',
            align: 'center',
            prop: 'drivingLicenseEndDate',
            minWidth: 180
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          sysCodeList: [],
          stateList: getDictionaryListFromType('vehicle_driver_state')
        },
        formItems: [
          {
            label: '司机姓名',
            prop: 'driverUserName',
            type: 'input'
          },

          {
            label: '司机状态',
            prop: 'driverState',
            type: 'select',
            listTypeName: 'stateList'
          },
          {
            label: '所属组织',
            prop: 'ownerOrgId',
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
            label: '准驾车型',
            prop: 'permitDrivingType'
          },
          {
            label: '驾照领证时间',
            prop: 'firstDrivingLicenseDate',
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
            label: '驾照有效期',
            prop: 'drivingLicenseEndDate',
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
  watch: {
    'form.driverState': function (val) {
      if (val === 'free') {
        this.rules.stateTime[0].required = false
      } else {
        this.rules.stateTime[0].required = true
      }
      this.$refs.formName.validateField('stateTime')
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
    //删除分类
    delClass(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('vehicle', 'deleteDriverInfo', { id: val.id }).then(res => {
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
    export() {
      this.$commonGet('vehicle', 'exportDriverInfo', this.formOption.formData, {
        responseType: 'blob'
      }).then(res => {
        if (res.data) {
          filters.downloadFn(res.data, '司机管理.xlsx')
        }
      })
    },
    diacancel() {
      this.form = {
        deiverName: '',
        driverUserId: '',
        remark: '',
        driverState: '',
        stateTime: []
      }
      this.dialogVisible = false
    },
    submitForm() {
      this.$refs['formName'].validate(valid => {
        if (valid) {
          this.form.stateStartTime = this.form.stateTime ? this.form.stateTime[0] : ''
          this.form.stateEndTime = this.form.stateTime ? this.form.stateTime[1] : ''
          this.$commonPost('vehicle', 'setDriverState', this.form).then(res => {
            if (res.code == 200) {
              this.$message.success('设置成功')
              this.dialogVisible = false
              this.loadData()
              this.form = {
                deiverName: '',
                driverUserId: '',
                remark: '',
                driverState: '',
                stateTime: []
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
    calculateAge(birthDate) {
      if (!birthDate) return ''
      const birth = new Date(birthDate)
      const today = new Date()
      let age = today.getFullYear() - birth.getFullYear()
      const monthDiff = today.getMonth() - birth.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--
      }
      return age
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('vehicle', 'pageQuery', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.data.map(row => {
            row.age = this.calculateAge(row.birthDate)
          })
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
      delete params.firstDrivingLicenseDate
      delete params.drivingLicenseEndDate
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
