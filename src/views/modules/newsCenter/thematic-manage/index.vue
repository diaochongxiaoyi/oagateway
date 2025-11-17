<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-03-08 10:44:34
-->
<template>
  <div>
    <div class="top-title">
      <span class="span-title">专题管理</span>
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
      ...getDictionaryListFromType('topic_state').map(item => {
        return { [item.value]: item.label }
      })
    )
    return {
      // //新增编辑弹窗控制
      // calssVisible: false,
      // //新增编辑弹窗名称
      // calssDialogTitle: '',
      tableOption: {
        maxHeight: 500,
        table: {
          total: 0,
          //   firstColumn: {
          //     type: 'index',
          //     width: '50px',
          //     label: '顺序'
          //   },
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
            name: '新增', // 按钮名称
            title: '新增', // 按钮提示
            type: 'primary', // 按钮类型
            func: () => {
              this.$router.push({ path: '/newsCenter/thematicManage/add' })
            }
          }
        ],
        // 行操作按钮
        rowButtons: [
          {
            name: '编辑',
            disabled: (roww, index) => {
              return roww.state != 'disable'
            },
            title: '编辑信息',
            //   icon: 'el-icon-edit',
            func: (row, index, tableData) => {
              this.$router.push({ path: '/newsCenter/thematicManage/add', query: { id: row.id } })
            }
          },
          {
            name: '启用',
            show: (roww, index) => {
              return roww.state === 'disable'
            },

            func: (row, index, tableData) => {
              this.enableTemplate(row)
            }
          },
          {
            name: '停用',
            show: (roww, index) => {
              return roww.state === 'enable'
            },
            func: (row, index, tableData) => {
              this.disableTemplate(row)
            }
          },
          {
            name: '删除',
            title: '删除信息',
            disabled: (roww, index) => {
              return roww.state != 'disable'
            },
            //   icon: 'el-icon-edit',
            func: (row, index, tableData) => {
              this.delClass(row)
            }
          }
        ],
        columns: [
          {
            label: '专题名称',
            minWidth: 150,
            align: 'center',
            prop: 'name',
            render: (number, item, index) => {
              return (
                <span
                  class="click"
                  onClick={() => {
                    this.$router.push({ path: '/newsCenter/thematicManage/view', query: { id: item.id } })
                  }}
                >
                  {number}
                </span>
              )
            }
          },
          {
            label: '专题标题',
            align: 'center',
            prop: 'title'
          },
          {
            label: '所属组织',
            align: 'center',
            prop: 'ownerOrganName'
          },
          {
            label: '是否推荐专题',
            align: 'center',
            prop: 'recommendFlag',
            render: row => {
              return <span>{row === 1 ? '是' : '否'}</span>
            }
          },
          {
            label: '状态',
            align: 'center',
            prop: 'state',
            render: row => {
              return <span>{_planType[row]}</span>
            }
          },
          {
            label: '创建时间',
            minWidth: 150,
            align: 'center',
            prop: 'createTime'
          }
        ]
      },
      formOption: {
        formData: {},
        listTypes: {
          sysCodeList: [],
          recommendList: [
            { label: '是', value: 1 },
            { label: '否', value: 0 }
          ],
          stateList: getDictionaryListFromType('topic_state')
        },
        formItems: [
          {
            label: '专题名称',
            prop: 'name',
            type: 'input'
          },
          {
            label: '专题标题',
            prop: 'title',
            type: 'input'
          },
          {
            label: '推荐专题',
            prop: 'recommendFlag',
            listTypeName: 'recommendList',
            type: 'select'
          },
          {
            label: '状态',
            prop: 'state',
            listTypeName: 'stateList',
            type: 'select'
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
  mounted() {
    this.loadData()
    this.getListBySysCodeList()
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
        this.$commonGet('newsCenter', 'newTopicDisable', { id: val.id }).then(res => {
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
        this.$commonGet('newsCenter', 'newTopicEnable', { id: val.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('启用成功')
            this.loadData()
          }
        })
      })
    },
    //删除分类
    delClass(val) {
      this.$confirm('确认要删除该条数据么?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('newsCenter', 'newTopicDel', { id: val.id }).then(res => {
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
    handleClick() {},
    formResetClick() {
      this.formOption.formData = {}
      this.tableOption.table.pageNum = 1
      this.loadData(true)
    },
    loadData(val) {
      const params = this.getQueryParams()
      this.$commonGet('newsCenter', 'newTopicPage', params).then(res => {
        if (res.code == 200 && res.result) {
          this.tableOption.table.data = res.result.rows
          this.tableOption.table.total = res.result.total
        } else {
          this.tableOption.table.data = []
          this.tableOption.table.total = 0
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
