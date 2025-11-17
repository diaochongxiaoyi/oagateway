<!--
 * @Author: yuanhairong yuanhairong@jxcc.com
 * @Date: 2024-09-03 16:20:45
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2025-06-03 15:06:31
 * @FilePath: /pcp-front-test-master/src/views/modules/partySupervise/front-index.vue
 * @Description:
 *
 * Copyright (c) 2024 by yuanhairong@jxcc.com, All Rights Reserved.
 * @Descripttion:
 * @Version: 1.0
-->
<template>
  <div class="front-page">
    <div class="top-title">
      <span class="span-title">督查督办统计</span>
    </div>
    <tr-search-form
      :form-items="searchFormItemList"
      :list-types="listTypes"
      :data="query"
      @handleChangeEvent="handleChangeEvent"
      @reset="_reset"
      @search="_doSearch"
    >
      <template slot="tree">
        {{ currBussName }}
      </template>
    </tr-search-form>
    <el-row>
      <el-col :span="8">
        <div id="itemNum" class="echart-col"></div>
      </el-col>
      <el-col :span="8"> <div id="department" class="echart-col"></div> </el-col>
      <el-col :span="8">
        <div id="finishRate" class="echart-col"></div>
      </el-col>
    </el-row>
    <div class="table-block">
      <div v-for="(group, index) in groupList" :key="index" class="table-view">
        <card-title :title="`${group.orgName} —— 完成率: ${group.finishRate}`" />
        <tr-table
          ref="tr-table"
          class="paddinglr20"
          :data="group.itemDetailList"
          :table="tableOption.table"
          :columns="tableOption.columns"
          :row-buttons="tableOption.rowButtons"
          :cell-style="columnStyle"
        >
        </tr-table>
      </div>
    </div>
    <!-- 分页 -->
    <el-pagination
      v-show="total > 0"
      :current-page="query.pageNum"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="query.pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
    />
  </div>
</template>
<config>
{
"title": "督办事项清单"
}
</config>
<script>
import DepartmentTree from '@/components/PartyBuilding/DepartmentTree'
import listMixins from '@/mixins/list'
import * as echarts from 'echarts'
import echartOption from './mixin/charts'
import CardTitle from './view/CardTitle.vue'
import TrExtendComp from '@/components/TrExtendComp'
import { getDictionaryListFromType } from '@/utils'
import { mapGetters } from 'vuex'
import { userBussOrganName } from '@jxcc/tr-plugin-api'
export default {
  name: 'front-index',
  components: { DepartmentTree, CardTitle },
  mixins: [listMixins, echartOption],
  computed: {
    ...mapGetters(['currentBussOrganId'])
  },
  watch: {
    currentBussOrganId: {
      handler(newValue, oldValue) {
        // 业务实体id名称转换
        userBussOrganName(newValue).then(res => {
          this.currBussName = res.result[0].orgname
        })
      },
      immediate: true
    }
  },
  data() {
    return {
      listTypes: {
        statusTypeList: getDictionaryListFromType('sxzt')
      },
      // 查询条件
      searchFormItemList: [
        {
          label: `当前组织机构`,
          slotName: 'tree'
        },
        {
          label: `年度`,
          prop: `year`,
          type: 'year',
          bind: {
            valueFormat: 'yyyy',
            pickerOptions: []
          }
        },
        {
          label: `事项名称`,
          prop: `itemName`,
          type: 'input'
        },
        {
          label: `状态`,
          prop: `status`,
          type: 'select',
          labelKey: 'label',
          valueKey: 'value',
          listTypeName: 'statusTypeList'
        },
        {
          label: '责任人',
          prop: 'responsibleUserName'
        },
        {
          label: `实际开始时间`,
          prop: `1`,
          type: 'daterange',
          begin: 'startActualStartDate',
          end: 'endActualStartDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        },
        {
          label: `预计开始时间`,
          prop: `2`,
          type: 'daterange',
          begin: 'startStartDate',
          end: 'endStartDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        },
        {
          label: `完成时间`,
          prop: `3`,
          type: 'daterange',
          begin: 'startEndDate',
          end: 'endEndDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        },
        {
          label: `结项时间`,
          prop: `4`,
          type: 'daterange',
          begin: 'startProjectEndDate',
          end: 'endProjectEndDate',
          bind: {
            valueFormat: 'yyyy-MM-dd',
            pickerOptions: []
          }
        }
      ],
      groupList: [],
      tableOption: {
        table: {
          firstColumn: {
            type: 'index',
            width: '80',
            label: '序号',
            fixed: true
          },
          disabledAutoLoad: true
        },
        rowId: [],
        rowButtons: [
          {
            name: '查看',
            title: '查看',
            resCode: 'party-duty-add',
            func: (row, index, tableData) => {
              const obj = {
                path: '/partySupervise/view/index',
                query: {
                  id: row.itemId,
                  showUpper: true,
                  showUpperButton: true
                }
              }
              this.$router.push(obj)
            }
          }
        ],
        columns: [
          { label: `事项名称`, minWidth: 200, prop: `itemName` },
          { label: `状态`, minWidth: 200, prop: `statusName` },
          { label: `协作部门`, minWidth: 150, prop: `collaboratingOrgName` },
          { label: `责任人`, minWidth: 150, prop: `responsiblePersonName` },
          { label: `预计开始时间`, minWidth: 150, prop: `startDate` },
          { label: `实际开始时间`, minWidth: 180, prop: `actualStartDate` },
          { label: `完成时间`, minWidth: 150, prop: `endDate` },
          { label: `结项时间`, minWidth: 150, prop: `projectEndDate` }
        ]
      },
      depTimer: null,
      rateTimer: null
    }
  },
  created() {},
  mounted() {},
  // 最后在beforeDestroy()生命周期内清除定时器：
  beforeDestroy() {
    clearInterval(this.depTimer)
    this.depTimer = null
    clearInterval(this.rateTimer)
    this.rateTimer = null
  },
  methods: {
    columnStyle({ row, column, rowIndex, columnIndex }) {
      if (columnIndex == 1) {
        return 'background:#ffffff'
      }
    },
    partNodeChange(nodeData) {
      this.query.orgId = nodeData.orgId
      this.query.orgName = nodeData.orgName
      this.query.orgCode = nodeData.orgCode

      this.loadChart()

      this.loadData()
    },
    _initQuery() {
      return {
        pageNum: 1,
        pageSize: 10,
        orgId: this.$store.state.user.buss_organ_id
      }
    },
    loadChart() {
      const params = {}
      Object.keys(this.query).map(key => {
        const reg = /\d/
        const nkey = reg.test(key) ? key.substring(1, key.length) : key
        params[nkey] = this.query[key]
      })
      params.orgId = this.$refs?.partyTree?.ztreeOrgId
      this.$commonGet('partySupervise', 'getInventoryStatistic', { ...params }).then(res => {
        if (res.success) {
          console.log(res)
          const result = res.result
          // 事项数量
          const itemOption = this.itemPie({ total: result.itemTotal, yearNum: result.yearItemTotal, dynamicNum: result.dynamicItemTotal })
          const itemNumDom = echarts.init(document.getElementById('itemNum'))
          itemNumDom.setOption(itemOption)

          // 责任部门
          const departmentOption = this.departmentBar(result.orgItemList)
          const departmentDom = echarts.init(document.getElementById('department'))
          departmentDom.setOption(departmentOption)
          // const xAxis = result.orgItemList.map(item => item.orgName)
          // // 使用定时器
          // this.depTimer = setInterval(() => {
          //   const item1 = xAxis.shift()
          //   xAxis.push(item1)
          //   departmentDom.setOption({
          //     xAxis: {
          //       type: 'category',
          //       data: xAxis
          //     }
          //   })
          // }, 2000)

          // 总完成率
          const finishRateOption = this.finishRateBar(
            result.itemFinishList.map(d => {
              return { ...d, value: d.itemFinishTotal }
            }),
            result.itemFinishList.map(d => d.statusName)
          )
          const finishRateDom = echarts.init(document.getElementById('finishRate'))
          finishRateDom.setOption(finishRateOption)
        }
      })
    },
    loadData() {
      const params = {}
      Object.keys(this.query).map(key => {
        const reg = /\d/
        const nkey = reg.test(key) ? key.substring(1, key.length) : key
        params[nkey] = this.query[key]
      })
      params.orgId = this.$refs?.partyTree?.ztreeOrgId
      this.$commonGet('partySupervise', 'getOrgStatisticList', { ...params }).then(res => {
        if (res.success) {
          console.log(res)
          this.groupList = res.result.records || []
          this.total = res.result.total
        }
      })

      this.loadChart()
    },
    handleChangeEvent() {}
  }
}
</script>
<style lang="scss">
.front-page {
  .el-col {
    display: flex;
    justify-content: center;
  }
}
</style>
<style lang="scss" scoped>
.front-page {
  .echart-col {
    width: 80%;
    height: 200px;
  }

  .table-block {
    .table-view {
      margin-bottom: 16px;
    }
  }
}
</style>
