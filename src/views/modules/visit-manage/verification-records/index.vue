<template>
  <div>
    <div class="top-title">
      <span style="padding-left: 30px">核验记录</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <el-button type="primary" class="top-button" @click="exportTable()">导出</el-button>

    <tr-table
      ref="table"
      class="all"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :total="tableOption.table.total"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
  </div>
</template>
<config>
  {
      "title": "核验记录",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
import { getOrganId } from '@/utils/index.js'
import { parseContentDispositionFileName, downloadFile } from '@jxcc/tr-utils'
export default {
  name: 'index',
  components: {
    CardTitle
  },
  data() {
    return {
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },

        columns: [
          {
            label: '核验时间',
            align: 'center',
            prop: 'checkTime'
            // minWidth: '100',
          },
          {
            label: '访客姓名',
            align: 'center',
            prop: 'visitUserName'
          },
          {
            label: '联系电话',
            align: 'center',
            prop: 'visitPhone'
          },
          {
            label: '受访人',
            align: 'center',
            prop: 'userName'
            // minWidth: '100'
          },
          {
            label: '受访单位',
            align: 'center',
            prop: 'unitName'
            // minWidth: '100',
          },
          {
            label: '来访事由',
            align: 'center',
            prop: 'visitCauseMatter'
          },
          {
            label: '核验人员',
            align: 'center',
            prop: 'checkUserName'
          },
          {
            label: '来访人数',
            align: 'center',
            prop: 'visitNumber'
          }
        ]
      },
      formOption: {
        formData: {
          pageNum: 1,
          pageSize: 10
        },
        formItems: [
          {
            label: '核验时间',
            prop: 'check',
            begin: 'TimeStart',
            end: 'TimeEnd',
            type: 'daterange',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              format: 'yyyy-MM-dd',
              valueFormat: 'yyyy-MM-dd'
            }
          },
          {
            label: '访客姓名',
            prop: 'visitUserName',
            type: 'input'
          },
          {
            label: '受访人',
            prop: 'userName',
            type: 'input'
          },
          {
            label: '核验人员',
            prop: 'checkUserName',
            type: 'input'
          }
        ]
      }
    }
  },
  mounted() {
    this.loadData()
  },

  methods: {
    exportTable() {
      const formData = this.formOption.formData
      delete formData.check
      this.$commonGet('visitManage', 'checkExport', formData, { responseType: 'blob' }).then(res => {
        const fileName = parseContentDispositionFileName(res.headers['content-disposition'], '申请记录.xlsx')
        downloadFile(res.data, fileName)
      })
    },
    //获取字典数据
    getDictName(type, value) {
      const temp = getDictionaryListFromType(type).filter(o => o.value === value)
      if (temp.length > 0) {
        return temp[0].label
      } else {
        return ''
      }
    },
    //加载数据
    loadData() {
      const formData = this.formOption.formData
      delete this.formOption.formData.check

      this.$commonGet('visitManage', 'checkPageQuery', formData)
        .then(res => {
          if (res.code === 200) {
            this.tableOption.table.data = res.result?.rows ?? []
            this.tableOption.table.total = res.result?.total ?? 0
          }
        })
        .catch(console.log)
    },

    //重置，搜索，分页
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.formOption.formData.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
      this.formOption.formData.pageSize = val
      this.loadData(true)
      this.countMaxHeight()
    },
    //表格大小变化触发表格最大高度变化
    countMaxHeight() {
      //nextick应是用于在加载数据后再重新计算高度？
      this.$nextTick(() => {
        // 顶部banner tab菜单 （mainContent padding上下各10） （content padding上16下20） 多余10px
        const commonHeight = 48 + 33 + 20 + 36 + 10 // 顶部banner tab菜单 mainContent padding content padding 多余10px
        this.tableOption.maxHeight =
          window.innerHeight - commonHeight - document.querySelector('.tr-search-form').getClientRects()[0].height - 38 - 72 - 42
      })
    }
  }
}
</script>

<style lang="scss" scoped></style>
