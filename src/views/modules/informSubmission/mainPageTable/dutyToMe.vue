<template>
  <div class="mainBox">
    <tr-search-form
      ref="searchForm"
      label-width="120px"
      :form-items="formOption.formItems"
      :list-types="formOption.listTypes"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <tr-table
      class="trtable"
      table-name="TTableDemo"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :row-buttons="tableOption.rowButtons"
      :top-buttons="tableOption.topButtons"
      :columns="tableOption.columns"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      :total="tableOption.table.total"
      show-pagination
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
    <tome-transf ref="transf" title="人员选择" multiple @selectData="translate"></tome-transf>
  </div>
</template>

<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
import TomeTransf from '../mainPageTable/tomeTransf.vue'
export default {
  name: 'duty-to-me',
  components: {
    CardTitle,
    TomeTransf
  },
  data() {
    return {
      stateList: getDictionaryListFromType('filing_state'),
      dutyDictList: getDictionaryListFromType('filing_holiday'),
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        rowButtons: [
          {
            name: '查看', // 按钮名称
            title: '查看', // 按钮提示
            type: 'primary', // 按钮类型
            func: (row, index, tableData) => {
              console.log(row, 111)
              this.$emit('linkToDuty', row)
            }
          }
        ],
        // 顶部操作按钮
        topButtons: [
          {
            name: '转发',
            title: '转发',
            func: () => {
              this.$refs.transf.clickSelect()
            }
          }
        ],
        columns: [
          {
            label: '填报时间',
            minWidth: 80,
            align: 'center',
            prop: 'createTime'
          },
          {
            label: '节日',
            align: 'center',
            minWidth: 100,
            prop: 'holiday',
            value: data => {
              const val = this.dutyDictList.find(i => i.value == data.holiday)
              if (val) return val.label
              else return '-'
            }
          },
          {
            label: '单位',
            align: 'center',
            minWidth: 100,
            prop: 'unitName'
          },
          {
            label: '报送对象',
            align: 'center',
            minWidth: 200,
            prop: 'receiver'
          },
          {
            label: '填报人',
            align: 'center',
            prop: 'createByName'
          },
          {
            label: '记录状态',
            align: 'center',
            prop: 'state',
            value: data => {
              const val = this.stateList.find(i => i.value == data.state)
              if (val) return val.label
              else return '-'
            }
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '填报时间段',
            prop: 'sendTime',
            type: 'daterange',
            // begin: 'StartDate',
            // end: 'EndDate',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          },
          {
            label: '节日',
            prop: 'holiday',
            type: 'select',
            listTypeName: 'festivalList',
            labelKey: 'label',
            valueKey: 'value'
          }
        ],
        // 相关列表
        listTypes: {
          festivalList: getDictionaryListFromType('filing_holiday')
        }
      }
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    loadData() {
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        holiday: this.formOption.formData.holiday
      }
      if (this.formOption.formData.sendTime) {
        params.startTime = this.formOption.formData.sendTime[0]
        params.endTime = this.formOption.formData.sendTime[1]
      }
      this.$commonGet('informSubmission', 'receivedDutyPageQuery', params).then(res => {
        if (res.code === 200) {
          this.tableOption.table.data = res?.result?.rows ?? []
          this.tableOption.table.total = res?.result?.total ?? 0
        }
      })
    },
    translate(val) {
      if (val && Array.isArray(val) && val.length > 0) {
        const receiverUsers = val.map(i => {
          return { userId: i.id, userName: i.name }
        })
        this.$commonPost('informSubmission', 'dutyReceiveRelay', { receiverUsers: receiverUsers }).then(res => {
          if (res.code === 200) {
            console.log(res)
            this.$message.success('转发成功')
            this.loadData()
          }
        })
      }
    },
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData()
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    handleSizeChange(val) {
      this.tableOption.table.pageSize = val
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

<style lang="scss" scoped>
.mainBox {
  border-radius: 10px;
  background-color: #ffffff;
  width: 100%;
  .title {
    width: 100%;
    line-height: 36px;
    background: #ffffff;
    display: flex;
    align-items: center;
    margin: 18px auto;
    font-size: 16px;
    font-weight: 500;
    border-left: solid 4px #409eff;
    padding-left: 14px;
    box-sizing: border-box;
    justify-content: space-between;
  }
  .trtable {
    width: 100%;
  }
}
</style>
