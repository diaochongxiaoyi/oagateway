<template>
  <div>
    <div class="top-title">
      <span class="span-title">会议室管理</span>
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
    <el-button type="primary" class="top-button" @click="addMeetingroom">新增</el-button>
    <div>
      <tr-table
        ref="table"
        class="all"
        :table="tableOption.table"
        :data="tableOption.table.data"
        :columns="tableOption.columns"
        :row-buttons="tableOption.rowButtons"
        :page-size="tableOption.table.pageSize"
        :page-num="tableOption.table.pageNum"
        show-pagination
        :total="tableOption.table.total"
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
      >
      </tr-table>
    </div>
  </div>
</template>
<config>
  {
      "title": "会议室管理",
      "keepAlive": true
  }
</config>
<script>
import CardTitle from '@/components/CardTitle'
import { getDictionaryListFromType } from '@/utils'
import { getOrganId } from '@/utils/index.js'

export default {
  name: 'index',
  components: {
    CardTitle
  },
  data() {
    return {
      orgIdList: [],
      tableOption: {
        maxHeight: 500,
        table: {
          total: 1,
          // 当前页
          data: [],
          pageNum: 1,
          pageSize: 10,
          firstColumn: {
            keyField: 'id',
            type: 'index', // type 类型 index radio selection
            width: '50', // width 对应列的宽度 string
            label: '序号', // label 显示的标题 string
            fixed: 'left', // fixed 列是否固定在左侧或者右侧，true 表示固定在左侧：true, left, right
            align: 'center' // align 对齐方式 string  left/center/right
          },
          rowButtonsConfig: {
            label: '操作',
            align: 'center',
            minWidth: 150
          }
        },
        rowButtons: [
          {
            name: '编辑',
            title: '编辑',
            func: (row, index, tableData) => {
              this.$router.push({
                path: '/meetingManage/addMeetingroom',
                query: {
                  type: 'edit',
                  id: row.id
                }
              })
            }
          },
          {
            name: '启用',
            title: '启用',
            show: (row, index) => {
              return row.state === 'disable'
            },
            func: (row, index, tableData) => {
              this.enableTemplate(row)
            }
          },
          {
            name: '停用',
            title: '停用',
            show: (row, index) => {
              return row.state === 'enable'
            },
            func: (row, index, tableData) => {
              this.checkMeetingroom(row, 'disabled')
              // this.disableTemplate(row)
            }
          },
          {
            name: '删除',
            title: '删除',
            disabled: (row, index) => {
              return row.state === 'enable'
            },
            func: (row, index, tableData) => {
              this.checkMeetingroom(row, 'del')
              // this.delRow(row)
            }
          }
        ],
        columns: [
          {
            label: '会议室名称',
            align: 'center',
            prop: 'name',
            minWidth: '100',
            render: (text, row) => {
              return (
                <el-link
                  type="primary"
                  onClick={() => {
                    this.$router.push({
                      path: '/meetingManage/addMeetingroom',
                      query: {
                        type: 'detail',
                        id: row.id
                      }
                    })
                  }}
                >
                  {text}
                </el-link>
              )
            }
          },
          {
            label: '所属组织',
            align: 'center',
            prop: 'orgName',
            minWidth: '60'
          },
          {
            label: '建议人数',
            align: 'center',
            prop: 'supportNum',
            minWidth: '60'
          },

          {
            label: '介绍',
            align: 'center',
            prop: 'description',
            minWidth: '200'
          },
          {
            label: '状态',
            align: 'center',
            prop: 'state',
            render: (text, row) => {
              return <span>{this.getDictName('meeting_room_state', text)}</span>
            }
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
            label: '会议室名称',
            prop: 'name',
            type: 'input'
          },
          {
            label: '状态',
            prop: 'state',
            type: 'select',
            labelKey: 'label',
            valueKey: 'value',
            listTypeName: 'meetingstatusList'
          },
          {
            label: '所属组织：',
            prop: 'orgId',
            type: 'select',
            labelKey: 'orgName',
            valueKey: 'orgId',
            listTypeName: 'sysCodeList',
            bind: {
              placeholder: '所属组织',
              clearable: true
            }
          }
        ],

        listTypes: {
          sysCodeList: [],
          meetingstatusList: getDictionaryListFromType('meeting_room_state')
        }
      }
    }
  },
  mounted() {
    this.loadData()
    this.getListBySysCodeList()
  },

  methods: {
    getListBySysCodeList() {
      this.$commonPost('base', 'getListBySysCodeExt', { ext1SplitList: ['meeting_manage'] }).then(res => {
        if (res.code === 200) {
          this.formOption.listTypes.sysCodeList = res.result
        }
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
    //禁用会议室
    disableTemplate(val, flag) {
      this.$confirm(flag === true ? '请再次确认是否停用?' : '该会议室已被预约，请确认是否停用', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('my-meeting', 'disable', { id: val.id }).then(res => {
          if (res.code === 200) {
            this.$message.success('停用成功')
            this.loadData()
          }
        })
      })
    },
    //启用会议室
    enableTemplate(val) {
      this.$confirm('请再次确认是否启用?', '确认提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        this.$commonGet('my-meeting', 'enable', { id: val.id })
          .then(res => {
            if (res.code === 200) {
              this.$message.success('启用成功')
              this.loadData()
            }
          })
          .catch(console.log)
      })
    },
    //新增会议室
    addMeetingroom() {
      this.$router.push({
        path: '/meetingManage/addMeetingroom',
        query: {
          type: 'add'
        }
      })
    },
    checkMeetingroom(val, option) {
      this.$commonPost('my-meeting', 'checkDelById', { id: val.id })
        .then(res => {
          if (res.code === 200) {
            if (option === 'del') {
              this.delRow(val, res.result)
            } else if (option === 'disabled') {
              this.disableTemplate(val, res.result)
            }
          }
        })
        .catch(console.log)
    },
    //删除会议室
    delRow(val, flag) {
      this.$confirm(flag === true ? '确认要删除该条数据么?' : '该会议室已被预约，请确认是否删除', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.$commonPost('my-meeting', 'delFlagByIdMR', { id: val.id }).then(res => {
            if (res.code == 200) {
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
    //加载数据
    async loadData() {
      try {
        const formData = {
          ...this.formOption.formData
        }

        this.$commonPost('my-meeting', 'pageQueryMR', formData)
          .then(res => {
            if (res.code === 200) {
              this.tableOption.table.data = res.result?.rows ?? []
              this.tableOption.table.total = res.result?.total ?? 0
            }
          })
          .catch(console.log)
      } catch (error) {
        console.error('Error getting orgIdList:', error)
      }
    },
    //查询、重置、分页
    formSearchClick() {
      this.tableOption.table.pageNum = 1
      this.formOption.formData.pageNum = 1
      this.loadData()
    },
    formResetClick() {
      this.formOption.formData = {
        pageNum: 1,
        pageSize: 10
      }
      this.tableOption.table.pageNum = 1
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
