<template>
  <div>
    <div class="top-title">
      <span class="span-title">我的草稿</span>
    </div>
    <tr-search-form label-width="100px" :form-items="formItems" :data="query" @reset="_reset" @search="_doSearch" />
    <tr-table
      ref="tr-table"
      class="paddinglr30"
      :columns="columns"
      :data="list"
      :page-size="query.pageSize"
      :page-num="query.pageNum"
      :row-buttons="rowButtons"
      show-pagination
      :total="total"
      key-field=""
      :table="{
        firstColumn: {
          width: '50',
          fixed: true
        }
      }"
      @current-change="_pageChange"
      @size-change="_sizeChange"
    ></tr-table>
  </div>
</template>

<script>
const defautlQuery = {
  pageSize: 10,
  pageNum: 1,
  processInstanceState: 'new',
  selectOwner: true,
  processInstanceTitle: '',
  processName: '',
  processCreateTime: ''
}
import listMixins from '@/mixins/list'

export default {
  name: 'my-draft',
  mixins: [listMixins],
  data() {
    return {
      query: Object.assign({}, defautlQuery),
      formItems: [
        {
          label: '流程标题',
          prop: 'processInstanceTitle'
        },
        {
          label: '流程模板名称',
          prop: 'processName'
        },
        {
          label: '创建时间',
          prop: 'processCreateTime',
          type: 'daterange',
          begin: 'Begin', // 配置开始时间的后缀，=> createTimeStart
          end: 'End',
          bind: {
            'value-format': 'yyyy-MM-dd'
          }
        }
      ],
      list: [],
      total: 0,
      columns: [
        {
          label: '流程标题',
          prop: 'processInstanceTitle',
          align: 'center',
          render: (text, row) => {
            return (
              <el-link type="primary" onClick={() => this.handleStartProcess(row)}>
                {text}
              </el-link>
            )
          }
        },
        { label: '流程模板名称', prop: 'processName', align: 'center' },
        { label: '流程分类', prop: 'processType', align: 'center' },
        { label: '创建时间', prop: 'createTime', align: 'center' }
      ],
      rowButtons: [
        {
          title: '删除',
          name: '删除',
          func: row => this._handleMessage(() => this.doDelById(row), { msg: '删除后将无法恢复, 是否继续?' })
        }
      ]
    }
  },
  mounted() {
    this.loadData()
  },
  activated() {
    console.log('my-draft activated')
    this.loadData()
  },
  methods: {
    _load(params) {
      const queryParams = JSON.parse(JSON.stringify(params))
      if (queryParams.processCreateTime && Array.isArray(queryParams.processCreateTime)) {
        queryParams.processCreateTime = ''
      }
      return this.$commonGet('workflow-instance', 'pageMine', queryParams)
    },
    _initQuery() {
      return Object.assign({}, defautlQuery)
    },
    async handleStartProcess(row) {
      const newId = await this.fetchProcessInstanceNewId(row)
      if (!newId) {
        this.$message.error('获取流程实例最新id失败!')
        return
      }
      this.$router.push({
        path: '/collaborative-approval/start-workflow',
        query: {
          id: newId,
          businessKey: row.businessKey,
          exampleId: row.id,
          comeFrom: 'myDraft'
        }
      })
    },
    /**
     * @description: 获取流程实例的最新id
     * */
    async fetchProcessInstanceNewId(val) {
      const param = {
        processId: val.processId,
        processVersion: val.processVersion
      }
      const resp = await this.$commonGet('workflow', 'getByProcessIdAndVersion', param).catch(console.log)
      if (resp && resp.result) {
        return resp.result.id
      }
    },
    async doDelById({ id }) {
      if (!id) {
        this.$message.warning('未传入id')
        return
      }
      const resp = await this.$commonDelete('workflow-instance', 'delById', { id }).catch(console.log)
      if (resp && resp.code === 200) {
        this.loadData()
        this.$message.success('删除成功！')
      }
    }
  }
}
</script>
