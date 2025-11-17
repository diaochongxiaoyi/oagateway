<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">稿费统计</span>
    </div>
    <el-tabs v-model="activeName" style="padding: 10px 20px 0 20px" @tab-click="handleClick">
      <el-tab-pane label="单位稿费明细" name="first"></el-tab-pane>
      <el-tab-pane label="个人稿费明细" name="second"></el-tab-pane>
      <el-tab-pane label="单位总稿费" name="third"></el-tab-pane>
      <el-tab-pane label="个人总稿费" name="fourth"></el-tab-pane>
    </el-tabs>

    <tr-search-form
      ref="searchForm"
      label-width="100px"
      :form-items="formOption.formItems"
      :data="formOption.formData"
      :list-types="formOption.listTypes"
      @reset="formResetClick"
      @search="formSearchClick"
    />
    <!-- <el-button v-for="item in btnData" :key="item.btnName" @click="oprate(item.btnCode)">{{ item.btnName }}</el-button> -->
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :table="tableOption.table"
      :data="tableOption.table.data"
      :columns="currentColumns"
      :top-buttons="tableOption.topButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :row-button-size="tableOption.table.rowButtonSize"
      :total="tableOption.table.total"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
  </div>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
import filters from '@/utils/filters'
export default {
  name: 'report-template',

  data() {
    const _planType = Object.assign(
      ...getDictionaryListFromType('news_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      activeName: 'first',
      // //新增编辑弹窗控制
      // calssVisible: false,
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          firstColumn: {},
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          rowButtonSize: 9,
          // 行操作按钮设置
          rowButtonsConfig: {
            label: '操作',
            minWidth: 160 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '导出', // 按钮名称
            title: '导出', // 按钮提示
            func: () => {
              this.export()
            }
          }
        ],
        // 行操作按钮
        columns: [
          {
            label: '单位',
            minWidth: 200,
            align: 'center',
            prop: 'unitName'
          },
          {
            label: '新闻标题',
            minWidth: 200,
            align: 'center',
            prop: 'title'
          },

          {
            label: '状态',
            minWidth: 100,
            align: 'center',
            prop: 'state',
            render: row => {
              return <span>{_planType[row]}</span>
            }
          },
          {
            label: '阅读数',
            minWidth: 150,
            align: 'center',
            prop: 'readCount'
          },

          {
            label: '字数统计',
            minWidth: 100,
            align: 'center',
            prop: 'wordCount'
          },
          {
            label: '图片数量',
            minWidth: 100,
            align: 'center',
            prop: 'imageCount'
          },
          {
            label: '文稿作者',
            minWidth: 100,
            align: 'center',
            prop: 'wordUserNames'
          },
          {
            label: '图稿作者',
            minWidth: 100,
            align: 'center',
            prop: 'imageUserNames'
          },
          {
            label: '文稿稿费',
            minWidth: 100,
            align: 'center',
            prop: 'wordTotalAmount'
          },
          {
            label: '图稿稿费',
            minWidth: 100,
            align: 'center',
            prop: 'imageTotalAmount'
          },
          {
            label: '综合稿费',
            minWidth: 100,
            align: 'center',
            prop: 'totalAmount'
          },
          {
            label: '发布时间',
            minWidth: 200,
            align: 'center',
            prop: 'publishTime'
          }
        ],
        columns2: [
          {
            label: '作者',
            minWidth: 200,
            align: 'center',
            prop: 'userName'
          },
          {
            label: '新闻标题',
            minWidth: 200,
            align: 'center',
            prop: 'title'
          },

          {
            label: '状态',
            minWidth: 100,
            align: 'center',
            prop: 'state',
            render: row => {
              return <span>{_planType[row]}</span>
            }
          },
          {
            label: '阅读数',
            minWidth: 150,
            align: 'center',
            prop: 'readCount'
          },

          {
            label: '字数统计',
            minWidth: 100,
            align: 'center',
            prop: 'wordCount'
          },
          {
            label: '图片数量',
            minWidth: 100,
            align: 'center',
            prop: 'imageCount'
          },
          {
            label: '文稿作者',
            minWidth: 100,
            align: 'center',
            prop: 'wordUserNames'
          },
          {
            label: '图稿作者',
            minWidth: 100,
            align: 'center',
            prop: 'imageUserNames'
          },
          {
            label: '文稿稿费',
            minWidth: 100,
            align: 'center',
            prop: 'wordTotalAmount'
          },
          {
            label: '图稿稿费',
            minWidth: 100,
            align: 'center',
            prop: 'imageTotalAmount'
          },
          {
            label: '综合稿费',
            minWidth: 100,
            align: 'center',
            prop: 'totalAmount'
          },
          {
            label: '发布时间',
            minWidth: 200,
            align: 'center',
            prop: 'publishTime'
          }
        ],
        columns3: [
          {
            label: '单位',
            minWidth: 200,
            align: 'center',
            prop: 'unitName'
          },
          {
            label: '稿费',
            minWidth: 200,
            align: 'center',
            prop: 'totalAmount'
          }
        ],
        columns4: [
          {
            label: '姓名',
            minWidth: 200,
            align: 'center',
            prop: 'userName'
          },
          {
            label: '所属单位',
            minWidth: 200,
            align: 'center',
            prop: 'unitName'
          },
          {
            label: '稿费',
            minWidth: 200,
            align: 'center',
            prop: 'totalAmount'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          approveList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ],
          stateList: getDictionaryListFromType('news_state').filter(item => item.ext1 === 'count_use')
        },
        formItems: [
          {
            label: '单位',
            prop: 'unitName',
            show: () => {
              return this.activeName !== 'second'
            },
            type: 'input'
          },
          {
            label: '作者',
            show: () => {
              return this.activeName === 'second'
            },
            prop: 'userName',
            type: 'input'
          },
          {
            label: '姓名',
            show: () => {
              return this.activeName === 'fourth'
            },
            prop: 'userName',
            type: 'input'
          },
          {
            label: '状态',
            prop: 'state',
            show: () => {
              return this.activeName !== 'third' && this.activeName !== 'fourth'
            },
            listTypeName: 'stateList',
            type: 'select'
          },
          {
            label: '发布时间',
            prop: 'publishTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              startPlaceholder: '请选择开始日期',
              endPlaceholder: '请选择结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },

      btnId: null
    }
  },
  computed: {
    currentColumns() {
      if (this.activeName === 'first') {
        return this.tableOption.columns
      } else if (this.activeName === 'second') {
        return this.tableOption.columns2
      } else if (this.activeName === 'third') {
        return this.tableOption.columns3
      } else if (this.activeName === 'fourth') {
        return this.tableOption.columns4
      }
      return []
    }
  },
  mounted() {
    this.loadData('first')
  },
  methods: {
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(this.activeName)
    },

    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }

      params = Object.assign(params, this.formOption.formData)
      return params
    },
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.loadData(this.activeName)
    },
    handleClick(tab) {
      this.activeName = tab.name
      this.loadData(this.activeName)
    },
    loadData(tab) {
      let api
      if (tab === 'first') {
        api = 'newCountUnitAmountList'
      } else if (tab === 'second') {
        api = 'newCountUserAmountList'
      } else if (tab === 'third') {
        api = 'newCountUnitAmountTotalList'
      } else if (tab === 'fourth') {
        api = 'newCountUserAmountTotalList'
      }
      const params = this.getQueryParams()
      this.$commonPost('newsCenter', api, params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },
    handleCurrentChange(val) {
      this.tableOption.table.pageNum = val
      this.loadData()
    },
    export() {
      const params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      let api
      if (this.activeName === 'first') {
        api = 'newCountUnitAmountListExport'
      } else if (this.activeName === 'second') {
        api = 'newCountUserAmountListExport'
      } else if (this.activeName === 'third') {
        api = 'newCountUnitAmountTotalListExport'
      } else if (this.activeName === 'fourth') {
        api = 'newCountUserAmountTotalListExport'
      }
      this.$commonPost('newsCenter', api, params, {
        responseType: 'blob'
      }).then(res => {
        if (res) {
          filters.downloadFn(res.data, '新闻统计分析.xlsx')
        }
      })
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
.half {
  width: calc(100vw - 200px - 60px);
}
.all {
  width: calc(100vw - 60px);
}
.click {
  color: #00afff;
  cursor: pointer;
}
.arrow {
  cursor: pointer;
}
.online {
  color: #1890ff;
}
::v-deep .tr-search-form {
  padding-top: 0 !important;
}
</style>
