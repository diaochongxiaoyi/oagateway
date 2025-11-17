<template>
  <div class="container">
    <div class="top-title">
      <span class="span-title">回收站</span>
    </div>
    <div class="top paddinglr30">
      <!-- <span><i class="el-icon-warning"></i>如果您想释放上传文件题的空间，请点击“清空数据”，数据清空后无法恢复，请谨慎操作！</span> -->
      <el-button @click="handlecleanUp()">清空回收站</el-button>
    </div>
    <tr-table
      :class="$parent.leftMenuShow ? 'half' : 'all'"
      :columns="tableOps.columns"
      :data="tableOps.data"
      :table="tableOps.table"
      :top-buttons="tableOps.topButtons"
      :row-buttons="tableOps.rowButtons"
      :page-size="tableOps.table.pageSize"
      :page-num="tableOps.table.pageNum"
      :total="tableOps.table.total"
      :is-selectable="true"
      :is-show-select="true"
      :selectable-fun="isSelectable"
      show-pagination
      :selection-length="tableOps.selectedDataList.length"
      @selection-change="handleSelectionChange"
      @size-change="handlePageSizeChange"
      @current-change="handlePageNumChange"
    >
      <template #cleanDataSlot="{ scope: scope }">
        <el-button v-if="scope.row.answerNum && scope.row.answerNum > 0" type="text" @click="cleanData(scope.row.id)"> 清空数据 </el-button>
      </template>
      <template #enableSlot="{ scope: scope }">
        <el-button
          v-if="scope.row.stateBefore !== 'empty'"
          icon="el-icon-caret-right"
          circle
          @click="enableSurvey(scope.row.id)"
        ></el-button>
      </template>
    </tr-table>
    <div class="bottom">
      <div>被删除的问卷保留6个月后将被彻底删除，无法再恢复运行</div>
      <div v-if="bottomDeleteShow">该问卷已彻底删除</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'recycle',
  components: {},
  data() {
    return {
      listTypes: {},
      bottomDeleteShow: false,
      tableOps: {
        columns: [
          {
            label: '投票名',
            minWidth: '360',
            align: 'center',
            prop: 'title'
          },
          {
            label: '发布时间',
            minWidth: '150',
            align: 'center',
            prop: 'publishTime'
          },
          {
            label: '答卷数',
            align: 'center',
            prop: 'answerNum'
          },
          // {
          //   label: '清空数据',
          //   align: 'center',
          //   slotName: 'cleanDataSlot'
          // },
          {
            label: '恢复',
            width: '60',
            align: 'center',
            slotName: 'enableSlot'
            // render: (text, row) => {
            //   return (
            //     <el-button
            //       :v-if = "row.state!=='empty'"
            //       icon="el-icon-caret-right"
            //       circle
            //       onClick={() => {
            //         this.enableSurvey(row.id)
            //       }}
            //     ></el-button>
            //   )
            // }
          },
          {
            label: '彻底删除',
            width: '80',
            align: 'center',
            render: (text, row) => {
              return (
                <el-button
                  icon="el-icon-close"
                  type="danger"
                  circle
                  onClick={() => {
                    this.clearSurvey(row.id)
                  }}
                ></el-button>
              )
            }
          }
        ],
        data: [],
        selectedDataList: [],
        table: {
          pageNum: 1,
          pageSize: 10,
          total: 0,
          rowButtonsConfig: {
            minWidth: 300
          }
        },
        // topButtons: [
        //   {
        //     name: '清空回收站',
        //     title: '新增',
        //     type: 'primary',
        //     func: () => {
        //       this.handlecleanUp()
        //     }
        //   }
        // ],
        rowButtons: []
      },
      noticeFormShow: false,
      noticeForm: {
        noticeAttr: ''
      },
      noticeFormRule: {
        noticeAttr: [{ required: true, message: '请选择类型', trigger: 'change' }]
      }
    }
  },
  created() {
    this.fetchPageList()
  },
  methods: {
    enableSurvey(id) {
      this.$confirm('请确认是否恢复该投票?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonGet('survey', 'enable', { id }).then(resp => {
          if (resp.success) {
            this.$message({ message: resp.message ? resp.message : '恢复成功', type: 'success' })
            this.fetchPageList()
          } else {
            this.$message(resp.message)
          }
        })
      })
    },
    handlecleanUp() {
      this.$confirm('清空后无法恢复, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$commonGet('survey', 'cleanUp').then(resp => {
          if (resp.success) {
            this.$message({ message: resp.message ? resp.message : '清空成功', type: 'success' })
            this.fetchPageList()
          } else {
            this.$message(resp.message)
          }
        })
      })
    },
    cleanData(id) {
      this.$confirm('清空数据后无法恢复, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          if (id) {
            this.$commonGet('survey', 'cleanData', { id }).then(resp => {
              if (resp.success) {
                this.$message({ message: resp.message ? resp.message : '清空数据成功', type: 'success' })
                this.fetchPageList()
              } else {
                this.$message(resp.message)
              }
            })
            return
          }
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    clearSurvey(id) {
      this.$confirm('彻底删除后无法恢复, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          if (id) {
            this.$commonGet('survey', 'remove', { id }).then(resp => {
              if (resp.success) {
                this.$message({ message: resp.message ? resp.message : '删除成功', type: 'success' })
                this.bottomDeleteShow = true
                setTimeout(() => {
                  this.bottomDeleteShow = false
                }, 3000)
                this.fetchPageList()
              } else {
                this.$message(resp.message)
              }
            })
            return
          }
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    },
    handleSelectChange(dataList) {
      const [departmentInfo] = dataList
      this.handleSelectUnitChange(departmentInfo)
    },
    handleSelectUnitChange(departmentInfo) {
      if (!departmentInfo) {
        this.searchFormOps.data.unitName = ''
        this.searchFormOps.data.unitNameArray = []
        return
      }
      this.searchFormOps.data.unitName = departmentInfo.department
    },
    isSelectable({ status }) {
      return status === 'new' || status === 'ban'
    },
    handleSelectionChange(selectedList) {
      this.tableOps.selectedDataList = selectedList
    },
    handlePageSizeChange(pageSize) {
      this.tableOps.table = {
        ...this.tableOps.table,
        pageSize
      }
      this.fetchPageList(true)
    },
    handlePageNumChange(pageNum) {
      this.tableOps.table = {
        ...this.tableOps.table,
        pageNum
      }
      this.fetchPageList()
    },
    getUserId() {
      return this.$store.state.user.sysuser.id
    },
    async fetchPageList() {
      const params = {
        pageNum: this.tableOps.table.pageNum,
        pageSize: this.tableOps.table.pageSize,
        state: 'invalid'
      }
      const resp = await this.$commonGet('survey', 'surveyPageQuery', params, { isToken: true }).catch(console.log)
      if (resp.result) {
        this.tableOps.data = resp.result.rows
        this.tableOps.table.total = resp.result.total
      } else if (resp.success) {
        this.tableOps.data = []
        this.tableOps.table.total = 0
      } else {
        this.tableOps.data = []
        this.tableOps.table.total = 0
        this.$message({
          type: 'error',
          message: resp.message
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  .half {
    width: calc(100vw - 200px - 60px);
  }
  .all {
    width: calc(100vw - 60px);
  }
  .top {
    display: flex;
    justify-content: flex-end;
    span {
      color: #1890ff;
      font-size: 12px;
      align-self: center;
    }
  }
  .bottom {
    text-align: center;
    color: red;
    div {
      margin: 10px auto;
    }
  }
}
</style>
