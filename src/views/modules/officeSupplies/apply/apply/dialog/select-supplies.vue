<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: lengwujun 9107193+lengwujun@user.noreply.gitee.com
 * @Date: 2024-11-11 11:07:31
-->
<template>
  <el-dialog
    show-close
    append-to-body
    :close-on-click-modal="false"
    :title="addSuppLiesDialogOption.title"
    :visible.sync="addSuppLiesDialogOption.visible"
    :width="addSuppLiesDialogOption.width"
  >
    <tr-search-form-next v-model="query" :models="queryModels" @reset="_reset" @search="_doSearch"> </tr-search-form-next>
    <tr-table-pro
      ref="tr-table-pro"
      :columns="columns"
      :data="list"
      align="center"
      border
      resizable
      pagination
      :page-size="query.pageSize"
      :page-num="query.pageNum"
      :total="total"
      :radio-config="{
        trigger: 'row',
        checkMethod({ row }) {
          return isInclude(row)
        }
      }"
      @current-change="_pageChange"
      @size-change="_sizeChange"
    >
    </tr-table-pro>
    <div slot="footer">
      <el-button @click="cancel">取消</el-button>
      <el-button type="primary" @click="submit">确定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import listMixins from '@/mixins/list'
import { trRequestGet, trRequestPost } from '@jxcc/tr-plugin-request'
import { newsuppliesPageQuery } from '../../../supplies/supplies/apis'
import { getOrganId } from '@/utils/index.js'
export default {
  name: 'select-supplies',
  mixins: [listMixins],
  data() {
    return {
      ownerOrgId: null,
      firstLoad: true,
      selectedList: [],
      radioConfig: {
        trigger: 'row',
        checkMethod({ row }) {
          return this.isInclude(row)
        }
      },
      queryModels: [
        {
          id: 'suppliesName',
          prop: 'suppliesName',
          label: '物品名称',
          component: 'tr-input',
          bind: {
            placeholder: '请输入',
            clearable: true,
            maxlength: 100,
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
            labelKey: 'ownerOrgName',
            valueKey: 'ownerOrgId',
            optionsFunc: async () => {
              const res = await trRequestGet(`/oaportal/oaBgyp/category/list`)
              const uniqueById = arr => {
                const idSet = {} // 记录已出现的 id
                return arr.reduce((acc, cur) => {
                  const key = cur.ownerOrgId // 假设对象有 id 属性
                  if (!idSet[key]) {
                    // 未出现过则保留
                    acc.push(cur)
                    idSet[key] = true // 标记为已出现
                  }
                  return acc
                }, [])
              }
              const _arr = uniqueById(res?.result)
              return _arr ?? []
            }
          }
        },
        {
          id: 'suppliesNo',
          prop: 'suppliesNo',
          label: '物品编号',
          component: 'tr-input',
          bind: {
            placeholder: '自动生成',
            clearable: true,
            maxlength: 32,
            minlength: 0
          }
        },
        {
          id: 'categoryId',
          prop: 'categoryId',
          label: '物品类别',
          component: 'tr-select',
          bind: {
            clearable: true,
            labelKey: 'categoryName',
            valueKey: 'id',
            optionsFunc: async () => {
              const res = await trRequestGet(`/oaportal/oaBgyp/category/list`)
              return res?.result ?? []
            }
          }
        }
      ],
      addSuppLiesDialogOption: {
        title: '选择物品',
        visible: false,
        width: '80%'
      },
      columns: [
        { type: 'radio', width: 60 },
        {
          title: '物品编号',
          field: 'suppliesNo',
          minWidth: 120
        },
        {
          title: '物品名称',
          field: 'suppliesName',
          minWidth: 100
        },
        {
          title: '所属组织',
          field: 'ownerOrgName',
          minWidth: 100
        },
        {
          title: '物品类别',
          field: 'categoryName',
          minWidth: 100
        },
        {
          title: '规格',
          field: 'specsName',
          minWidth: 100
        },
        {
          title: '品牌',
          field: 'brandName',
          minWidth: 100
        },
        {
          title: '单位',
          field: 'unitName',
          minWidth: 100
        },
        {
          title: '单价',
          field: 'unitPrice',
          minWidth: 100,
          cellRender: {
            name: 'tr-number-input',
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
          title: '库存量',
          field: 'restCount',
          minWidth: 100,
          cellRender: {
            name: 'tr-number-input',
            props: {
              max: 999999999,
              min: 0,
              precision: 0,
              thousandsSep: '',
              decimalSep: '.',
              stripZeros: false
            }
          }
        }
      ]
    }
  },
  methods: {
    isInclude(row) {
      const fil = this.selectedList.filter(o => {
        return o.suppliesId === row.id
      })
      return fil.length === 0
    },
    async getOrganId(params) {
      // 过滤掉 null 值
      return newsuppliesPageQuery(params)
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10,
        enable: 1
      }
    },
    _load(params) {
      if (this.ownerOrgId) {
        params.ownerOrgId = this.ownerOrgId
      }
      if (this.firstLoad) {
        this.firstLoad = false
        return this.getOrganId(params)
      }
      return newsuppliesPageQuery(params)
    },
    cancel() {
      this.addSuppLiesDialogOption.visible = false
    },
    show(selectedList, ownerOrgId) {
      this.addSuppLiesDialogOption.visible = true
      this.selectedList = selectedList
      this.ownerOrgId = ownerOrgId
      this._reset()
    },
    submit() {
      const $grid = this.$refs['tr-table-pro'].$refs['vxe-grid']
      const data = $grid.getRadioRecord()
      this.$emit('submit', data)
      this.addSuppLiesDialogOption.visible = false
    }
  }
}
</script>
