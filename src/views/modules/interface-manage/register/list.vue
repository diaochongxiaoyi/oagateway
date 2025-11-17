<!--
 * @Descripttion: 统一接口平台 API注册
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-15 16:16:22
-->
<template>
  <div>
    <tr-search-form-next v-model="query" :models="formItems" @reset="_reset" @search="_doSearch" />
    <tr-table-pro
      :columns="columns"
      :data="list"
      :row-buttons="rowButtons"
      :top-buttons="topButtons"
      :page-size="query.pageSize"
      :page-num="query.pageNum"
      show-overflow
      pagination
      :total="total"
      @current-change="_pageChange"
      @size-change="_sizeChange"
    ></tr-table-pro>
  </div>
</template>
<config>
{
    "title": "API注册"
}
</config>
<script>
import { systemnameSystemList, apiList, apiDel } from '../apis'
import listMixins from '@jxcc/tr-ui-pc/src/mixins/list'
export default {
  name: 'list',
  mixins: [listMixins],
  data() {
    return {
      systemList: [],
      formItems: [
        {
          id: 'apiCode',
          label: 'API编码',
          prop: 'apiCode',
          component: 'tr-input',
          bind: {
            placeholder: 'API编码'
          }
        },
        {
          id: 'apiName',
          label: 'API名称',
          prop: 'apiName',
          component: 'tr-input',
          bind: {
            placeholder: 'API名称'
          }
        }
      ],
      columns: [
        { title: 'ID', minWidth: 80, field: 'id' },
        { title: 'API编码', minWidth: 80, field: 'apiCode' },
        { title: 'API名称', minWidth: 150, field: 'apiName' },
        { title: '请求类型', minWidth: 120, field: 'apiType' },
        { title: 'URL', minWidth: 120, field: 'apiUrl' },
        { title: '新生成URL', minWidth: 120, field: 'apiNewUrl' },
        { title: '内/外部', minWidth: 120, field: 'apiWay' },
        { title: '报文类型', minWidth: 120, field: 'bodyType' },
        { title: '创建人', minWidth: 120, field: 'createName' },
        { title: '创建时间', minWidth: 120, field: 'createTime' }
      ],
      topButtons: [
        // {
        //   name: '新建外部接口',
        //   title: '新建外部接口',
        //   type: 'primary',
        //   func: () => {
        //     this.$router.push({ path: '/interface-manage/register/add', query: { apiWay: 'external' } })
        //   }
        // },
        {
          name: '新建',
          title: '新建',
          type: 'primary',
          func: () => {
            this.$router.push({ path: '/interface-manage/register/add', query: { apiWay: 'internal' } })
          }
        }
      ],
      rowButtons: [
        {
          name: '查看',
          title: '查看用户信息',
          icon: 'el-icon-view',
          func: ({ row }) => {
            this.$router.push({ path: '/interface-manage/register/detail', query: { id: row.id } })
          }
        },
        {
          name: '编辑',
          title: '编辑用户信息',
          icon: 'el-icon-edit',
          func: ({ row }) => {
            this.$router.push({ path: '/interface-manage/register/add', query: { id: row.id } })
          }
        },
        {
          name: '删除',
          title: '删除用户',
          icon: 'el-icon-delete',
          func: ({ row }) => {
            this._handleMessage(
              () => {
                apiDel(row.id).then(res => {
                  this._reload()
                })
              },
              { msg: '是否确认删除?' }
            )
          }
        }
      ]
    }
  },
  methods: {
    _initQuery() {
      return {
        sysCode: this.query.sysCode,
        pageNum: 1,
        pageSize: 10
      }
    },
    async _beforeLoad() {
      this.query.sysCode = 'oaGateway'
    },
    _load(params) {
      return apiList(params)
    }
  }
}
</script>

<style lang="scss">
.interface-register {
}
</style>
