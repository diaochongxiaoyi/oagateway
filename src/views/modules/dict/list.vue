<template>
  <tr-page-layout>
    <template #left>
      <el-button type="primary" style="margin-bottom: 8px" @click="handleAddDictType">新建字典类型</el-button>
      <tr-tree
        ref="tr-tree"
        :data="dictTypeList"
        :row-buttons="dictTypeRowButtons"
        :props="{ children: 'children', label: 'name' }"
        @tree-node-click="handleTreeNodeClick"
      >
      </tr-tree>
    </template>

    <tr-collapse v-if="currentDictType" title="字典信息">
      <tr-form v-model="currentDictType" label-position="left" text-mode :models="dictTypeViewModels" />
    </tr-collapse>
    <tr-collapse v-if="currentDictType" title="字典项列表">
      <tr-table-pro
        :data="list"
        border
        :columns="columns"
        pagination
        :page-size="query.pageSize"
        :page-num="query.pageNum"
        :total="total"
        :row-buttons="rowButtons"
        @current-change="_pageChange"
        @size-change="_sizeChange"
      >
        <template #toolbar_buttons>
          <el-button type="primary" @click="handleAddDictData">新建字典项</el-button>
        </template></tr-table-pro
      >
    </tr-collapse>
    <!-- 新建/编辑字典类型 -->
    <el-dialog
      v-if="addDictTypeVisible"
      :title="title"
      :visible.sync="addDictTypeVisible"
      width="500px"
      @close="addDictTypeVisible = false"
    >
      <tr-form
        ref="dict-type-form"
        v-model="dictTypeForm"
        label-position="right"
        :columns="1"
        label-width="80px"
        :models="dictTypeFormModels"
      >
      </tr-form>
      <span slot="footer">
        <el-button @click="addDictTypeVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveDictType">确认</el-button>
      </span>
    </el-dialog>
    <!-- 新增/编辑字典数据 -->
    <el-dialog
      v-if="addDictDataVisible"
      :title="title"
      :visible.sync="addDictDataVisible"
      width="500px"
      @close="addDictDataVisible = false"
    >
      <tr-form
        ref="dict-data-form"
        v-model="dictDataForm"
        label-position="right"
        :columns="1"
        label-width="100px"
        :models="dictDataFormModels"
      />
      <span slot="footer">
        <el-button @click="addDictDataVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveDictData">确认</el-button>
      </span>
    </el-dialog>
  </tr-page-layout>
</template>
<config>
{
  "title": "数据字典"
}
</config>
<script>
import listMixins from '@/mixins/list'
import {
  dictTypeList,
  dictDataPageQuery,
  dictTypeSave,
  dictTypeUpdateById,
  dictTypeDelFlagById,
  dictDataSave,
  dictDataUpdateById,
  dictDataDelFlagById
} from './apis'
export default {
  name: 'list',
  mixins: [listMixins],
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
            this.title = '编辑字典类型'
            this.dictTypeForm = Object.assign({}, node.data)
            this.addDictTypeVisible = true
            this.dictTypeFormModels[1].disabled = true
          }
        }
        // {
        //   name: '删除',
        //   title: '删除字典类型',
        //   icon: 'el-icon-delete',
        //   requireAuth: true,
        //   func: node => {
        //     this._handleMessage(
        //       () => {
        //         dictTypeDelFlagById({ id: node.data.id }).then(res => {
        //           this.$message.success('删除成功')
        //           this.loadDictTypeList()
        //         })
        //       },
        //       { type: 'error', msg: '是否确认删除?' }
        //     )
        //   }
        // }
      ],
      currentDictType: null,
      addDictTypeVisible: false,
      dictTypeForm: {},
      dictTypeFormModels: [
        {
          id: 'name',
          label: '字典名称',
          prop: 'name',
          required: true,
          component: 'tr-input',
          bind: {
            placeholder: '字典名称'
          }
        },
        {
          id: 'code',
          label: '字典编码',
          prop: 'code',
          required: true,
          component: 'tr-input',
          bind: {
            placeholder: '字典编码'
          }
        }
      ],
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
      //===========字典项===============
      addDictDataVisible: false,
      dictDataForm: {},
      dictDataFormModels: [
        {
          id: 'dictValue',
          label: '字典项名称',
          prop: 'dictValue',
          required: true,
          component: 'tr-input',
          bind: {
            placeholder: '字典项名称'
          }
        },
        {
          id: 'dictCode',
          label: '字典项编号',
          prop: 'dictCode',
          required: true,
          component: 'tr-input',
          bind: {
            placeholder: '字典项编号'
          }
        },
        {
          id: 'enabled',
          label: '启用/禁用',
          required: true,
          prop: 'enabled',
          component: 'tr-switch',
          bind: {
            activeValue: 1,
            inactiveValue: 0
          }
        },
        {
          id: 'dictSort',
          label: '排序',
          prop: 'dictSort',
          component: 'tr-number-input',
          bind: {
            placeholder: '排序'
          }
        },
        {
          id: 'ext1',
          label: '拓展项1',
          prop: 'ext1',
          component: 'tr-input',
          bind: {
            placeholder: '拓展项1'
          }
        },
        {
          id: 'ext2',
          label: '拓展项2',
          prop: 'ext2',
          component: 'tr-input',
          bind: {
            placeholder: '拓展项2'
          }
        },
        {
          id: 'ext3',
          label: '拓展项3',
          prop: 'ext3',
          component: 'tr-input',
          bind: {
            placeholder: '拓展项3'
          }
        },
        {
          id: 'ext4',
          label: '拓展项4',
          prop: 'ext4',
          component: 'tr-input',
          bind: {
            placeholder: '拓展项4'
          }
        },
        {
          id: 'ext5',
          label: '拓展项5',
          prop: 'ext5',
          component: 'tr-input',
          bind: {
            placeholder: '拓展项5'
          }
        }
      ],
      columns: [
        {
          title: '排序',
          field: 'dictSort',
          width: 50
        },
        { title: '字典项名称', field: 'dictValue', width: 140 },
        { title: '字典项编号', field: 'dictCode', width: 140 },
        { title: '拓展项1', field: 'ext1', width: 120 },
        { title: '拓展项2', field: 'ext2', width: 120 },
        { title: '拓展项3', field: 'ext3', width: 120 },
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
          title: '编辑字典',
          icon: 'el-icon-edit-outline',
          requireAuth: true,
          func: ({ row }) => {
            this.title = '编辑字典'
            this.dictDataForm = Object.assign({}, row)
            this.addDictDataVisible = true
            this.dictDataFormModels[1].disabled = true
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
  methods: {
    // 树节点点击事件
    handleTreeNodeClick(data) {
      this.currentDictType = data
      this._reset()
    },
    // 获取字典类型列表
    async loadDictTypeList(refresh = false) {
      const dictTypeResp = await dictTypeList()
      this.dictTypeList = dictTypeResp?.result ?? []
      if (!refresh && this.dictTypeList.length) {
        this.currentDictType = this.dictTypeList[0]
        this.$nextTick(() => {
          this.$refs['tr-tree'].setCurrentKey(this.dictTypeList[0].id)
        })
      }
    },
    async _beforeLoad() {
      await this.loadDictTypeList()
    },
    _load(params) {
      return dictDataPageQuery({ ...params, dictTypeCode: this.currentDictType.code })
    },
    // 初始化查询条件
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10
      }
    },
    // 新增字典类型
    handleAddDictType() {
      this.title = '新建字典类型'
      this.dictTypeForm = {}
      this.addDictTypeVisible = true
      this.dictTypeFormModels[1].disabled = false
    },
    // 字典类型新增/修改
    async handleSaveDictType() {
      const validate = await this.$refs['dict-type-form'].validate()
      if (validate) {
        if (this.dictTypeForm.id) {
          await dictTypeUpdateById({ ...this.dictTypeForm })
        } else {
          await dictTypeSave({ ...this.dictTypeForm })
        }
        this.$message.success('操作成功！')
        this.addDictTypeVisible = false
        this.loadDictTypeList(true)
      }
    },
    // 新增字典项
    handleAddDictData() {
      this.title = '新建字典'
      this.dictDataForm = {
        // 默认启用
        enabled: 1
      }
      this.addDictDataVisible = true
      this.dictDataFormModels[1].disabled = false
    },
    // 字典项新增/修改
    async handleSaveDictData() {
      const validate = await this.$refs['dict-data-form'].validate()
      if (validate) {
        if (this.dictDataForm.id) {
          await dictDataUpdateById({ ...this.dictDataForm })
        } else {
          await dictDataSave({ ...this.dictDataForm, dictTypeCode: this.currentDictType.code, dictTypeId: this.currentDictType.id })
        }
        this.$message.success('操作成功！')
        this.addDictDataVisible = false
        this._reload()
      }
    }
  }
}
</script>

<style></style>
