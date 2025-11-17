<template>
  <div>
    <tr-page-layout>
      <div class="top-title">
        <span class="span-title">{{ title }}</span>
      </div>
      <tr-collapse title="领用申请>申请单">
        <el-input v-model="apply.applyTitle" class="big-input"> </el-input>
        <tr-form
          ref="apply-form"
          v-model="apply"
          :columns="2"
          label-position="right"
          layout="horizontal"
          :models="applyModels"
          :text-mode="false"
        >
          <template #fileList>
            <accessory-upload v-model="apply.fileList" :limit="10" show-upload title="" @updateFileData="setFile"></accessory-upload>
          </template>
        </tr-form>
      </tr-collapse>
      <tr-collapse title="物品清单">
        <tr-table-pro
          ref="applyDetail-table"
          :border="true"
          operate-width="140px"
          operate-title="操作"
          align="center"
          operate-fixed="right"
          :columns="applyDetailColumns"
          :data="applyDetailList"
          :top-buttons="applyDetailTopButtons"
          :row-buttons="applyDetailRowButtons"
          :edit-config="{ trigger: 'click', mode: 'cell' }"
          :edit-rules="applyDetailRules"
        >
        </tr-table-pro>
      </tr-collapse>
      <span class="total-price">总金额（元）：{{ totalPrice }}</span>
      <tr-form
        ref="apply-form2"
        v-model="apply"
        :columns="2"
        label-position="right"
        layout="horizontal"
        :models="applyModels2"
        :text-mode="false"
      >
      </tr-form>
      <template #operate>
        <el-button @click="_back">取消</el-button>
        <el-button type="primary" @click="handleSave()">保存</el-button>
        <el-button type="primary" @click="handleSubmit()">提交</el-button>
      </template>
    </tr-page-layout>

    <select-supplies ref="selectSupplies" @submit="addSupplies"></select-supplies>
    <!-- TODO 发起后的后续处理 -->
    <el-dialog title="人员选择" :visible.sync="diaVisible" :show-close="false" :close-on-press-escape="false" :close-on-click-modal="false">
      <div class="dialog">
        <approve-form
          ref="approveForm"
          :radio-array="workflowInfo.btnList"
          :workflow-info="workflowInfo"
          :is-start-node="true"
          :hide-choose-path-slot="true"
          :org-list="orgList"
          @handleSubmitAudit="submit"
        >
        </approve-form>
        <div class="footer" style="text-align: right">
          <el-button @click="back">取消</el-button>
          <el-button type="primary" @click="submityAudit">提交</el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<config>
{
    "title": "新建物品申请",
    "activeMenu": "/apply/apply/list"
}
</config>
<script>
import { sync } from '@jxcc/tr-utils'
import SelectSupplies from './dialog/select-supplies'
import { applySave, applyUpdateById, applyGetOneById, saveOrUpdateAndSubmit, downloadApplyDetailTemplate } from './apis'
import { formatDate } from '@/utils/filters.js'
import AccessoryUpload from '../../components/AccessoryUpload'
import filters from '@/utils/filters'
import { getOrganId } from '@/utils/index.js'
import ApproveForm from '@/views/modules/collaborative-approval/components/ApproveForm.vue'
import { applyAudit } from './apis'
export default {
  name: 'add',
  components: { ApproveForm, AccessoryUpload, SelectSupplies },
  data() {
    return {
      organizationId: null,
      workflowInfo: {},
      diaVisible: false,
      orgList: [],
      flowList: [],
      suppliesIndex: null,
      title: '',
      isEdit: false,
      applyModels: [
        {
          id: 'applicantName',
          prop: 'applicantName',
          label: '申请人',
          column: 1,
          component: 'tr-input',
          required: true,
          disabled: true,
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 64,
            minlength: 0
          }
        },
        {
          id: 'applicantDeptName',
          prop: 'applicantDeptName',
          label: '申请部门',
          column: 1,
          component: 'tr-input',
          required: true,
          disabled: true,
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 64,
            minlength: 0
          }
        },
        {
          id: 'applyRemark',
          prop: 'applyRemark',
          label: '申请说明',
          column: 4,
          component: 'tr-textarea',
          required: false,
          readonly: false,
          bind: {
            placeholder: '请输入',
            clearable: true,
            showWordLimit: false,
            maxlength: 500,
            minlength: 0,
            rows: 2
          }
        },
        {
          id: 'fileList',
          prop: 'fileList',
          label: '文档附件',
          slotContent: 'fileList',
          required: false,
          readonly: false,
          column: 4
        }
      ],
      applyModels2: [
        {
          id: 'processId',
          prop: 'processId',
          label: '审批流程',
          column: 2,
          component: 'tr-select',
          required: true,
          readonly: false,
          bind: {
            clearable: true,
            labelKey: 'processName',
            valueKey: 'processId',
            options: []
          },
          on: {
            change: e => {
              if (e.data) {
                this.apply.processName = e.data?.processName ?? ''
                this.apply.processVersion = e.data?.processVersion ?? ''
              }
            }
          }
        }
      ],
      apply: { fileList: [], applyTitle: '', processId: '' },
      applyDetailColumns: [
        { type: 'checkbox', width: 50 },
        {
          title: '序号',
          slots: {
            default: ({ rowIndex }) => {
              return <span>{rowIndex + 1}</span>
            }
          }
        },
        {
          title: '领用编号',
          field: 'applyDetailNo',
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '自动生成',
              clearable: true,
              readonly: true,
              maxlength: 50,
              minlength: 0
            },
            props: {}
          }
        },
        {
          title: '名称',
          field: 'suppliesName',
          editRender: {},
          slots: {
            edit: ({ rowIndex, row }) => {
              return (
                <el-input value={row['suppliesName']} onInput={value => (row['suppliesName'] = value)} readonly placeholder="请选择">
                  <el-button
                    slot="append"
                    icon="el-icon-search"
                    onClick={() => {
                      this.selectSupplies(rowIndex)
                    }}
                  ></el-button>
                </el-input>
              )
            }
          }
        },
        {
          title: '物品类别',
          field: 'categoryName',
          width: 200,
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '自动带入',
              clearable: true,
              readonly: true,
              maxlength: 50,
              minlength: 0
            },
            props: {}
          }
        },
        {
          title: '规格',
          field: 'specsName',
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '自动带入',
              clearable: true,
              readonly: true,
              maxlength: 100,
              minlength: 0
            },
            props: {}
          }
        },
        {
          title: '品牌',
          field: 'brandName',
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '自动带入',
              clearable: true,
              readonly: true,
              maxlength: 100,
              minlength: 0
            },
            props: {}
          }
        },
        {
          title: '单位',
          field: 'unitName',
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '自动带入',
              clearable: true,
              readonly: true,
              maxlength: 100,
              minlength: 0
            },
            props: {}
          }
        },
        {
          title: '单价(元)',
          field: 'unitPrice',
          editRender: {
            name: 'tr-number-input',
            attrs: {
              placeholder: '自动带入',
              readonly: true,
              clearable: true
            },
            props: {
              max: 999999999,
              min: 0,
              precision: 2,
              thousandsSep: '',
              decimalSep: '.',
              stripZeros: false
            }
          }
        },
        {
          title: '数量',
          field: 'applyCount',
          editRender: {},
          slots: {
            edit: ({ row }) => {
              return (
                <el-input
                  type="number"
                  value={row['applyCount']}
                  onInput={e => {
                    let value = e.replace(/[^\d]/g, '') // 只能输入数字
                    value = value.replace(/^0+(\d)/, '$1') // 第一位0开头，0后面为数字，则过滤掉，取后面的数字
                    value = value.replace(/(\d{15})\d*/, '$1') // 最多保留15位整数
                    row['applyCount'] = value
                  }}
                  placeholder="请输入"
                  onChange={() => {
                    row.totalPrice = row.applyCount * row.unitPrice
                  }}
                ></el-input>
              )
            }
          }
        },
        {
          title: '总金额(元)',
          field: 'totalPrice',
          editRender: {
            name: 'tr-number-input',
            attrs: {
              placeholder: '自动计算',
              clearable: true,
              readonly: true
            },
            props: {
              max: 999999999,
              min: 0,
              precision: 2,
              thousandsSep: '',
              decimalSep: '.',
              stripZeros: false
            }
          }
        },
        {
          title: '剩余库存',
          field: 'restCount',
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '请输入',
              clearable: true,
              readonly: true,
              maxlength: 20,
              minlength: 0
            },
            props: {}
          }
        }
      ],
      applyDetailRules: {
        suppliesName: [{ required: true, message: '' }],
        applyCount: [{ required: true, message: '' }]
      },
      applyDetailList: [],
      applyDetailTopButtons: [
        {
          name: '新增',
          title: '新增',
          type: 'primary',
          func: () => {
            this.applyDetailList.push({
              _id: new Date().getTime(),

              applyDetailNo: null,

              suppliesName: null,

              categoryName: null,

              specsName: null,

              brandName: null,

              unitName: null,

              unitPrice: null,

              applyCount: null,

              totalPrice: null,

              restCount: null,

              delFlag: 0
            })
          }
        },
        {
          name: '下载模板',
          title: '下载模板',
          type: 'primary',
          func: () => {
            downloadApplyDetailTemplate()
          }
        },
        {
          name: '导入',
          title: '导入',
          type: 'primary',
          func: () => {
            filters.doImportExcel('officeSupplies', 'resolveImportExcel', resp => {
              resp.result.map(item => {
                item['_id'] = new Date().getTime()
              })
              this.applyDetailList = resp.result
              resp.result.map((item, index) => {
                if (!item.suppliesId) {
                  this.$message.error('导入数据第' + (index + 1) + '行数据不存在')
                }
              })
            })
          }
        },
        {
          name: '批量删除',
          title: '批量删除',
          type: 'primary',
          func: () => {
            const $table = this.$refs['applyDetail-table']
            const records = $table.getCheckboxRecords()
            records.map(row => {
              this._handleDelFlag(this.applyDetailList, row)
            })
          }
        }
      ],
      applyDetailRowButtons: [
        {
          name: '插入',
          title: '插入',
          func: ({ row, rowIndex }) => {
            this.applyDetailList.splice(rowIndex + 1, 0, {
              _id: new Date().getTime(),

              applyDetailNo: null,

              suppliesName: null,

              categoryName: null,

              specsName: null,

              brandName: null,

              unitName: null,

              unitPrice: null,

              applyCount: null,

              totalPrice: null,

              restCount: null,

              delFlag: 0
            })
          }
        },
        {
          name: '删除',
          title: '删除',
          func: ({ row }) => {
            this._handleDelFlag(this.applyDetailList, row)
          }
        }
      ]
    }
  },
  computed: {
    totalPrice() {
      let total = 0
      this.applyDetailList.map(item => {
        total = (Number(total) + Number(item.totalPrice)).toFixed(2)
      })
      return Number(total)
    }
  },
  watch: {
    flowList: {
      handler(val) {
        if (val.length === 1) {
          this.apply.processId = val[0].processId
          this.apply.processName = val[0].processName
          this.apply.processVersion = val[0].processVersion
        }
      }
    },
    organizationId: {
      handler(val) {
        if (val) {
          this.setWorkOptions()
        } else {
          this.resetWorkOption()
        }
      }
    }
  },
  created() {
    const id = this.$route.query.id
    if (id) {
      this.getDetail(id)
      this.title = '编辑物品申请'
      this.isEdit = true
    } else {
      this.title = '新建物品申请'
      this.isEdit = false
      this.apply.applyTitle = this.$store.state.user.sysuser.name + '的物品申请单' + formatDate(new Date())
      this.apply.applicantName = this.$store.state.user.sysuser.name
      this.apply.applicantId = this.$store.state.user.sysuser.id
      const tempOrgName = this.$store.state.user.sysuser.allDeptId[0]?.orgPathNames.split('_')
      tempOrgName.shift()
      this.apply.applicantDeptName = tempOrgName.join('_')
      this.apply.applicantDeptId = this.$store.state.user.sysuser.allDeptId[0]?.orgPathIds.split('_').pop()
    }
    this._updateTabName(this.title)
    this.getOrganId()
    this.getOrganList()
  },
  methods: {
    async getOrganId() {
      const _getOrganId = await getOrganId('Button', '/officeSupplies')
      this.ownerOrgId = _getOrganId[0]
    },

    _handleDelFlag(list, row) {
      if (row.id) {
        // 已有数据
        const index = list.findIndex(it => it.id == row.id)
        list.splice(index, 1)
      } else {
        // 新增数据
        const index = list.findIndex(it => it._id == row._id)
        list.splice(index, 1)
      }
      if (list.length === 0) {
        this.organizationId = null
      }
    },
    getDetail(id) {
      applyGetOneById({ id }).then(res => {
        this.apply = res.result
        this.applyDetailList = res.result.detailVoList
        this.organizationId = res.result.ownerOrgId
      })
    },
    selectSupplies(rowIndex) {
      this.suppliesIndex = rowIndex
      this.$refs.selectSupplies.show([...this.applyDetailList], this.organizationId)
    },
    addSupplies(data) {
      const index = this.suppliesIndex
      this.applyDetailList.splice(index, 1, { ...data, suppliesId: data.id, applyCount: 0, totalPrice: 0 })
      this.organizationId = data.ownerOrgId
    },
    resetWorkOption() {
      this.flowList = []
      this.applyModels2[0].bind.options = []
      this.apply.processId = ''
      this.apply.processName = ''
      this.apply.processVersion = ''
    },
    async setWorkOptions() {
      const param = {
        status: 1,
        pageNum: 1,
        pageSize: 1000,
        sysCode: 'oaGateway', // 写死的 前后端都别改
        processType: 'bgyp' // 写死的 前后端都别改
      }
      const res = await this.$commonGet('workflow', 'pageQueryByPositionOrgId', param)
      this.flowList = []
      res?.result.records.map(item => {
        if (Number(item.organizationId) === Number(this.organizationId)) {
          this.flowList.push(item)
        }
      })
      this.applyModels2[0].bind.options = this.flowList
    },
    setFile(file) {
      this.apply.fileList = file
    },
    //通过不通过处理
    async submit(data) {
      const params = {
        ...data,
        businessKey: this.workflowInfo.businessKey,
        processKey: this.workflowInfo.processKey,
        btnList: this.workflowInfo.btnList,
        userId: this.$store.getters.userId,
        taskId: this.workflowInfo.taskId,
        subProcessKey: this.workflowInfo.subProcessKey,
        sendTodoFlag: true // 发送待办
      }
      // 下个节点是会签的处理
      if (data.assigneeList && params.btnList && params.btnList.length > 0) {
        const assigneeList = (Array.isArray(data.assigneeList) ? data.assigneeList : data.assigneeList.split(',')).map(String)
        params.btnList[0].params = {
          assigneeList
        }
      }
      if (!params.toUserId || (Array.isArray(params?.toUserId) && params.toUserId.length === 0)) {
        params.toUserId = null
      }

      let formData = null
      if (this.$refs.trFormBuilderRef) {
        formData = this.$refs.trFormBuilderRef.getPlainFormData()
        if (formData) {
          params.formData = formData
        }
      }

      if (this.workflowInfo.formDataId) {
        const formInfo = {
          entityId: this.workflowInfo.formDataId,
          formCode: this.saveModel.formCode,
          formVersion: this.saveModel.formVersion,
          sysId: this.saveModel.sysId
        }
        const resp = await this.$commonGet('form-design', 'getFormData', formInfo)
        if (resp?.result) {
          params.formData = resp?.result
        }
      }
      applyAudit(params).then(res => {
        this.$message.success('审批成功')
        this.diaVisible = false
        this._saveToList('/officeSupplies/apply/apply/list')
      })
    },
    // 校验是否弹用户弹窗
    getxml(res) {
      const _prams = {
        businessKey: res.result.businessKey,
        processKey: res.result.processKey,
        userId: this.$store.getters.userId,
        mode: 'view'
      }
      this.$commonGet('workflow-instance', 'initTaskAndXml', _prams).then(res => {
        if (res.result && res.result.isStartNode) {
          this.workflowInfo = res.result.init || {}
          this.diaVisible = true
        } else {
          this.$message.success('操作成功！')
          this._saveToList('/officeSupplies/apply/apply/list')
        }
      })
    },
    async handleSubmit() {
      const applyValid = await this.$refs['apply-form'].validate()
      const applyValid2 = await this.$refs['apply-form2'].validate()
      if (!applyValid || !applyValid2) return
      const applyDetailValidMap = await this.$refs['applyDetail-table'].validate(true)
      if (applyDetailValidMap) return
      if (this.applyDetailList.length === 0) {
        this.$message.error('物品清单为空')
        return
      }
      let errFlag = false
      const errorMsgs = []
      this.applyDetailList.forEach((item, index) => {
        if (item.suppliesName === null) {
          errorMsgs.push('物品清单第' + (index + 1) + '行未选择物品')
          errFlag = true
        }
        if (item.applyCount === null || item.applyCount === '') {
          errorMsgs.push('物品清单第' + (index + 1) + '行未填写申请数量')
          errFlag = true
        }
      })
      if (errorMsgs.length > 0) {
        this.$message.warning({
          message: errorMsgs.join('<br/>'),
          dangerouslyUseHTMLString: true
        })
        return
      }
      if (errFlag) {
        return
      }
      const params = this.apply
      params.applyDetailList = this.applyDetailList
      const [err, res] = await sync(saveOrUpdateAndSubmit(params))
      if (res.result) {
        this.getxml(res)
      } else {
        this.$message.success('操作成功！')
        this._saveToList('/officeSupplies/apply/apply/list')
      }
    },
    back() {
      this.diaVisible = false
    },
    //点击提交
    submityAudit() {
      this.$refs.approveForm.submit()
    },
    async handleSave() {
      const applyValid = await this.$refs['apply-form'].validate()
      if (!applyValid) return
      if (this.applyDetailList.length === 0) {
        this.$message.error('物品清单为空')
        return
      }
      let errFlag = false
      const errorMsgs = []
      this.applyDetailList.forEach((item, index) => {
        if (item.suppliesName === null) {
          errorMsgs.push('物品清单第' + (index + 1) + '行未选择物品')
          errFlag = true
        }
        if (item.applyCount === null || item.applyCount === '') {
          errorMsgs.push('物品清单第' + (index + 1) + '行未填写申请数量')
          errFlag = true
        }
      })
      if (errorMsgs.length > 0) {
        this.$message.warning({
          message: errorMsgs.join('<br/>'),
          dangerouslyUseHTMLString: true
        })
        return
      }
      if (errFlag) {
        return
      }
      const params = this.apply
      params.applyDetailList = this.applyDetailList
      params.applyDetailList.map((item, index) => {
        item.sortNo = index + 1
      })
      if (this.apply.id) {
        // 更新
        const [err, res] = await sync(applyUpdateById(params))
        if (!err) {
          this.$message.success('更新成功')
          this._saveToList('/officeSupplies/apply/apply/list')
        }
      } else {
        // 保存
        const [err, res] = await sync(applySave(params))
        if (!err) {
          this.$message.success('新建成功')
          this._saveToList('/officeSupplies/apply/apply/list')
        }
      }
    },
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          if (res.code === 200) {
            this.orgList = res?.result?.organIdList ?? []
          }
        })
      }
    }
  }
}
</script>
<style scoped lang="scss">
.total-price {
  border-width: 0px;
  height: 32px;
  width: 100%;
  background: inherit;
  text-align: left;
  line-height: 32px;
  display: block;
  background-color: rgba(242, 242, 242, 1);
  border: none;
  border-radius: 0px;
  -moz-box-shadow: none;
  -webkit-box-shadow: none;
  box-shadow: none;
  margin-bottom: 10px;
  padding-left: 10px;
}
.big-input {
  font-size: 20px;
  font-weight: 700;
  width: calc(100% - 120px);
  margin-left: 120px;
  margin-bottom: 10px;
  ::v-deep .el-input__inner {
    height: 40px !important;
    line-height: 40px !important;
    text-align: center;
  }
}
</style>
