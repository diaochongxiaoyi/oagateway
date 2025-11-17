<template>
  <div>
    <div class="top-title">
      <span class="span-title">我的通知</span>
    </div>
    <el-tabs v-model="activeName" class="paddinglr30" @tab-click="handleClick">
      <el-tab-pane label="全部" name="all"> </el-tab-pane>
      <el-tab-pane name="0">
        <template #label>
          未读
          <el-badge :value="noreadtotal" style="margin-left: 4px" />
        </template>
      </el-tab-pane>
      <el-tab-pane label="已读" name="1"></el-tab-pane>
    </el-tabs>
    <tr-search-form
      style="padding: 0"
      label-width="100px"
      :form-items="formItems"
      :data="query"
      :list-types="listTypes"
      @reset="_reset"
      @search="_doSearch"
    />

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
import listMixins from '@/mixins/list'
import { URL } from './constant'
import OpreateBtnList from '@/views/modules/innerEmail/opreate/opreateBtnList.vue'
const defautlQuery = {
  pageSize: 10,
  pageNum: 1,
  processInstanceTitle: '',
  processName: '',
  receiveTime: ''
}
export default {
  name: 'my-notice',
  components: { OpreateBtnList },
  mixins: [listMixins],
  data() {
    return {
      activeName: '0',
      formItems: [
        {
          label: '发起人',
          prop: 'processStartUserName'
        },
        {
          label: '流程标题',
          prop: 'processInstanceTitle'
        },
        {
          label: '流程模板名称',
          prop: 'processName'
        },
        {
          label: '接收时间',
          prop: 'receiveTime',
          type: 'daterange',
          begin: 'Start', // 配置开始时间的后缀，=> createTimeStart
          end: 'End',
          bind: {
            'value-format': 'yyyy-MM-dd'
          }
        },
        {
          label: '流程状态：',
          type: 'select',
          prop: 'processInstanceStates',
          listTypeName: 'processStateList',
          bind: {
            placeholder: '请选择流程状态',
            clearable: true,
            multiple: true
          }
        }
      ],

      list: [],
      noreadtotal: 0,
      total: 0,
      columns: [
        {
          label: '流程标题',
          prop: 'processInstanceTitle',
          minWidth: 200,
          align: 'center',
          render: (text, row) => {
            const _businessKey = this.$store.state.approvel.myStartMarkId
            return _businessKey === row.businessKey ? (
              <el-link style="color: #409EFF" onClick={() => this.handleStartProcess(row)}>
                {text}
              </el-link>
            ) : (
              <el-link onClick={() => this.handleStartProcess(row)}>{text}</el-link>
            )
          }
        },
        { label: '流程模板名称', prop: 'processName', align: 'center' },
        { label: '发起人', prop: 'processStartUserName', align: 'center' },
        { label: '流程状态', prop: 'processInstanceStateStr', align: 'center' },
        { label: '当前节点', prop: 'processCurrentNodeName', align: 'center' },
        { label: '当前处理人', prop: 'processCurrentApproveUserNames', align: 'center' },
        { label: '接收时间', prop: 'receiveTime', align: 'center' }
      ],
      rowButtons: [],
      listTypes: {
        processStateList: [
          { label: '审批中', value: 'pending' },
          { label: '已完成', value: 'finish' },
          { label: '废弃', value: 'cancel' }
        ]
      }
    }
  },
  mounted() {
    this._doSearch()
  },
  methods: {
    handleClick(e) {
      this.activeName = e.name
      this._doSearch()
    },
    _initQuery() {
      return {
        pageSize: 10,
        pageNum: 1,
        processInstanceTitle: '',
        processName: '',
        receiveTime: ''
      }
    },
    handleStartProcess(item) {
      this.$store.commit('setMyStartMarkId', item.businessKey)
      if (item.processType === '新闻类') {
        const path = '/newsCenter/myNews/view?id=' + item.businessKey + '&menu=myNews'
        this.$router.push(path)
        return
      }
      if (item.processType === '办公用品') {
        const path = '/officeSupplies/apply/apply/detail?type=view&id=' + item.businessKey
        this.$router.push(path)
        return
      }
      const path = URL.doneDetailURL.url
      this.$router.push({
        path,
        query: { processKey: item.processId, businessKey: item.businessKey }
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
    loadData() {
      const params = JSON.parse(JSON.stringify(this.query))
      params.readFlag = this.activeName === 'all' ? '' : this.activeName
      params.processInstanceStates = params.processInstanceStates ? params.processInstanceStates.toString() : ''
      if (params.receiveTime && Array.isArray(params.receiveTime)) {
        params.receiveTime = ''
      }
      this.$commonGet('workflow-instance', 'pageQueryNotice', params)
        .then(res => {
          this.list = res.result.records
          this.total = res.result.total
          if (this.activeName === '0') {
            this.noreadtotal = res.result.total
          }
        })
        .catch(console.log)
    },
    _reset() {
      this.query = Object.assign({}, defautlQuery)
      this.loadData()
    },
    _doSearch() {
      this.query.pageNum = 1
      this.loadData()
    }
  }
}
</script>
