<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div class="container">
    <div class="left">
      <el-tabs v-model="activeTab" style="height: 100vh; overflow-y: auto" type="border-card" @tab-click="handleClick">
        <el-input v-model="filterTextAll" placeholder="输入关键字进行过滤"
          ><i slot="suffix" class="el-input__icon el-icon-search"></i>
        </el-input>
        <el-tree
          ref="allTree"
          node-key="id"
          class="filter-tree"
          :data="treeData"
          highlight-current
          :props="defaultProps"
          default-expand-all
          :filter-node-method="filterNode"
          :render-content="renderTreeNode"
          @node-click="checkTree"
        >
        </el-tree>
      </el-tabs>
    </div>
    <div v-if="treeCode" class="rightPage">
      <div class="top-title">
        <span class="span-title">表单数据查询</span>
      </div>
      <tr-search-form-form
        ref="searchForm"
        label-width="80px"
        :form-items="formOption.formItems"
        :list-types="formOption.listTypes"
        :data="formOption.formData"
        @reset="formResetClick"
        @search="formSearchClick"
      />
      <!-- <el-button v-for="item in btnData" :key="item.btnName" @click="oprate(item.btnCode)">{{ item.btnName }}</el-button> -->
      <tr-table
        v-loading="tableLoad"
        class="table"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :top-buttons="exportBtn ? tableOption.topButtons : tableOption.topButtons1"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
      <el-drawer
        title="表头设置"
        :visible.sync="drawerVisible"
        direction="rtl"
        size="350px"
        :with-header="true"
        :modal="true"
        :wrapper-closable="true"
        custom-class="table-title-drawer"
        style="height: 100vh"
        @close="handleDrawerCancel"
      >
        <div style="height: calc(100vh - 70px); overflow-y: auto; padding: 20px; padding-bottom: 80px">
          <draggable ref="draggable" v-model="showCols" class="list-group" element="div">
            <div v-for="col in showCols" :key="col.fieldCode" style="margin-bottom: 16px">
              <div class="titleName"><i class="el-icon-menu"></i> {{ col.fieldName }}</div>
            </div>
          </draggable>
        </div>
        <div class="drawer__footer">
          <el-button @click="handleDrawerCancel">取 消</el-button>
          <el-button type="primary" @click="submit">提 交</el-button>
        </div>
      </el-drawer>
    </div>
  </div>
</template>
<script>
import CardTitle from '@/components/CardTitle'
import draggable from 'vuedraggable'
import filters from '@/utils/filters'
import TrSearchFormForm from './components/TrSearchForm.vue'
import AccessoryUpload from '@/components/AccessoryUpload.vue'
export default {
  name: 'item-classification-all',
  components: {
    CardTitle,
    AccessoryUpload,
    draggable,
    TrSearchFormForm
  },
  data() {
    return {
      showCols: [],
      showColsBackup: [],
      drawerVisible: false,
      treeData: [],
      exportBtn: null,
      filterTextAll: '',
      defaultProps: {
        children: 'children',
        label: 'formName',
        id: 'formCode'
      },
      treeCode: null,
      columnsData: {},
      tableLoad: false,
      // //新增编辑弹窗控制
      // calssVisible: false,
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      tableOption: {
        maxHeight: 500,
        columns: [],
        table: {
          total: 0,
          firstColumn: {
            keyField: 'id',
            width: '80', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作',
            minWidth: 100 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '导出',
            title: '导出数据',
            func: () => {
              this.export()
            }
          },
          {
            name: '表头设置',
            title: '导出数据',
            func: () => {
              this.tableTitle()
            }
          }
        ],
        topButtons1: [
          {
            name: '表头设置',
            title: '导出数据',
            func: () => {
              this.tableTitle()
            }
          }
        ]
        // 行操作按钮
      },
      formOption: {
        formData: {},
        formItems: [],
        listTypes: {}
      }
    }
  },
  watch: {
    filterTextAll(val) {
      this.$refs.allTree.filter(val)
    }
  },
  mounted() {
    this.formList()
  },
  methods: {
    renderTreeNode(h, { node, data }) {
      return h(
        'el-tooltip',
        {
          props: {
            content: data.formName,
            placement: 'top',
            effect: 'dark'
          }
        },
        [
          h(
            'span',
            {
              style: {
                display: 'inline-block',
                maxWidth: '200px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                verticalAlign: 'middle',
                fontSize: '15px', // 字体变小
                textAlign: 'left' // 靠左对齐
              }
            },
            data.formName
          )
        ]
      )
    },
    export() {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      this.convertArraysToStrings(formData)
      const param = {
        formCode: this.treeCode,
        ...formData
      }
      this.$commonGet('form-design', 'export', param, {
        responseType: 'blob'
      }).then(res => {
        if (res.data) {
          filters.downloadFn(res.data, '表单数据.xlsx')
        }
      })
    },
    tableTitle() {
      this.showColsBackup = JSON.parse(JSON.stringify(this.showCols))
      this.drawerVisible = true
    },
    filterNode(value, data) {
      if (!value) return true
      return data.formName.indexOf(value) !== -1
    },
    handleDrawerCancel() {
      this.showCols = JSON.parse(JSON.stringify(this.showColsBackup))
      this.drawerVisible = false
    },
    submit() {
      // 后端要求这么写
      // this.showCols = this.showCols.map((item, idx) => ({
      //   ...item,
      //   fieldSort: idx
      // }))
      const param = {
        formCode: this.treeCode,
        formUserShowColumnSaveModels: this.showCols
      }
      this.$commonPost('form-design', 'dragSort', param).then(res => {
        if (res.code === 200) {
          this.drawerVisible = false
          this.$message.success('表头设置成功')
          // 重新加载表格数据
          this.columns(this.treeCode)
        } else {
          this.$message.error('表头设置失败，请重试')
        }
      })
    },
    formList() {
      this.$commonGet('form-design', 'formList').then(res => {
        if (res.code === 200) {
          this.treeData = res.result
        }
      })
    },
    checkTree(val) {
      this.treeCode = val.formCode
      this.columns(val.formCode)
    },
    columns(val) {
      this.tableLoad = true
      this.tableOption.columns = []
      this.formOption.formItems = []
      this.$commonGet('form-design', 'columns', { code: val }).then(res => {
        if (res.code === 200) {
          this.exportBtn = res.result.export
          //   this.columnsData = res.result
          res.result.queryCols.map(item => {
            if (item.type === 'select' || item.type === 'checkbox' || item.type === 'radio') {
              this.formOption.formItems.push({
                label: item.fieldName,
                value: item.fieldCode,
                type: 'select',
                listData: item.options
              })
              // this.formOption.formData[item.fieldCode] = []
            } else if (item.type === 'switch') {
              this.formOption.formItems.push({
                label: item.fieldName,
                value: item.fieldCode,
                type: 'select',
                listData: [
                  { label: '是', value: true },
                  { label: '否', value: false }
                ]
              })
            } else if (item.type === 'date') {
              this.formOption.formItems.push({
                label: item.fieldName,
                value: item.fieldCode,
                type: 'daterange',
                bind: {
                  format: 'yyyy-MM-dd',
                  rangeSeparator: '至',
                  startPlaceholder: '开始日期',
                  endPlaceholder: '结束日期',
                  valueFormat: 'timestamp'
                  // 新增结束时间处理逻辑
                },
                event: {
                  change: value => {
                    if (value && value[1]) {
                      // 处理结束时间为当天23:59:59
                      const endTime = this.formatEndTime(value[1])
                      // 重新设置日期范围选择器的值
                      this.$nextTick(() => {
                        this.$set(this.formOption.formData[item.fieldCode], 1, endTime)
                      })
                    }
                  }
                }
              })
            } else if (item.type === 'cascade') {
              this.formOption.formItems.push({
                label: item.fieldName,
                value: item.fieldCode,
                type: 'cascader',
                listData: item.options
              })
              //   this.formOption.formData[item.fieldCode] = null
            } else {
              this.formOption.formItems.push({
                label: item.fieldName,
                value: item.fieldCode
              })
              // this.formOption.formData[item.fieldCode] = ''
            }
          })
          this.showCols = res.result.showCols
          res.result.showCols.map(item => {
            this.tableOption.columns.push({
              label: item.fieldName,
              align: 'center',
              prop: item.fieldCode
            })
          })
          this.tableLoad = false
          this.loadData()
        }
      })
    },

    handleClick() {},
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    convertArraysToStrings(obj) {
      for (const key in obj) {
        if (Array.isArray(obj[key])) {
          // 如果属性是数组，则转换为字符串
          obj[key] = obj[key].join(',') // 使用逗号作为分隔符
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          // 如果是嵌套对象，则递归处理
          this.convertArraysToStrings(obj[key])
        }
      }
      return obj // 返回修改后的对象（这里可以直接修改原对象，不需要返回）
    },
    formatEndTime(timestamp) {
      const date = new Date(timestamp)
      // 设置时分秒为23:59:59
      date.setHours(23, 59, 59, 999)
      return date.getTime()
    },
    loadData(val) {
      const formData = JSON.parse(JSON.stringify(this.formOption.formData))
      this.convertArraysToStrings(formData)
      const param = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize,
        formCode: this.treeCode,
        params: formData
      }
      this.$commonPost('form-design', 'pageQuery', param, {
        headers: {
          'Content-Type': 'application/json'
        }
      }).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.records
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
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
.tree {
  height: 450px;
  overflow: auto;
  padding-left: 10%;
}
.container {
  margin-bottom: -30px;
  height: 100%;
  overflow: hidden !important;
  display: flex;
  .actionItem {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 5px;
    &:hover {
      color: #3ba8f9;
      cursor: pointer;
    }
  }
  .left {
    width: 250px;
  }
  .rightPage {
    flex: 1;
    border-left: 10px solid #f1f1f1;
    border-top: none;
    border-bottom: none;
    width: calc(100vw - 400px - 80px);
    .table {
      margin: 0 30px 10px 30px;
    }
  }
  .all {
    width: calc(100vw - 340px);
  }
}
.titleName {
  cursor: pointer;
}
.drawer__footer {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 16px 20px;
  border-top: 1px solid #f0f0f0;
  background: #fff;
}
::v-deep .el-drawer__body {
  overflow: hidden !important;
}
</style>
