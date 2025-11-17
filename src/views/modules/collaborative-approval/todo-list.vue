<template>
  <div class="table-page" style="padding: 0">
    <div class="top-title">
      <span class="span-title">我的待办</span>
    </div>
    <tr-search-form :data="query" :form-items="formItemList" @reset="_reset" @search="_doSearch" />
    <!-- <div class="gray-bar" /> -->
    <div>
      <tr-table
        ref="baseTable"
        class="paddinglr20"
        table-name="onlyTempOpen_tradeSystem_doneListTable"
        :columns="tableColumn"
        :data="list"
        :total="total"
        show-pagination
        :page-size="query.pageSize"
        :page-num="query.pageNum"
        :row-buttons="rowButtons"
        v-bind="gridOptions"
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
"title": "待办列表"
}
</config>
<script>
import listMixins from '@/mixins/list'
import { URL } from './constant'
import { systemNameListCache } from '@jxcc/tr-plugin-api'
export default {
  name: 'todo-list',
  mixins: [listMixins],
  data() {
    return {
      gridOptions: {
        rowStyle({ row }) {
          if (!row.isRead) {
            return {
              fontWeight: '800 !important'
            }
          }
        }
      },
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
          placeholder: '请输入流程模板名称'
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
          name: '审批',
          title: '审批',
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
            const _businessId = this.$store.state.approvel.myTodoMarkId
            if (row.isRead == 1) {
              return _businessId === row.businessId ? (
                <el-link style="color: #409EFF;" onClick={() => this.handleView(row)}>
                  {text}
                </el-link>
              ) : (
                <el-link onClick={() => this.handleView(row)}>{text}</el-link>
              )
            } else {
              return _businessId === row.businessId ? (
                <el-link style="color: #409EFF;font-weight: 800;" onClick={() => this.handleView(row)}>
                  {text}
                </el-link>
              ) : (
                <el-link style="font-weight: 800;" onClick={() => this.handleView(row)}>
                  {text}
                </el-link>
              )
            }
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
          minWidth: 120,
          dictType: 'todo_business_type'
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
          label: '当前节点',
          prop: 'currentTask',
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
        }
      ],
      systemList: []
    }
  },
  created() {
    this.fetchAllSystemList()
  },
  methods: {
    _load(params) {
      return this.$commonGet('notice', 'todoDetail', params)
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10,
        sysId: ''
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
    },

    // 按钮触发事件
    handlesFactory(methodName, row) {
      this[methodName](row)
    },
    handleView(item) {
      this.$store.commit('setMyTodoMarkId', item.businessId)
      console.log('handleView = ', item)
      const targetSys = this.systemList.find(i => Number(i.id) === Number(item.sysId))
      if (!targetSys) {
        this.$message.warning('未找到当前系统，请联系管理员！')
        return
      }

      if (targetSys.syscode === 'oaGateway') {
        if (item.businessParams) {
          this.$router.push(`${item.businessUrl}?${item.businessParams}`)
        } else if (item.businessUrl.includes('/innerNotice')) {
          this.$router.push(item.businessUrl + (item.businessUrl.includes('?') ? '&' : '?') + 'id=' + item.businessId)
        } else this.$router.push(`${item.businessUrl}`)
      } else {
        const pcEntry = targetSys.entry
        if (item.businessParams) {
          const separator = item.businessUrl.includes('?') ? '&' : '?'
          const path = `${pcEntry}${item.businessUrl}${separator}${item.businessParams}`
          window.open(path)
        } else {
          const path = `${pcEntry}${item.businessUrl}`
          window.open(path)
        }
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
