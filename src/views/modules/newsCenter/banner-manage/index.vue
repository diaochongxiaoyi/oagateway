<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">横幅图管理</span>
    </div>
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
      :columns="tableOption.columns"
      :top-buttons="tableOption.topButtons"
      :row-buttons="tableOption.rowButtons"
      :page-size="tableOption.table.pageSize"
      :page-num="tableOption.table.pageNum"
      show-pagination
      :row-button-size="tableOption.table.rowButtonSize"
      :total="tableOption.table.total"
      @selection-change="handleSelectionChange"
      @current-change="handleCurrentChange"
      @size-change="handleSizeChange"
    >
    </tr-table>
  </div>
</template>
<script>
import { getDictionaryListFromType } from '@/utils'
export default {
  name: 'report-template',

  data() {
    const _planType = Object.assign(
      ...getDictionaryListFromType('banner_type').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      selectionList: [],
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
            minWidth: 100 // minWidth/width
          }
        },
        topButtons: [
          {
            name: '新增',
            title: '新增',
            type: 'primary', // 按钮类型
            func: () => {
              this.$router.push({ path: '/newsCenter/bannerManage/add' })
            }
          }
        ],

        // 行操作按钮
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',

            func: (row, index, tableData) => {
              this.$router.push({ path: '/newsCenter/bannerManage/add', query: { id: row.id } })
            }
          },

          {
            name: '删除',
            title: '删除',

            func: (row, index, tableData) => {
              this.deleteById(row.id)
            }
          }
        ],

        columns: [
          {
            label: '横幅名称',
            minWidth: 150,
            align: 'center',
            prop: 'name',
            render: (number, item, index) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({ path: '/newsCenter/bannerManage/view', query: { id: item.id } })
                  }}
                >
                  {number}
                </span>
              )
            }
          },
          {
            label: '所属组织',
            align: 'center',
            prop: 'ownerOrganName'
          },
          {
            label: '客户端',
            minWidth: 150,
            align: 'center',
            prop: 'deviceType',
            render: row => {
              return <span>{row === 'pc' ? '电脑端' : '移动端'}</span>
            }
          },

          {
            label: '横幅类型',
            minWidth: 150,
            align: 'center',
            prop: 'type',
            render: row => {
              return <span>{_planType[row]}</span>
            }
          },
          {
            label: '横幅位置',
            align: 'center',
            prop: 'locIndex'
          },
          {
            label: '创建时间',
            align: 'center',
            minWidth: 150,
            prop: 'createTime'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          columnsList: getDictionaryListFromType('banner_type'),
          sysCodeList: []
        },
        formItems: [
          {
            label: '横幅名称',
            prop: 'name',
            type: 'input'
          },
          {
            label: '横幅类型',
            prop: 'type',
            type: 'select',
            listTypeName: 'columnsList'
          },
          {
            label: '所属组织',
            prop: 'ownerOrganId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织',
              clearable: true
            }
          },
          {
            label: '创建时间',
            prop: 'createTime',
            type: 'daterange',
            begin: 'Start',
            end: 'End',
            bind: {
              rangeSeparator: '-',
              startPlaceholder: '开始日期',
              endPlaceholder: '结束日期',
              valueFormat: 'yyyy-MM-dd'
            }
          }
        ]
      },

      btnId: null
    }
  },
  created() {
    this.getListBySysCodeList()
  },
  mounted() {
    this.loadData()
  },
  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['news_center'] }).then(res => {
        if (res.code === 200) {
          this.formOption.listTypes.sysCodeList = res.result
        }
      })
    },
    disableTemplate(val) {
      this.$confirm('请再次确认是否停用?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('newsCenter', 'newCloumnDisable', { id: val.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('停用成功')
            this.loadData()
          }
        })
      })
    },
    enableTemplate(val) {
      this.$confirm('请再次确认是否启用?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('newsCenter', 'newCloumnEnable', { id: val.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('启用成功')
            this.loadData()
          }
        })
      })
    },
    //删除分类
    deleteById(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('newsCenter', 'newBannerDel', { id: val }).then(res => {
            if (res.code == 200) {
              console.log(res.result)
              this.$message.success('删除成功')
              this.loadData()
            } else {
              this.$message({
                type: 'info',
                message: '删除失败'
              })
            }
          })
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    handleSelectionChange(row, val) {
      this.selectionList = row
    },
    handleClick() {},
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('newsCenter', 'newBannerPage', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
        }
      })
    },
    back(val) {
      this.$commonGet('newsCenter', 'newMsgWithdraw', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('取回成功')
          this.loadData()
        }
      })
    },
    down(val) {
      this.$commonGet('newsCenter', 'newMsgoffline', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('下架成功')
          this.loadData()
        }
      })
    },
    public(val) {
      this.$commonGet('newsCenter', 'newMsgPublish', { id: val.id }).then(res => {
        if (res.code === 200) {
          this.$message.success('发布成功')
          this.loadData()
        }
      })
    },
    getQueryParams() {
      let params = {
        pageNum: this.tableOption.table.pageNum,
        pageSize: this.tableOption.table.pageSize
      }
      params = Object.assign(params, this.formOption.formData)
      delete params.createTime
      return params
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
</style>
