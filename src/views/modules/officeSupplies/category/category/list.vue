<template>
  <tr-page-layout>
    <div class="top-title">
      <span class="span-title">类别管理</span>
    </div>
    <div class="padding30">
      <tr-search-form-next v-model="query" :models="queryModels" @reset="_reset" @search="_doSearch"> </tr-search-form-next>
      <tr-table-pro
        ref="tr-table-pro"
        :columns="columns"
        :data="list"
        :row-buttons="rowButtons"
        :top-buttons="topButtons"
        border
        align="center"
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
      <tr-import-dialog ref="tr-import-dialog" />
      <add-dialog ref="add-dialog" :owner-org-id="query.ownerOrgId" @success="e => (e ? _doSearch() : _reload())"></add-dialog>
      <trans-dialog ref="trans-dialog"></trans-dialog>
    </div>
  </tr-page-layout>
</template>
<config>
{
  "title": "物品类别"
}
</config>
<script>
import { trRequestPost } from '@jxcc/tr-plugin-request'
import listMixins from '@/mixins/supplies-list'
import { categoryDelFlagById, categoryPageQuery, categoryEnable } from './apis'
import AddDialog from './components/AddDialog.vue'
import TransDialog from './components/TransDialog.vue'
import { getOrganId } from '@/utils/index.js'
export default {
  name: 'list',
  components: { AddDialog, TransDialog },
  mixins: [listMixins],
  data() {
    return {
      firstLoad: true,
      queryModels: [
        {
          id: 'categoryNo',
          prop: 'categoryNo',
          label: '类别编号',
          component: 'tr-input',
          bind: {
            placeholder: '',
            clearable: true,
            maxlength: 32,
            minlength: 0
          }
        },
        {
          id: 'categoryName',
          prop: 'categoryName',
          label: '物品类别名称',
          component: 'tr-input',
          bind: {
            placeholder: '',
            clearable: true,
            maxlength: 50,
            minlength: 0
          }
        },
        {
          id: 'ownerOrgId',
          prop: 'ownerOrgId',
          label: '所属组织',
          component: 'tr-select',
          bind: {
            clearable: true,
            labelKey: 'orgName',
            valueKey: 'orgId',
            optionsFunc: async () => {
              const res = await trRequestPost(`/gateway/user/mainUserOrg/getListBySysCodeExt`, { ext1SplitList: ['office_supplies'] })
              return res?.result ?? []
            }
          }
        },
        {
          id: 'enable',
          prop: 'enable',
          label: '状态',
          component: 'tr-select',
          bind: {
            clearable: true,
            options: [
              {
                label: '启用',
                value: 1
              },
              {
                label: '停用',
                value: 0
              }
            ]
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
        {
          title: '类别编号',

          minWidth: 100,
          slots: {
            default: ({ row }) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({
                      path: '/officeSupplies/category/category/detail',
                      query: {
                        id: row.id
                      }
                    })
                  }}
                >
                  {row.categoryNo}
                </span>
              )
            }
          }
        },
        {
          title: '物品类别名称',
          field: 'categoryName',

          minWidth: 100
        },
        {
          title: '所属组织',
          field: 'ownerOrgName',
          minWidth: 100
        },
        {
          title: '使用单位',
          field: 'visibleOrgName',
          minWidth: 100
        },
        {
          title: '下属物品数',
          field: 'suppliesCount',
          minWidth: 100
        },
        {
          title: '标签',
          field: 'remark',

          minWidth: 100
        },
        {
          title: '创建人',
          field: 'createByName',

          minWidth: 100
        },
        {
          title: '创建时间',
          field: 'createTime',

          minWidth: 100
        },
        {
          title: '状态',
          field: 'enable',

          minWidth: 100,
          cellRender: {
            name: 'tr-select',
            props: {
              options: [
                {
                  label: '启用',
                  value: 1
                },
                {
                  label: '停用',
                  value: 0
                }
              ]
            }
          }
        }
      ],
      topButtons: [
        {
          name: '新增',
          type: 'primary',
          title: '新增',
          func: () => {
            this.$refs['add-dialog'].show(null)
          }
        }
      ],
      rowButtons: [
        {
          name: '编辑',
          title: '编辑',
          func: ({ row }) => {
            this.$refs['add-dialog'].show(row)
          }
        },
        {
          name: '启用',
          title: '启用',
          show: ({ row }) => row.enable !== 1,
          func: ({ row }) => {
            this._handleMessage(
              () => {
                categoryEnable({ ids: row.id, enable: 1 }).then(res => {
                  this.$message.success('启用成功')
                  this._reload()
                })
              },
              { type: 'error', msg: '是否确认启用?' }
            )
          }
        },
        {
          name: '停用',
          title: '停用',
          show: ({ row }) => row.enable !== 0,
          func: ({ row }) => {
            this._handleMessage(
              () => {
                categoryEnable({ ids: row.id, enable: 0 }).then(res => {
                  this.$message.success('停用成功')
                  this._reload()
                })
              },
              { type: 'error', msg: (row.suppliesCount ? '类别下属物品将被停用' : '') + '是否确认停用?' }
            )
          }
        },
        {
          name: '删除',
          title: '删除',
          disabled: ({ row }) => row.enable,
          func: ({ row }) => {
            if (row.suppliesCount) {
              this.$message.warning('物品类别下存在物品，请转移后再删除')
              return
            }
            this._handleMessage(
              () => {
                categoryDelFlagById({ id: row.id }).then(res => {
                  this.$message.success('删除成功')
                  this._reload()
                })
              },
              { type: 'error', msg: '是否确认删除?' }
            )
          }
        },
        {
          name: '转移',
          title: '转移',
          func: ({ row }) => {
            if (!row.suppliesCount) {
              this.$message.warning('物品类别下没有物品，无法转移')
              return
            }
            this.$refs['trans-dialog'].show(row, row.ownerOrgId)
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
    async getOrganId(params) {
      // 过滤掉 null 值

      return categoryPageQuery(params)
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10
      }
    },
    _load(params) {
      if (this.firstLoad) {
        this.firstLoad = false
        return this.getOrganId(params)
      } else return categoryPageQuery(params)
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
