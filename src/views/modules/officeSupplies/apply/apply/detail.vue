<template>
  <div>
    <div class="top-title">
      <span class="span-title">{{ type == 'view' ? '申请单详情' : '审批单审批' }}</span>
    </div>
    <tr-collapse title="领用申请>申请单">
      <el-input v-model="apply.applyTitle" readonly class="big-input paddinglrb30"> </el-input>
      <tr-form
        ref="apply-form"
        v-model="apply"
        class="paddinglrb30"
        :columns="2"
        label-position="right"
        layout="horizontal"
        :models="applyModels"
        :text-mode="false"
      >
        <template #fileList>
          <accessory-upload v-model="apply.fileList" :limit="10" title="" :show-upload="false"></accessory-upload>
        </template>
      </tr-form>
    </tr-collapse>
    <tr-collapse title="物品清单">
      <tr-table-pro
        ref="applyDetail-table"
        :border="true"
        class="paddinglrb30"
        operate-width="140px"
        operate-title="操作"
        align="center"
        operate-fixed="right"
        :cell-class-name="cellClassName"
        :columns="applyDetailColumns"
        :top-buttons="applyDetailTopButtons"
        :data="applyDetailList"
      >
      </tr-table-pro>
    </tr-collapse>
    <span class="total-price">总金额（元）：{{ apply.totalPrice }}</span>
    <tr-collapse title="审批信息">
      <tr-approve
        class="paddinglr30"
        :process-key="apply.processId"
        :business-key="apply.id"
        :operation-url="operationUrl"
        :user-id="$store.state.user.sysuser.id"
        :is-approve="type !== 'view'"
        @handleSubmitAudit="submitAudit"
        @back="_back"
        @saveBack="_saveBack"
      />
    </tr-collapse>
  </div>
</template>
<config>
    {
    "title": "物品申请查看",
    "activeMenu": "/apply/apply/list"
    }
</config>
<script>
import { TrApprove } from '@jxcc/tr-approve'
import '@jxcc/tr-approve/lib/index.css' // 引入css
import { applyGetOneById } from './apis'
import { applyAudit, applyExport } from './apis'
import AccessoryUpload from '../../components/AccessoryUpload'
export default {
  name: 'detail',
  components: { TrApprove, AccessoryUpload },
  data() {
    return {
      type: '',
      title: '申请单详情',
      operationUrl: `/oaportal/oaBgyp/apply/operation`,
      applyModels: [
        {
          id: 'applicantName',
          prop: 'applicantName',
          label: '申请人',
          column: 1,
          component: 'tr-input',
          required: true,
          readonly: true,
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
          readonly: true,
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
          readonly: true,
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
        },
        {
          id: 'processId',
          prop: 'processId',
          label: '审批流程',
          column: 2,
          component: 'tr-select',
          required: true,
          disabled: true,
          bind: {
            clearable: true,
            labelKey: 'processName',
            valueKey: 'processId',
            optionsFunc: async () => {
              const param = {
                status: 1,
                pageNum: 1,
                pageSize: 1000,
                sysCode: 'oaGateway', // 写死的 前后端都别改
                processType: 'bgyp' // 写死的 前后端都别改
              }
              const res = await this.$commonGet('workflow', 'pageQueryByPositionOrgId', param)
              return res?.result.records ?? []
            }
          }
        }
      ],
      apply: {},
      applyDetailColumns: [
        {
          title: '序号',
          field: 'sortNo',
          editRender: {
            name: 'tr-number-input',
            attrs: {
              placeholder: '请输入',
              clearable: true
            },
            props: {
              max: 999999999,
              min: 0,
              precision: 0,
              thousandsSep: '',
              decimalSep: '.',
              stripZeros: false
            }
          }
        },
        {
          title: '领用编号',
          field: 'applyDetailNo',
          editRender: {
            name: 'tr-textarea',
            attrs: {
              placeholder: '自动生成',
              clearable: true,
              showWordLimit: false,
              maxlength: 32,
              minlength: 0,
              rows: 2
            },
            props: {}
          }
        },
        {
          title: '名称',
          field: 'suppliesName',
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '请输入',
              clearable: true,
              maxlength: 100,
              minlength: 0
            },
            props: {}
          }
        },
        {
          title: '物品类别',
          field: 'categoryName',
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '请输入',
              clearable: true,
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
              placeholder: '请输入',
              clearable: true,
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
              placeholder: '请输入',
              clearable: true,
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
              placeholder: '请输入',
              clearable: true,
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
              placeholder: '请输入',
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
          editRender: {
            name: 'tr-number-input',
            attrs: {
              placeholder: '请输入',
              clearable: true
            },
            props: {
              max: 999999999,
              min: 0,
              precision: 0,
              thousandsSep: '',
              decimalSep: '.',
              stripZeros: false
            }
          }
        },
        {
          title: '总金额(元)',
          field: 'totalPrice',
          editRender: {
            name: 'tr-number-input',
            attrs: {
              placeholder: '请输入',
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
          title: '剩余库存',
          field: 'restCount',
          editRender: {
            name: 'tr-input',
            attrs: {
              placeholder: '请输入',
              clearable: true,
              maxlength: 20,
              minlength: 0
            },
            props: {}
          },
          formatter({ row }) {
            if (row.suppliesEnable === 0) {
              return '已停用'
            } else {
              return row.restCount
            }
          }
        }
      ],
      applyDetailTopButtons: [
        {
          name: '导出',
          title: '下载模板',
          type: 'primary',
          func: () => {
            applyExport({
              applyId: this.$route.query.id
            })
          }
        }
      ],
      applyDetailRules: {},
      applyDetailList: []
    }
  },
  created() {
    const id = this.$route.query.id || this.$route.query.businessKey
    this.type = this.$route.query.type || ''
    if (id) {
      this.getDetail(id)
    }
  },
  methods: {
    cellClassName({ row, column }) {
      if (column.field === 'restCount') {
        if (Number(row.restCount) < 0 || row.suppliesEnable === 0) {
          return 'col-red'
        }
      }
      return null
    },
    getDetail(id) {
      applyGetOneById({ id }).then(res => {
        this.apply = res.result
        this.applyDetailList = res.result.detailVoList
      })
    },
    submitAudit(params) {
      applyAudit(params).then(res => {
        this.$message.success('审批成功')
        this._back()
      })
    }
  }
}
</script>
<style scoped lang="scss">
::v-deep .col-red {
  color: red;
}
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
::v-deep .tr-approve-container__other-button {
  right: 30px !important;
}
</style>
