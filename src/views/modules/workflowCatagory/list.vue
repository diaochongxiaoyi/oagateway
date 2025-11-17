<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2024-09-23 14:21:04
-->
<template>
  <tr-page-layout>
    <!-- <template #left>
      <el-button type="primary" style="margin-bottom: 8px" @click="handleAddDictType">新建字典</el-button>
      <tr-tree
        ref="tr-tree"
        :data="dictTypeList"
        :row-buttons="dictTypeRowButtons"
        :props="{ children: 'children', label: 'name' }"
        @tree-node-click="handleDictTypeChange"
      >
      </tr-tree>
    </template> -->

    <!-- <tr-collapse title="字典信息">
      <tr-form v-model="currentDictType" label-position="left" text-mode :models="dictTypeViewModels" />
    </tr-collapse> -->
    <tr-collapse title="分类列表">
      <tr-table-pro
        :data="list"
        :columns="columns"
        pagination
        show-overflow
        :page-size="query.pageSize"
        :page-num="query.pageNum"
        :total="total"
        :row-buttons="rowButtons"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      >
        <template #toolbar_buttons>
          <el-button type="primary" @click="handleAddDictData">新建分类</el-button>
        </template></tr-table-pro
      >
    </tr-collapse>
    <add-dict-type-dialog ref="add-dict-type-dialog" @success="fetchDictTypeList(true)" />
    <add-dict-data-dialog ref="add-dict-data-dialog" :current-dict-type="currentDictType" @success="refreshDictData" />
  </tr-page-layout>
</template>
<config>
{
  "title": "流程分类"
}
</config>
<script>
import { dictTypeList, dictDataPageQuery, dictTypeDelFlagById, dictDataUpdateById, dictDataDelFlagById, systemnameSystemList } from './apis'
import AddDictTypeDialog from './components/AddDictTypeDialog.vue'
import AddDictDataDialog from './components/AddDictDataDialog.vue'
import { systemId } from '@/settings.js'
import { getDictServiceCode } from './context'
export default {
  name: 'list',
  components: {
    AddDictTypeDialog,
    AddDictDataDialog
  },
  data() {
    return {
      //===========字典类型===============
      dictTypeList: [],
      dictTypeRowButtons: [
        {
          name: '编辑',
          title: '编辑字典类型',
          icon: 'el-icon-edit',
          requireAuth: true,
          func: node => {
            this.$refs['add-dict-type-dialog'].show(node.data)
          }
        },
        {
          name: '删除',
          title: '删除字典类型',
          icon: 'el-icon-delete',
          requireAuth: true,
          func: node => {
            this._handleMessage(
              () => {
                dictTypeDelFlagById({ id: node.data.id }).then(res => {
                  this.$message.success('删除成功')
                  this.fetchDictTypeList()
                })
              },
              { type: 'error', msg: '是否确认删除?' }
            )
          }
        }
      ],
      currentDictType: null,
      dictTypeViewModels: [
        {
          id: 'name',
          label: '字典名称',
          prop: 'name'
        },
        {
          id: 'code',
          label: '字典编码',
          prop: 'code'
        }
      ],
      //===========分类===============
      query: {
        pageNum: 1,
        pageSize: 10
      },
      list: [],
      total: 0,

      columns: [
        {
          title: '排序',
          field: 'dictSort',
          width: 50
        },
        // 基础平台特殊处理 分类需要绑定系统
        // {
        //   title: '所属系统',
        //   field: 'sysId',
        //   width: 140,
        //   visible: getDictServiceCode() == null,
        //   cellRender: {
        //     name: 'tr-select',
        //     props: {
        //       labelKey: 'name',
        //       valueKey: 'id',
        //       optionsFunc: async () => {
        //         const res = await systemnameSystemList(null, true)
        //         return res?.result ?? []
        //       }
        //     }
        //   }
        // },
        { title: '分类名称', field: 'dictValue', width: 140 },
        { title: '分类编号', field: 'dictCode', width: 140 },
        // { title: '拓展项1', field: 'ext1', width: 120 },
        // { title: '拓展项2', field: 'ext2', width: 120 },
        // { title: '拓展项3', field: 'ext3', width: 120 },
        {
          title: '启用/禁用',
          field: 'enabled',
          width: 100,
          formatter: row => {
            return row.cellValue == 1 ? '启用' : '禁用'
          }
        },
        { title: '创建时间', field: 'createTime', minWidth: 160 },
        { title: '更新时间', field: 'updateTime', minWidth: 160 }
      ],
      rowButtons: [
        {
          name: '编辑',
          title: '编辑分类',
          icon: 'el-icon-edit-outline',
          requireAuth: true,
          func: ({ row }) => {
            this.$refs['add-dict-data-dialog'].show(row)
          }
        },
        {
          name: '启用',
          title: '启用分类',
          icon: 'el-icon-video-play',
          disabled: ({ row }) => row.enabled == 1,
          func: ({ row }) => {
            this._handleMessage(
              () => {
                const params = Object.assign({}, row, { enabled: 1 })
                dictDataUpdateById(params).then(res => {
                  this.$message.success('启用成功')
                  this.refreshDictData()
                })
              },
              { msg: '是否启用分类?' }
            )
          }
        },
        {
          name: '禁用',
          title: '禁用分类',
          icon: 'el-icon-video-pause',
          disabled: ({ row }) => row.enabled == 0,
          func: ({ row }) => {
            this._handleMessage(
              () => {
                const params = Object.assign({}, row, { enabled: 0 })
                dictDataUpdateById(params).then(res => {
                  this.$message.success('禁用成功')
                  this.refreshDictData()
                })
              },
              { msg: '是否禁用分类?' }
            )
          }
        },
        {
          name: '删除',
          title: '删除 ',
          icon: 'el-icon-delete',
          requireAuth: true,
          func: ({ row }) => {
            this._handleMessage(
              () => {
                dictDataDelFlagById({ id: row.id }).then(res => {
                  this.$message.success('删除成功')
                  this.refreshDictData()
                })
              },
              { type: 'error', msg: '是否确认删除?' }
            )
          }
        }
      ]
    }
  },
  created() {
    //this.fetchDictTypeList()'
    this.fetchDictDataPageQuery()
  },
  methods: {
    // 新增字典类型
    handleAddDictType() {
      this.$refs['add-dict-type-dialog'].show()
    },
    // 新增分类
    handleAddDictData() {
      this.$refs['add-dict-data-dialog'].show()
    },
    // 树节点点击事件
    handleDictTypeChange(data) {
      this.currentDictType = data
      this.query = { pageNum: 1, pageSize: 10 }
      this.fetchDictDataPageQuery()
    },
    handlePageChange(e) {
      this.query.pageNum = e
      this.fetchDictDataPageQuery()
    },
    handleSizeChange(e) {
      this.query.pageSize = e
      this.query.pageNum = 1
      this.fetchDictDataPageQuery()
    },
    refreshDictData(refresh = false) {
      if (refresh) {
        this.query = { pageNum: 1, pageSize: 10 }
      }
      this.fetchDictDataPageQuery()
    },
    // 获取字典类型列表
    async fetchDictTypeList(refresh = false) {
      const dictTypeResp = await dictTypeList()
      this.dictTypeList = dictTypeResp?.result ?? []
      if (!refresh && this.dictTypeList.length) {
        this.currentDictType = this.dictTypeList[0]
        this.$nextTick(() => {
          this.$refs['tr-tree'].setCurrentKey(this.dictTypeList[0].id)
        })
      }
    },
    // 获取对应类型的字典数据列表
    fetchDictDataPageQuery() {
      dictDataPageQuery({ ...this.query, dictTypeCode: 'category_type', sysId: systemId }).then(res => {
        this.list = res.result?.records ?? []
        this.total = res.result?.total ?? 0
      })
    }
  }
}
</script>

<style></style>
