<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-05-20 14:50:43
-->
<template>
  <div class="page">
    <div class="top-title">
      <span class="span-title">值班信息报送</span>
    </div>
    <div class="content">
      <el-form ref="form" :model="form" :rules="rules" label-width="120px" class="custom-form">
        <!-- 节日和单位 -->
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="节日" prop="holiday">
              <el-select v-model="form.holiday" placeholder="请选择节日" style="width: 100%" :disabled="mode === 'view'">
                <el-option v-for="item in holidayList" :key="item.value" :label="item.label" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单位" prop="workDep">
              <base-organization-choice-duty
                :id="1"
                ref="organizationChoice"
                v-model="form.workDep"
                :disabled="mode === 'view'"
                @getOrgInfo="setDept"
                @valueToShowContent="changeUninName"
              ></base-organization-choice-duty>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="报送对象" prop="reportTarget">
              <base-mut-user-choice
                v-model="form.reportTarget"
                multiple
                org-id="1"
                :disabled="mode === 'view'"
                @selectData="setReceiverUsers"
              ></base-mut-user-choice>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 值班表单 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item class="el-form-item-table" label="值班表" prop="dutySchedule">
              <div v-if="mode === 'view'" style="width: 100%; display: flex; justify-content: flex-end">
                <el-button type="primary" @click="exportList">导出</el-button>
              </div>
              <tr-table-inform
                ref="messageTable"
                table-name="messageTable"
                :table="tableOption.table"
                :data="form.dutySchedule"
                :row-buttons="tableOption.rowButtons"
                :columns="tableOption.columns"
                :page-size="tableOption.table.pageSize"
                :page-num="tableOption.table.pageNum"
                :total="tableOption.table.total"
                show-pagination
                :is-edit-mode="mode === 'edit' || mode === 'new'"
              >
                <template #dutyStageSlot="{ scope }">
                  <el-input
                    v-model="scope.row[scope.column.property]"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 6 }"
                    placeholder="请输入班次"
                  >
                  </el-input>
                </template>
                <template #dutyManSlot="{ scope }">
                  <el-input
                    v-model="scope.row[scope.column.property]"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 6 }"
                    placeholder="请输入值班人及联系方式"
                  >
                  </el-input>
                </template>
                <template #dutyLeaderSlot="{ scope }">
                  <el-input
                    v-model="scope.row[scope.column.property]"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 6 }"
                    placeholder="请输入带班领导及联系方式"
                  >
                  </el-input>
                </template>
                <template v-if="mode === 'edit' || mode === 'new'" #summary>
                  <div style="text-align: center; color: #3a8ee6; border: black 1px dashed; padding: 20px" @click="additem">
                    <i class="el-icon-plus" style="margin-right: 10px"></i>增加行
                  </div>
                </template>
              </tr-table-inform>
            </el-form-item>
          </el-col>
        </el-row>
        <el-button
          v-if="mode === 'new' || mode === 'edit'"
          style="margin: 50px auto 0; display: block"
          type="primary"
          @click="submitForm('form')"
          >提交</el-button
        >
      </el-form>
    </div>
  </div>
</template>

<script>
import { getDictionaryListFromType } from '@/utils'
import { downloadFn } from '@/utils/filters'
import { P } from '@antv/g2plot'
import TrTableInform from '@/components/base/TrTableInform'
import BaseOrganizationChoiceDuty from '@/components/BaseOrganizationChoiceDuty.vue'
export default {
  name: 'duty-message',
  components: {
    TrTableInform,
    BaseOrganizationChoiceDuty
  },
  props: {
    dutyMessageId: {
      require: false,
      default: null,
      type: Number
    },
    mode: {
      require: false,
      default: 'new',
      type: String
    }
  },
  data() {
    const validateFuture = (rule, value, callback) => {
      if (!value || !Array.isArray(value)) {
        callback(new Error('新增值班信息不能为空'))
      } else {
        if (Array.isArray(value) && value.filter(i => i.dutyDate && i.dutyDate !== '').length == 0) {
          callback(new Error('新增完整值班信息不能为空'))
        } else {
          callback()
        }
      }
    }
    return {
      unitName: null,
      receiverUsers: [],
      ischangeDep: false,
      form: {
        holiday: '', // 节日
        workDep: this.mode === 'new' ? this.$store.state.user.buss_organ_id || null : null, // 单位
        reportTarget: '', // 报送对象
        dutySchedule: [
          {
            dutyDate: '',
            dutyStage: '',
            dutyMan: '',
            dutyLeader: ''
          }
        ] // 值班表
      },
      rules: {
        holiday: [{ required: true, message: '节日不能为空' }],
        workDep: [{ required: true, message: '单位不能为空' }],
        reportTarget: [{ required: true, message: '报送对象不为空' }],
        dutySchedule: [{ required: true, validator: validateFuture }]
      },
      holidayList: getDictionaryListFromType('filing_holiday'),
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonsConfig: {
            label: '操作栏',
            width: 80
          }
        },
        rowButtons: [
          {
            name: '删除',
            title: '删除信息',
            icon: 'el-icon-delete',
            disabled: row => this.mode === 'view',
            func: (row, index, tableData) => {
              this.form.dutySchedule.splice(index, 1)
            }
          }
        ],
        // 顶部操作按钮
        columns: [
          {
            label: '日期',
            minWidth: 150,
            align: 'center',
            prop: 'dutyDate',
            showTip: row => {
              return this.mode === 'view'
            },
            configEdit: {
              label: '选择日期',
              type: 'date',
              bind: { valueFormat: 'yyyy-MM-dd' },
              rules: row => {
                if (row.dutyStage || row.dutyMan || row.dutyLeader)
                  return [{ required: true, message: '请添加创建时间', trigger: 'change' }]
                else return [{ required: false }]
              }
            }
          },
          {
            label: '班次',
            align: 'center',
            minWidth: 150,
            prop: 'dutyStage',
            showTip: row => {
              return this.mode === 'view'
            },
            configEdit: {
              label: '班次',
              editSlotName: 'dutyStageSlot',
              rules: row => {
                if (row.dutyDate || row.dutyMan || row.dutyLeader) return [{ required: true, message: '请添加班次', trigger: 'change' }]
                else return [{ required: false }]
              }
            }
          },
          {
            label: '值班人及联系方式',
            align: 'center',
            minWidth: 200,
            prop: 'dutyMan',
            showTip: row => {
              return this.mode === 'view'
            },
            configEdit: {
              label: '值班人及联系方式',
              editSlotName: 'dutyManSlot',
              rules: row => {
                if (row.dutyDate || row.dutyStage || row.dutyLeader)
                  return [{ required: true, message: '请添加值班人及联系方式', trigger: 'change' }]
                else return [{ required: false }]
              }
            }
          },
          {
            label: '带班领导及联系方式',
            align: 'center',
            minWidth: 200,
            prop: 'dutyLeader',
            showTip: row => {
              return this.mode === 'view'
            },
            configEdit: {
              label: '带班领导及联系方式',
              editSlotName: 'dutyLeaderSlot',
              rules: row => {
                if (row.dutyDate || row.dutyStage || row.dutyMan)
                  return [{ required: true, message: '请添加带班领导及联系方式', trigger: 'change' }]
                else return [{ required: false }]
              }
            }
          }
        ]
      }
    }
  },
  watch: {
    '$store.state.user.buss_organ_id': {
      handler(val) {
        if (!this.ischangeDep && this.mode === 'new') {
          this.form.workDep = val
        }
      },
      deep: true
      // immediate: true
    }
    // 'form.workDep': {
    //   handler(val) {
    //     console.log('form.workDep', val)
    //     if (!this.ischangeDep) {
    //       console.log('form.uninname', this.$refs.organizationChoice)
    //     }
    //   },
    //   deep: true,
    //   immediate: true
    // }
  },
  // activated() {
  //   if (!this.ischangeDep) {
  //     this.form.workDep = this.$store.state.user.buss_organ_id
  //   }
  // },
  created() {
    if (this.dutyMessageId) {
      this.$commonGet('informSubmission', 'getDutyById', { id: this.dutyMessageId }).then(res => {
        if (res.code === 200) {
          this.form.holiday = res?.result?.holiday ?? ''
          this.form.workDep = res?.result?.unitId ?? this.$store.state.user.buss_organ_id
          this.unitName = res?.result?.unitName ?? null
          this.form.reportTarget = res?.result?.receiverUserVos.map(i => i.userId).join(',') ?? ''
          this.receiverUsers = res?.result?.receiverUserVos ?? []
          this.form.dutySchedule = res?.result?.dutyPlans ?? [
            {
              dutyDate: '',
              dutyStage: '',
              dutyMan: '',
              dutyLeader: ''
            }
          ]
        }
      })
    } else {
      this.$commonGet('informSubmission', 'dutyLastReceiver').then(res => {
        if (res.code === 200) {
          this.form.reportTarget = res?.result.map(i => i.userId).join(',') ?? ''
          this.receiverUsers = res?.result ?? []
        }
      })
    }
  },
  // mounted() {
  //   this.form.workDep = this.$store.state.user.buss_organ_id
  // },
  methods: {
    linkToHome() {
      this.$router.push({
        path: `/informSubmission/dutyList`
      })
    },
    setReceiverUsers(val) {
      this.receiverUsers = val.map(i => {
        return { userId: i.id, userName: i.name }
      })
    },
    setDept(val) {
      console.log('dep', val)
      this.ischangeDep = true
      if (val && Array.isArray(val) && val.length) {
        this.unitName = val[0].snameL2
      } else {
        this.unitName = null
      }
    },
    changeUninName(val) {
      if (this.mode === 'new') this.unitName = val
    },
    additem() {
      this.form.dutySchedule.push({
        dutyDate: '',
        dutyStage: '',
        dutyMan: '',
        dutyLeader: ''
      })
      // this.tableOption.table.total++
    },
    exportList() {
      if (this.dutyMessageId) {
        this.$commonGet(
          'informSubmission',
          'dutyExport',
          { id: this.dutyMessageId },
          {
            responseType: 'blob'
          }
        ).then(res => {
          if (res.data) {
            downloadFn(res.data, '值班表.xlsx')
          }
        })
      }
    },
    getParams() {
      return {
        holiday: this.form.holiday,
        unitId: this.form.workDep,
        unitName: this.unitName,
        receiverUsers: this.receiverUsers,
        dutyPlans: this.form.dutySchedule.filter(i => i.dutyDate && i.dutyDate !== '')
      }
    },
    submitForm(val) {
      this.$refs[val].validate(valid => {
        if (valid) {
          this.$refs.messageTable.validateForm(() => {
            const params = this.getParams()
            if (this.dutyMessageId) params.id = this.dutyMessageId
            this.$refs[val].validate(valid => {
              if (valid) {
                this.$commonPost('informSubmission', this.mode === 'edit' ? 'dutyUpdateById' : 'dutySave', params)
                  .then(res => {
                    if (res.code === 200) {
                      this.$nextTick(() => {
                        this.$refs[val].resetFields()
                        this.$message.success('提交成功')
                        this.linkToHome()
                      })
                    }
                  })
                  .catch(err => {
                    this.$message.warning('提交失败')
                  })
              } else {
                console.log('校验失败')
                return false
              }
            })
          })
        } else {
          console.log('校验失败')
          return false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page {
  height: 100%;
  background-color: #fff;

  .content {
    width: 100%;
    margin: 20px auto;
    .custom-form {
      .el-form-item-table {
        display: flex;
        flex-direction: column; /* 改变为列布局 */
        align-items: start; /* 文本左对齐 */
        ::v-deep .el-form-item__content {
          margin: 10px auto !important;
          width: 90%;
        }
      }
    }
  }
}
::v-deep .el-row .is-justify-flex-end {
  display: none;
}
</style>
