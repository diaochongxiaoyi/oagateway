<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-06-17 11:01:26
-->
<template>
  <div>
    <!-- <div class="title">
        <h3 style="margin-bottom: 20px; width: 65vw">
          <span v-if="historyTime">(修改时间：{{ historyTime }})</span> {{ data.templateName }}
        </h3>
        <div>
          <div v-if="type != 'view'" class="copy" @click="copy">复制上次填写记录</div>
          <el-button v-if="revice === 'sd'" class="btn" type="primary" size="mini" @click="back">退回</el-button>
          <el-button v-if="revice === 'sd'" class="btn" type="primary" size="mini" @click="forward">转发</el-button>
          <el-button v-if="revice" class="btn" type="primary" size="mini" @click="log">操作记录</el-button>
        </div>
      </div> -->
    <div class="top-title">
      <span class="span-title">
        <span v-if="historyTime">(修改时间：{{ historyTime }})</span> {{ data.templateName }}</span
      >
      <div class="btnList">
        <div v-if="type != 'view'" class="copy" @click="copy">复制上次填写记录</div>
        <el-button v-if="revice === 'sd'" class="btn" type="primary" size="mini" @click="back">退回</el-button>
        <el-button v-if="revice === 'sd'" class="btn" size="mini" @click="forward">转发</el-button>
        <el-button v-if="revice" class="btn" size="mini" @click="log">操作记录</el-button>
      </div>
    </div>
    <div class="padding20">
      <tr-block-form
        ref="tr-block-form"
        style="padding: 0"
        label-width="100px"
        :list-types="listTypes"
        :form-items="formItems1"
        :data="data"
      >
        <template #hbdx>
          <gateway-user-choice
            :id="$store.state.user.buss_organ_id"
            v-model="data.reportReceiveUserIdList"
            :org-list="orgList"
            :disabled="type === 'view'"
            :back-array="true"
            :organ-id-list="organIdList"
            :org-id="orgList && Array.isArray(orgList) && orgList.length > 0 ? orgList.map(i => i.id) : $store.state.user.buss_organ_id"
            multiple
          ></gateway-user-choice>
        </template>
        <template #tbzq>
          <el-input v-if="type" v-model="data.fillCycle" :disabled="true"></el-input>
          <el-input
            v-if="!type && data.frequencyType === 'notFixed' && tbList.length"
            v-model="tbList[0].fillCycle"
            :disabled="true"
          ></el-input>
          <el-input v-if="!type && data.frequencyType === 'notFixed' && !tbList.length" :disabled="true"></el-input>
          <el-select v-if="!type && data.frequencyType != 'notFixed'" v-model="value" placeholder="请选择">
            <el-option v-for="item in tbList" :key="item.id" :label="item.fillCycle" :value="item.id"> </el-option>
          </el-select>
        </template>
      </tr-block-form>
      <tr-form-builder
        v-if="pageSchema"
        ref="trFormBuilderRef"
        :builder-extend-data="formBuildExtendData"
        builder-mode="add"
        :page-schema="pageSchema"
      >
      </tr-form-builder>
      <div class="footer">
        <el-button @click="cancel">返 回</el-button>
        <el-button v-if="type !== 'view'" :disabled="submitDisabled" type="primary" @click="submit('saveOrUpdate')">保 存</el-button>
        <el-button v-if="type !== 'view'" :disabled="submitDisabled" type="primary" @click="submit('saveOrUpdateAndSubmit')"
          >提交汇报</el-button
        >
      </div>
    </div>
    <el-dialog title="提示" :visible.sync="dialogVisible" width="40%" :before-close="handleClose">
      <el-form ref="formData" :model="backobj" label-width="100px" class="demo-ruleForm">
        <el-form-item label="退回原因" prop="reason" :rules="[{ required: true, message: '原因不能为空' }]">
          <el-input v-model="backobj.reason" type="textarea" :autosize="{ minRows: 2, maxRows: 4 }" placeholder="请输入内容"> </el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="backSubmit()">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog title="操作日志" :visible.sync="logVisible" width="40%" :before-close="handleClose">
      <tr-table
        :row-buttons="tableOption.rowButtons"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
      >
      </tr-table>
    </el-dialog>
    <base-mut-user-choice-email
      v-show="false"
      :id="$store.state.user.buss_organ_id"
      ref="choiceUse"
      v-model="fillUserIdList"
      :is-button="true"
      :org-list="orgList"
      :back-array="true"
      :organ-id-list="organIdList"
      :org-id="orgList && Array.isArray(orgList) && orgList.length > 0 ? orgList.map(i => i.id) : $store.state.user.buss_organ_id"
      multiple
      @selectData="selectData"
    ></base-mut-user-choice-email>
  </div>
</template>
<script>
import { setupComponent, pluginManager, TrFormBuilder } from 'local-form-design-core'
setupComponent(pluginManager) // 初始化 design-core里面的组件，必须要做的！！
import 'local-form-design-core/lib/index.css'
import BaseMutUserChoiceEmail from '@/components/base/gatewayUserChoice/TrUserChoice.vue'
import indexMixins from '@/mixins/index'
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'main-page',
  components: {
    TrFormBuilder,
    BaseMutUserChoiceEmail
  },
  mixins: [indexMixins],
  data() {
    const _state = Object.assign(
      ...getDictionaryListFromType('ReportRecordOperateType').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      submitDisabled: false,
      value: null,
      historyTime: null,
      fillUserIdList: null,
      backobj: {
        reason: ''
      },
      tableOption: {
        maxHeight: 500,
        table: {
          // 当前页
          data: []
        },
        rowButtons: [
          {
            name: '查看',
            show: row => {
              return row.operateType === 'update' || row.operateType === 'submit'
            },
            func: row => {
              this.eidtLog(row)
            }
          }
        ],
        columns: [
          {
            label: '操作时间',
            align: 'center',
            width: '200px',
            prop: 'operateTime'
          },
          {
            label: '操作人员',
            align: 'center',
            prop: 'userName'
          },

          {
            label: '操作类型',
            align: 'center',
            prop: 'operateType',
            render: (text, row) => {
              return (
                <span>
                  {_state[text]} {row.operateRemark}
                </span>
              )
            }
          }
        ]
      },
      type: '',
      isSubmitting: false, // 提交状态标识
      submitTimer: null, // 防抖定时器
      revice: false,
      dialogVisible: false,
      logVisible: false,
      logData: [],
      recoerData: {},
      listTypes: {},
      builderExtendData: {},
      pageSchema: null,
      formBuildExtendData: {},
      id: this.$route.query.id,
      data: {
        fillCycle: null
      },
      tbList: [],
      organIdList: null,
      orgList: null,
      formItems1: [
        {
          label: '汇报对象',
          prop: 'hbdx',
          slotName: 'hbdx'
        }
      ]
    }
  },
  watch: {
    value: {
      handler(nVal, oVal) {
        if (nVal) {
          if (this.tbList.length) {
            const [state] = this.tbList.filter(item => {
              return item.id === nVal
            })
            if (state.recordState != 'notFill' && this.type != 'edit') {
              this.$message({
                showClose: true,
                message: '本周期已存在填写数据，不可以重复填写！如需要修改请在 【汇报查看-我填写的】页面进行修改！',
                type: 'warning',
                duration: 5000
              })
              this.$refs.trFormBuilderRef.disableForm()
            } else {
              this.$refs.trFormBuilderRef.enableForm()
            }
          }
        }
      },
      immediate: true
    }
  },
  created() {
    const { type = false, id, revice, reportTemplateId } = this.$route.query
    this.getDetail()
    this.type = type
    this.revice = revice
    this.getOrganList()
  },
  methods: {
    addTbzq() {
      if (this.type && this.data.fillCycle) {
        this.formItems1.push({
          label: '填报周期',
          prop: 'tbzq',
          slotName: 'tbzq'
        })
      }
      if (!this.type && this.data.frequencyType === 'notFixed' && this.tbList.length > 0 && this.tbList[0].fillCycle) {
        this.formItems1.push({
          label: '填报周期',
          prop: 'tbzq',
          slotName: 'tbzq'
        })
      }
      if (!this.type && this.data.frequencyType !== 'notFixed' && this.tbList.length > 0) {
        this.formItems1.push({
          label: '填报周期',
          prop: 'tbzq',
          slotName: 'tbzq'
        })
      }
    },
    cancel() {
      //1
      this.$router.go(-1)
    },
    listRecordOperateLog() {
      this.$commonGet('workReport', 'listRecordOperateLog', { id: this.$route.query.reportTemplateId }).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res.result
        }
      })
    },
    handleEmailComp(data) {
      const formData = data
      const emailComp = this.pageSchema.schemas[0].children.find(i => i.type === 'associated-info') || {}
      const { fieldCode, fieldName } = emailComp
      // 有邮件组件，但是没有值
      if (!formData || (fieldCode && !formData[fieldCode])) {
        this.$nextTick(() => {
          this.$refs.trFormBuilderRef.workflowFieldControl([
            {
              fieldLabel: fieldName,
              fieldName: fieldCode,
              props: {
                display: false
              }
            }
          ])
        })
      }
    },
    getRecordDetail(id) {
      this.$commonGet('workReport', 'getOneById', { id: id }).then(res => {
        if (res.code === 200) {
          this.recoerData = res.result
          this.data.reportReceiveUserIdList = this.recoerData.reportReceiveUserIdList
          this.data.fillCycle = this.recoerData?.fillCycle ?? ''
          this.handleEmailComp(res.result.data)
          this.$nextTick(() => {
            this.$refs.trFormBuilderRef.setFormData(res.result.data)
            if (this.type === 'view') {
              this.$refs.trFormBuilderRef.disableForm()
            }
            this.addTbzq()
          })
        }
      })
    },
    log() {
      this.logVisible = true
      this.listRecordOperateLog()
    },
    eidtLog(val) {
      this.$nextTick(() => {
        this.$refs.trFormBuilderRef.setFormData(val.data)
        if (this.type === 'view') {
          this.$refs.trFormBuilderRef.disableForm()
        }
      })
      this.historyTime = val.operateTime
      this.logVisible = false
    },
    back() {
      this.dialogVisible = true
      this.$refs['formData'].clearValidate()
    },
    forward() {
      console.log(this.$refs, 999)
      this.$refs.choiceUse.clickSelect()
    },
    async submit(api) {
      // 防抖处理：300ms内多次点击只执行一次
      if (this.submitTimer) {
        clearTimeout(this.submitTimer)
      }

      this.submitTimer = setTimeout(async () => {
        // 防止重复提交
        if (this.isSubmitting) {
          this.$message.warning('提交中，请稍候...')
          return
        }

        try {
          this.isSubmitting = true // 标记为提交中
          let formData = null

          if (this.pageSchema) {
            formData = await this.$refs['trFormBuilderRef'].getFormData()
            const attachColumsMap = this._getOptionsAttchColumnsData(formData, this.formColumns)
            const userPositionOrgAttachColumsMap = await this._getUserPositionOrgAttachColumnsData(formData, this.formColumns)

            formData = {
              ...formData,
              ...attachColumsMap,
              ...userPositionOrgAttachColumsMap
            }

            if (!formData) {
              return
            }

            let id
            // 修改的时候 id是填报记录id
            if (this.type === 'edit') {
              id = this.$route.query.reportTemplateId
            } else if (!this.tbList.length) {
              // 填报记录没有返回 id不传
              id = null
            } else if (this.data.frequencyType === 'notFixed' && this.tbList.length === 1) {
              // 无固定返回了一条 就获取那一条
              id = this.tbList[0].id
            } else {
              // 下拉框获取下拉框的值
              id = this.value
            }

            if (api === 'saveOrUpdateAndSubmit') {
              if (!this.data.reportReceiveUserIdList.length) {
                this.$message.warning('请填写汇报对象')
                return
              }
              if (this.data.frequencyType != 'notFixed' && !id) {
                this.$message.warning('填报周期必填')
                return
              }
            }

            const param = {
              data: formData,
              id: id,
              updateFlag: this.type === 'edit' ? 1 : 0,
              reportReceiveUserIdList: []
                .concat(this.data.reportReceiveUserIdList || '')
                .toString()
                .split(',')
                .filter(Boolean),
              reportTemplateId: this.id
            }

            const res = await this.$commonPost('workReport', api, param)
            if (res.code === 200) {
              this.$message({
                message: '保存成功！请在汇报查看-我填写的页面查看！',
                type: 'success',
                duration: 4000
              })
              this.cancel()
            }
          }
        } catch (error) {
          console.error('提交失败:', error)
          this.$message.error(error.message)
        } finally {
          this.isSubmitting = false // 无论成功失败都重置状态
          this.submitTimer = null // 清空定时器
        }
      }, 300) // 300ms防抖延迟，可根据需求调整
    },
    copy() {
      this.$commonGet('workReport', 'getLastFillRecord', { templateId: this.id }).then(res => {
        if (res.code === 200) {
          if (res.result) {
            this.handleEmailComp(res.result.data)
            this.$nextTick(() => {
              this.$refs.trFormBuilderRef.setFormData(res.result.data)
              this.data.reportReceiveUserIdList = res.result.reportReceiveUserIdList
              this.data.fillCycle = res.result.fillCycle
            })
          } else {
            this.$message.warning('没有历史填写记录')
          }
        }
      })
    },
    selectData(val) {
      const param = {
        idList: [this.$route.query.reportTemplateId],
        userIdList: val.map(item => item.id)
      }
      this.$commonPost('workReport', 'transferReportRecord', param).then(res => {
        if (res.code == 200) {
          this.$message.success('转发成功')
        }
      })
    },
    handleClose() {
      this.logVisible = false
      this.dialogVisible = false
    },
    backSubmit() {
      this.$refs['formData'].validate(valid => {
        if (valid) {
          const param = {
            backReason: this.backobj.reason,
            idList: [this.$route.query.reportTemplateId]
          }
          this.$commonPost('workReport', 'backReportRecord', param).then(res => {
            if (res.code == 200) {
              this.$message.success('退回成功')
              this.dialogVisible = false
              this.$router.go(-1)
            }
          })
        }
      })
    },
    getDetail() {
      this.$commonGet('workReport', 'getByTemplate', { id: this.id }).then(res => {
        if (res.code === 200) {
          const { formConfig = '{}', columns } = res.result
          this.pageSchema = JSON.parse(formConfig)
          this.data = res.result || {}
          if (this.type === 'view' || this.type === 'edit') {
            this.getRecordDetail(this.$route.query.reportTemplateId)
          }
          if (!this.type) {
            this.listCanFillCycle()
          }
        }
      })
    },
    listCanFillCycle() {
      this.$commonGet('workReport', 'listCanFillCycle', { templateId: this.id })
        .then(res => {
          if (res.code === 200) {
            this.tbList = res.result || []
            if (res.result.length) {
              this.value = res.result[0].id
            }
            this.addTbzq()
          }
        })
        .catch(res => {
          if (res) {
            this.$refs.trFormBuilderRef.disableForm()
            this.submitDisabled = true
            this.addTbzq()
          }
        })
    },
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          if (res.code === 200) {
            this.orgList = res?.result?.organList ?? []
            this.organIdList = res?.result?.organIdList ?? []
          }
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.mainPage {
  padding: 20px;
}
.footer {
  text-align: center;
}
.title {
  display: flex;
  justify-content: space-between;
}

.btn {
  padding: 10px;
  height: 30px;
}
.top-title {
  position: relative;
  display: flex;
  .span-title {
    flex: 1;
    padding-left: 25px;
  }
  .btnList {
    position: absolute;
    right: 25px;
    top: 50%;
    transform: translateY(-50%);
    margin-bottom: 0;
    display: flex;
    gap: 10px;
  }
}
.copy {
  font-size: 14px;
  cursor: pointer;
  width: 140px;
  margin-left: -10px;
  color: rgb(64, 158, 255);
}
</style>
