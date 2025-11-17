<template>
  <div class="table-page" style="padding: 0">
    <div class="top-title">
      <span class="span-title">我的已办</span>
    </div>
    <tr-search-form :data="query" :form-items="formItemList" @reset="_reset" @search="_doSearch" />
    <div class="gray-bar" />
    <div class="padding20">
      <tr-table
        ref="baseTable"
        table-name="onlyTempOpen_tradeSystem_doneListTable"
        :columns="tableColumn"
        :data="list"
        :total="total"
        show-pagination
        :page-size="query.pageSize"
        :page-num="query.pageNum"
        :row-buttons="rowButtons"
        :show-selection="false"
        @current-change="_pageChange"
        @size-change="_sizeChange"
        @handles="handlesFactory"
      />
    </div>
  </div>
</template>
<config>
{
"title": "已办列表"
}
</config>
<script>
import listMixins from '@/mixins/list'
import { systemNameListCache } from '@jxcc/tr-plugin-api'

export default {
  name: 'done-list',
  mixins: [listMixins],
  data() {
    return {
      flowStatusOptions: [],
      systemList: [],
      formItemList: [
        {
          label: '发起人',
          prop: 'startByName',
          type: 'input',
          placeholder: '请输入发起人'
        },
        {
          label: '流程标题',
          prop: 'title',
          type: 'input',
          placeholder: '请输入流程标题'
        },
        {
          label: '流程模板名称',
          prop: 'businessBillType',
          type: 'input',
          placeholder: '请输入'
        },
        {
          label: '接收时间',
          prop: 'createTime',
          type: 'daterange',
          bind: {
            valueFormat: 'yyyy-MM-dd'
          },
          placeholder: '请选择接收时间'
        }
      ],
      rowButtons: [
        {
          name: '查看',
          title: '查看',
          align: 'center',
          mfunction: 'handleView',
          func: (row, index, tableData) => {
            this.handleView(row)
          },
          requireAuth: false
        }
      ],
      tableColumn: [
        {
          label: '流程标题',
          prop: 'title',
          align: 'center',
          minWidth: 200,
          render: (text, row) => {
            const _id = this.$store.state.approvel.myDoneMarkId
            return _id === row.id ? (
              <el-link style="color: #409EFF" onClick={() => this.handleView(row)}>
                {text}
              </el-link>
            ) : (
              <el-link onClick={() => this.handleView(row)}>{text}</el-link>
            )
          }
        },
        {
          label: '流程编号',
          prop: 'businessBillCode',
          isTableFixed: false,
          isTableShow: true,
          align: 'center',
          minWidth: 150
        },
        {
          label: '流程模板名称',
          prop: 'businessBillType',
          isTableFixed: false,
          isTableShow: true,
          align: 'center',
          minWidth: 120
        },
        {
          label: '发起人',
          prop: 'startByName',
          isTableFixed: false,
          isTableShow: true,
          align: 'center',
          minWidth: 100
        },
        {
          label: '接收时间',
          prop: 'createTime',
          isTableFixed: false,
          isTableShow: true,
          align: 'center',
          minWidth: 150
        },
        {
          label: '流程状态',
          prop: 'flowStatus',
          isTableFixed: false,
          isTableShow: true,
          align: 'center',
          minWidth: 150,
          render: (text, row) => {
            // 在 flowStatusOptions 中查找对应的标签
            const option = this.flowStatusOptions.find(item => item.dictCode === row.flowStatus)
            return <span>{option ? option.dictValue : row.flowStatus}</span>
          }
        },
        {
          label: '当前节点',
          prop: 'currentTask',
          isTableFixed: false,
          isTableShow: true,
          align: 'center',
          minWidth: 150
        },
        {
          label: '当前处理人',
          prop: 'currentTaskUser',
          isTableFixed: false,
          isTableShow: true,
          align: 'center',
          minWidth: 150
        }
      ]
    }
  },
  async activated() {
    await this.fetchFlowStatusOptions()
  },
  async created() {
    await this.fetchFlowStatusOptions()
    await this.fetchAllSystemList()
  },
  methods: {
    async fetchFlowStatusOptions() {
      const res = await this.$commonGet('flowDict', 'getDictDataByType', { dictTypeCode: 'process_instance_state' })
      // 将结果转换为一个映射对象
      this.flowStatusOptions = res.result
    },
    _load(params) {
      return this.$commonGet('notice', 'doneDetail', params)
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10,
        sysId: '',
        uniqueBusinessIdFlag: true
      }
    },

    // 按钮触发事件
    handlesFactory(methodName, row) {
      this[methodName](row)
    },
    // handleView(item) {
    //   const targetSys = this.systemList.find(i => i.id === item.sysId)
    //   if (targetSys) {
    //     const pcEntry = targetSys.entry
    //     const path = `${pcEntry}${item.businessUrl}?${item.businessParams}`
    //     window.open(path)
    //     // this.$router.push(`${item.businessUrl}?${item.businessParams}`)
    //   } else {
    //     this.$message.warning('未找到当前系统，请联系管理员！')
    //   }
    // },
    handleView(item) {
      console.log('handleView = ', item)
      this.$store.commit('setMyDoneMarkId', item.id)
      const targetSys = this.systemList.find(i => Number(i.id) === Number(item.sysId))
      if (!targetSys) {
        this.$message.warning('未找到当前系统，请联系管理员！')
        return
      }

      if (targetSys.syscode === 'oaGateway') {
        if (item.businessUrl === '/workflow-instance/detail') {
          this.$router.push(`/workflow-instance/doneDetail?${item.businessParams}`)
        } else if (item.businessUrl.includes('/innerNotice')) {
          this.$router.push(item.businessUrl + (item.businessUrl.includes('?') ? '&' : '?') + 'id=' + item.businessId)
        } else {
          const separator = item.businessUrl.includes('?') ? '&' : '?'
          if (item.businessParams) this.$router.push(`${item.businessUrl}${separator}${item.businessParams}`)
          else this.$router.push(`${item.businessUrl}`)
        }
      } else {
        const pcEntry = targetSys.entry
        if (item.businessParams) {
          const path = `${pcEntry}${item.businessUrl}?${item.businessParams}`
          window.open(path)
        } else {
          const path = `${pcEntry}${item.businessUrl}`
          window.open(path)
        }
      }
    },
    /**
     * @description 获取所有在基础平台注册的系统
     */
    async fetchAllSystemList() {
      const resp = await systemNameListCache()
      if (resp && resp.result) {
        this.systemList = resp.result
      }
    }
  }
}
</script>
<style scoped lang="scss">
.page-warrp {
  height: 500px;
}
</style>
