<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">草稿箱</span>
    </div>
    <tr-search-form
      ref="searchForm"
      label-width="80px"
      :form-items="formOption.formItems"
      :list-types="formOption.listTypes"
      :data="formOption.formData"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <div style="padding: 0 30px">
      <opreate-btn-list :btn-data="btnData" :btn-id="btnId" @delete="delDraft"></opreate-btn-list>
    </div>
    <!-- <el-button v-for="item in btnData" :key="item.btnName" @click="oprate(item.btnCode)">{{ item.btnName }}</el-button> -->
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="tableOption.columns"
      :row-buttons="tableOption.rowButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :total="tableOption.table.total"
      :is-show-select="true"
      :selection-length="selectionList.length"
      @selection-change="handleSelectionChange"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
      <template #sendTitle="{ scope: scope }">
        <div class="item-title" @click="toDetail(scope.row)">
          <span>{{ scope.row.title }} </span><span style="color: blue"></span>
        </div>
      </template>
    </tr-table>
  </div>
</template>
<script>
import OpreateBtnList from '../opreate/opreateBtnList.vue'
export default {
  name: 'draft-box',
  components: {
    OpreateBtnList
  },
  data() {
    return {
      fileList: [],
      selectionList: [],
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          // 第一列
          firstColumn: {
            keyField: 'id',
            type: 'selection', // type 类型 index radio selection
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10
        },
        rowButtons: [
          {
            title: '编辑',
            name: '编辑',
            func: row => this.doEait(row)
          },
          {
            title: '删除',
            name: '删除',
            func: row => this._handleMessage(() => this.delDraft(row, 'single'), { msg: '删除后将无法恢复, 是否继续?' })
          }
        ],
        columns: [
          {
            label: '标题',
            minWidth: 300,
            align: 'center',
            prop: 'title',
            slotName: 'sendTitle'
          },
          {
            label: '创建时间',
            align: 'center',
            minWidth: 80,
            prop: 'createTime'
          },
          {
            label: '定时发布',
            align: 'center',
            minWidth: 80,
            prop: 'scheduleFlag',
            render: (column, row, index) => {
              return <div>{row.scheduleFlag ? '是' : '否'}</div>
            }
          },
          {
            label: '定时发布时间',
            align: 'center',
            minWidth: 80,
            prop: 'scheduleTime',
            render: (column, row, index) => {
              return <div>{row.scheduleFlag ? row.scheduleTime : null}</div>
            }
          },
          {
            label: '附件',
            align: 'center',
            minWidth: 50,
            prop: 'attachFileNum'
          }
        ]
      },
      formOption: {
        formData: {},
        formItems: [
          {
            label: '标题',
            prop: 'title',
            type: 'input',
            span: 0.8
          },
          {
            label: '定时发布',
            prop: 'scheduleFlag',
            type: 'select',
            listTypeName: 'ifTimeList',
            span: 0.8
          },
          {
            label: '创建时间',
            prop: 'sendTime',
            type: 'daterange',
            // begin: 'StartDate',
            // end: 'EndDate',
            span: 1,
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ],
        listTypes: {
          ifTimeList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ]
        }
      },
      btnData: [{ btnName: '批量删除', btnCode: 'to-delete', btnStyle: 'primary' }],
      btnId: null
    }
  },
  mounted() {
    this.isMounted = true
    this.loadData()
  },
  activated() {
    console.log('active')
    if (this.isMounted == false) {
      console.log('activeLoad')
      this.loadData()
    }
  },
  methods: {
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    doEait(val) {
      this.$router.push({
        name: 'newMatters',
        query: {
          // id: this.btnId[0].id
          id: val.id
        }
      })
    },
    loadData(val) {
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      if (this.formOption.formData.title || this.formOption.formData.title === 0) params.title = this.formOption.formData.title
      if (this.formOption.formData.scheduleFlag || this.formOption.formData.scheduleFlag === 0)
        params.scheduleFlag = this.formOption.formData.scheduleFlag
      if (this.formOption.formData.sendTime) {
        params.sendTimeStart = this.formOption.formData.sendTime[0]
        params.sendTimeEnd = this.formOption.formData.sendTime[1]
      }
      console.log(this.formOption.formData)
      this.$commonGet('email', 'draftPageQuery', params)
        .then(res => {
          if (res.code == 200) {
            this.tableOption.table.data = res?.result?.rows ?? []
            this.tableOption.table.total = res?.result?.total ?? 0
          } else {
            this.tableOption.table.data = []
            this.tableOption.table.total = 0
          }
        })
        .finally(() => {
          this.isMounted = false
        })
    },
    delDraft(val, type) {
      debugger
      let draftFileDetailIds = ''
      if (type != 'single') {
        draftFileDetailIds = this.btnId.join(',')
      }
      this.$commonPost('email', 'draftRecycleUpdateBatch', { docexIdList: type === 'single' ? val.id : draftFileDetailIds }).then(res => {
        if (res.code == 200) {
          this.$message.success('删除草稿成功')
          // console.log(res)
          this.loadData()
        }
      })
    },
    handleSelectionChange(row, val) {
      console.log(row, val, 12)
      this.selectionList = row
      this.btnId = row.map(i => i.id)
    },
    //跳转事项详情
    toDetail(val) {
      this.$router.push({
        path: '/innerEmail/newMatters',
        query: {
          id: val.id
        }
      })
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
.item-title {
  color: #1890ff;
  &:hover {
    cursor: pointer;
  }
}
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
</style>
