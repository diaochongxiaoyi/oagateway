<template>
  <div>
    <div class="top-title">
      <span class="span-title">我的发起</span>
    </div>
    <div>
      <tr-search-form
        label-width="100px"
        :form-items="activeName === 'all' ? formItems : formItems2"
        :data="query"
        :list-types="listTypes"
        @reset="_reset"
        @search="_doSearch"
      />
      <el-tabs v-model="activeName" class="paddinglr30" @tab-click="handleClick">
        <el-tab-pane label="全部" name="all"> </el-tab-pane>
        <el-tab-pane label="审批中" name="pending"></el-tab-pane>
        <el-tab-pane label="已完成" name="finish"></el-tab-pane>
        <el-tab-pane label="废弃" name="cancel"></el-tab-pane>
        <tr-table
          ref="tr-table"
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
      </el-tabs>
    </div>
  </div>
</template>

<script>
import listMixins from '@/mixins/list'
import { URL } from './constant'
import OpreateBtnList from '@/views/modules/innerEmail/opreate/opreateBtnList.vue'
const defautlQuery = {
  pageSize: 10,
  pageNum: 1,
  selectOwner: true,
  processInstanceTitle: '',
  processName: '',
  processStartTime: '',
  processInstanceStateStr: []
}
export default {
  name: 'my-start',
  components: { OpreateBtnList },
  mixins: [listMixins],
  data() {
    return {
      activeName: 'all',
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
          label: '发起时间',
          prop: 'processStartTime',
          type: 'daterange',
          begin: 'Begin', // 配置开始时间的后缀，=> createTimeStart
          end: 'End',
          bind: {
            'value-format': 'yyyy-MM-dd'
          }
        },
        {
          label: '流程状态：',
          type: 'select',
          prop: 'processInstanceState',
          listTypeName: 'processStateList',
          bind: {
            placeholder: '请选择流程状态',
            clearable: true,
            multiple: true
          }
        }
      ],
      formItems2: [
        {
          label: '流程标题',
          prop: 'processInstanceTitle'
        },
        {
          label: '流程模板名称',
          prop: 'processName'
        },
        {
          label: '发起时间',
          prop: 'processStartTime',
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
        { label: '流程状态', prop: 'processInstanceStateStr', align: 'center' },
        { label: '当前节点', prop: 'processCurrentNodeName', align: 'center' },
        { label: '当前处理人', prop: 'processCurrentApproveUserNames', align: 'center' },
        { label: '发起时间', prop: 'processStartTime', align: 'center' }
      ],
      rowButtons: [],
      listTypes: {
        processStateList: [
          { label: '全部', value: '' },
          { label: '审批中', value: 'pending' },
          { label: '已完成', value: 'finish' },
          { label: '废弃', value: 'cancel' }
        ]
      }
    }
  },
  methods: {
    handleClick(e) {
      this.activeName = e.name
      this.query.processInstanceState = e.name === 'all' ? '' : e.name
      if (e.name === 'all') {
        delete this.query.processInstanceState
      }
      this._doSearch()
    },
    _initQuery() {
      return {
        pageSize: 10,
        pageNum: 1,
        selectOwner: true,
        processInstanceTitle: '',
        processInstanceState: this.activeName === 'all' ? null : this.activeName,
        processName: '',
        sysId: this.$store.state.user.systemId,
        processStartTime: ''
      }
    },
    handleStartProcess(item) {
      this.$store.commit('setMyStartMarkId', item.businessKey)
      if (item.processType === '新闻类') {
        const path = '/newsCenter/myNews/view?id=' + item.businessKey + '&menu=myNews'
        this.$router.push(path)
        return
      }
      if (item.processType === '车辆管理') {
        const path = '/vehicleManagement/vehicleApply/view?id=' + item.businessKey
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
        query: { processKey: item.processId, businessKey: item.businessKey, type: 'start' }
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
      const params = this.query
      if (Array.isArray(params.processInstanceState) && params.processInstanceState.length > 0) {
        params.processInstanceState = params.processInstanceState.join(',')
      }

      if (params.processStartTime && Array.isArray(params.processStartTime)) {
        params.processStartTime = ''
      }
      this.$commonGet('workflow-instance', 'getPageAll', params)
        .then(res => {
          this.list = res.result.records
          this.total = res.result.total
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
