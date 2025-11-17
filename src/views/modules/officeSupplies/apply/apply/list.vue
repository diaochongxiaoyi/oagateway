<template>
  <tr-page-layout>
    <div class="top-title">
      <span class="span-title">我的申请</span>
    </div>
    <div class="padding30">
      <tr-search-form-next v-model="query" :models="queryModels" @reset="_reset" @search="_doSearch"> </tr-search-form-next>
      <tr-table-pro
        ref="tr-table-pro"
        :columns="columns"
        :data="list"
        align="center"
        :row-buttons="rowButtons"
        :top-buttons="topButtons"
        border
        resizable
        show-overflow
        pagination
        :page-size="query.pageSize"
        :page-num="query.pageNum"
        :total="total"
        @current-change="_pageChange"
        @size-change="_sizeChange"
      >
      </tr-table-pro>
    </div>
    <tr-import-dialog ref="tr-import-dialog" />
  </tr-page-layout>
</template>
<config>
{
  "title": "我的申请"
}
</config>
<script>
import listMixins from '@/mixins/supplies-list'
import { dictDataList } from '@/views/modules/dict/apis'
import { applyDelFlagById, applyPageQuery, setWithdraw } from './apis'
export default {
  name: 'list',
  mixins: [listMixins],
  data() {
    return {
      queryModels: [
        {
          id: 'applyNo',
          prop: 'applyNo',
          label: '申请单编号',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 32,
            minlength: 0
          }
        },
        {
          id: 'applyTitle',
          prop: 'applyTitle',
          label: '申请单名称',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 200,
            minlength: 0
          }
        },
        {
          id: 'applicantName',
          prop: 'applicantName',
          label: '申请人',
          component: 'tr-input',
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
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 64,
            minlength: 0
          }
        },
        {
          id: 'state',
          prop: 'state',
          label: '状态',
          component: 'tr-select',
          bind: {
            clearable: true,
            labelKey: 'name',
            valueKey: 'code',
            optionsFunc: async () => {
              const res = await dictDataList({ type: 'office_supplies_apply_state' })
              return res?.result ?? []
            }
          }
        },
        {
          id: 'createTime',
          prop: 'createTime',
          label: '创建时间',
          splitField: true,
          component: 'tr-date-picker',
          bind: {
            placeholder: '请选择',
            clearable: true,
            type: 'daterange',
            format: 'yyyy-MM-dd',
            valueFormat: 'yyyy-MM-dd'
          }
        }
      ],
      columns: [
        { type: 'checkbox', width: 40 },
        {
          title: '申请单编号',
          minWidth: 120,
          slots: {
            default: ({ row }) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({ path: '/officeSupplies/apply/apply/detail', query: { id: row.id, type: 'view' } })
                  }}
                >
                  {row.applyNo}
                </span>
              )
            }
          }
        },
        {
          title: '申请单名称',
          field: 'applyTitle',
          minWidth: 120
        },
        {
          title: '总金额',
          field: 'totalPrice',
          minWidth: 60
        },
        {
          title: '申请人',
          field: 'applicantName',
          minWidth: 70
        },
        {
          title: '申请部门',
          field: 'applicantDeptName',
          minWidth: 130
        },
        {
          title: '状态',
          field: 'state',
          minWidth: 100,
          cellRender: {
            name: 'tr-select',
            props: {
              labelKey: 'name',
              valueKey: 'code',
              optionsFunc: async () => {
                const res = await dictDataList({ type: 'office_supplies_apply_state' })
                return res?.result ?? []
              }
            }
          }
        },
        {
          title: '创建时间',
          field: 'createTime',
          align: 'left',
          minWidth: 100
        },
        {
          title: '最近审批人',
          field: 'approvalUserName',
          align: 'left',
          minWidth: 70
        },
        {
          title: '审批时间',
          field: 'approvalTime',
          align: 'left',
          minWidth: 100
        }
      ],
      topButtons: [
        {
          name: '申请',
          title: '申请',
          type: 'primary',
          func: () => {
            this.$router.push({
              path: '/officeSupplies/apply/apply/add'
            })
          }
        }
      ],
      rowButtons: [
        {
          name: '编辑',
          title: '编辑',
          disabled: ({ row }) => !(row.state === 'NEW' || row.state === 'REJECT' || row.state === null),
          func: ({ row }) => {
            this.$router.push({
              path: '/officeSupplies/apply/apply/add',
              query: { id: row.id }
            })
          }
        },
        {
          name: '撤回',
          title: '撤回',
          disabled: ({ row }) => row.notAllowedWithdrawFlag,
          func: ({ row }) => {
            const params = { id: row.id }
            setWithdraw(params).then(res => {
              this.$message.success('撤回成功')
              this._reload()
            })
          }
        },
        {
          name: '删除',
          title: '删除',
          disabled: ({ row }) => !(row.state === 'NEW' || row.state === 'REJECT' || row.state === null),
          func: ({ row }) => {
            this._handleMessage(
              () => {
                applyDelFlagById({ id: row.id }).then(res => {
                  this.$message.success('删除成功')
                  this._reload()
                })
              },
              { type: 'error', msg: '是否确认删除?' }
            )
          }
        }
      ]
    }
  },
  mounted() {
    // 初始化查询条件
    if (this._initQuery) {
      this.query = this._initQuery()
    }
    this.loadData()
  },
  methods: {
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10
      }
    },
    _load(params) {
      return applyPageQuery(params)
    }
  }
}
</script>
<style scoped lang="scss">
.click {
  color: #00afff;
  cursor: pointer;
}
</style>
